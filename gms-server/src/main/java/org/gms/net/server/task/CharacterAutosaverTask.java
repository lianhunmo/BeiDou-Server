/*
    This file is part of the HeavenMS MapleStory Server
    Copyleft (L) 2016 - 2019 RonanLana

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License as
    published by the Free Software Foundation version 3 as published by
    the Free Software Foundation. You may not use, modify or distribute
    this program under any other version of the GNU Affero General Public
    License.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Affero General Public License for more details.

    You should have received a copy of the GNU Affero General Public License
    along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/
package org.gms.net.server.task;

import lombok.extern.slf4j.Slf4j;
import org.gms.client.Character;
import org.gms.config.GameConfig;
import org.gms.constants.game.GameConstants;
import org.gms.manager.ServerManager;
import org.gms.net.server.PlayerStorage;
import org.gms.net.server.Server;
import org.gms.net.server.world.World;
import org.gms.service.HpMpAlertService;
import org.gms.util.Pair;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

import static java.util.concurrent.TimeUnit.SECONDS;

/**
 * @author Ronan
 */
@Slf4j
public class CharacterAutosaverTask extends BaseTask implements Runnable {  // thanks Alex09 (Alex-0000) for noticing these runnable classes are tasks, "workers" runs them

    // 默认每 12 分钟保存一批角色，配合按在线人数推算的每批人数，
    // 25 人左右在线时每个角色仍约 1 小时落库一次，但 DB 写入被摊平到多轮里，
    // 不再集中在整点一瞬间与晚高峰写入互相拖慢。
    public static final long DEFAULT_INTERVAL_MILLIS = SECONDS.toMillis(720);
    // 一个"完整保存周期"的时长，用于在线人数变化时自动推算每批人数
    public static final long SAVE_CYCLE_MILLIS = SECONDS.toMillis(3600);

    // 不可重入保护：上一轮未结束/异常未退出时，下一轮直接跳过，
    // 避免 scheduleAtFixedRate/scheduleWithFixedDelay 在单轮卡顿后追赶积压，
    // 导致多个保存任务并发抢同一角色的 synchronized 锁或同时打满 DB 连接池。
    private static final AtomicBoolean running = new AtomicBoolean(false);
    // 轮转游标：每轮从上一轮结束的位置继续，保证所有在线角色都能轮到
    private static final AtomicInteger cursor = new AtomicInteger(0);
    // 保存专用单线程池：把 DB 写操作从 TimerManager 的定时线程上剥离，
    // 避免整点保存占住定时线程导致公告、怪物刷新、坐骑等任务排队延迟。
    private static final ExecutorService SAVE_EXECUTOR = Executors.newSingleThreadExecutor(r -> {
        Thread t = new Thread(r, "CharacterAutosaver");
        t.setDaemon(true);
        return t;
    });

    @Override
    public void run() {
        if (!GameConfig.getServerBoolean("use_autosave")) {
            return;
        }

        // 关服流程里玩家下线本身就会逐个存档，此时再跑自动存档只会额外抢数据库连接
        if (Server.getInstance().isShuttingDown()) {
            return;
        }

        if (!running.compareAndSet(false, true)) {
            log.warn("CharacterAutosaverTask skipped: previous round still running");
            return;
        }

        SAVE_EXECUTOR.execute(this::saveSlice);
    }

    private void saveSlice() {
        long startMs = System.currentTimeMillis();
        int onlineCount = 0;
        int savedCount = 0;
        long slowestCost = 0;
        int slowestCharId = -1;
        boolean cycleCompleted = false;
        try {
            PlayerStorage ps = wserv.getPlayerStorage();
            List<Character> characters = new ArrayList<>(ps.getAllCharacters());
            characters.removeIf(Objects::isNull);
            characters.sort(Comparator.comparingInt(Character::getId));

            if (characters.isEmpty()) {
                cursor.set(0);
                cycleCompleted = true;
            } else {
                int total = characters.size();
                int batchSize = resolveBatchSize(total);
                int start = cursor.get() % total;

                for (int i = 0; i < batchSize; i++) {
                    Character chr = characters.get((start + i) % total);
                    if (chr == null) {
                        continue;
                    }
                    onlineCount++;
                    if (!chr.isLoggedIn()) {
                        continue;
                    }
                    long charStart = System.currentTimeMillis();
                    chr.saveCharToDB(false);
                    savedCount++;
                    long cost = System.currentTimeMillis() - charStart;
                    if (cost > slowestCost) {
                        slowestCost = cost;
                        slowestCharId = chr.getId();
                    }
                    if (cost > 1000) {
                        log.warn("CharacterAutosaverTask slow save: charId={}, cost={}ms", chr.getId(), cost);
                    }
                }

                int next = start + batchSize;
                cycleCompleted = next >= total;
                cursor.set(next % total);
            }

            // 只有在跑完一个完整周期后才落库警戒线缓存与刷新随机提示，避免每轮重复写入
            if (cycleCompleted) {
                HpMpAlertService hpMpAlertService = ServerManager.getApplicationContext().getBean(HpMpAlertService.class);
                hpMpAlertService.saveAll();
                if (Server.getInstance().isNextTime()) {
                    Pair<byte[], byte[]> pair = GameConstants.getEnc();
                    log.warn(new String(pair.getLeft(), StandardCharsets.UTF_8));
                    log.warn(new String(pair.getRight(), StandardCharsets.UTF_8));
                }
            }
        } catch (Throwable t) {
            log.error("CharacterAutosaverTask failed", t);
        } finally {
            long cost = System.currentTimeMillis() - startMs;
            log.info("CharacterAutosaverTask done: world={}, online={}, saved={}, cost={}ms, slowestCharId={}, slowest={}ms, cycleCompleted={}",
                    wserv.getId(), onlineCount, savedCount, cost, slowestCharId, slowestCost, cycleCompleted);
            running.set(false);
        }
    }

    /**
     * 每轮保存的角色数量。配置 autosave_batch_size > 0 时按配置固定；
     * 否则按在线人数与保存周期自动推算，保证在线人数变化后仍能在一个周期内保存完所有人。
     */
    private int resolveBatchSize(int onlineCount) {
        int configured = GameConfig.getServerInt("autosave_batch_size");
        if (configured > 0) {
            return configured;
        }
        int slicesPerCycle = (int) Math.max(1, SAVE_CYCLE_MILLIS / getIntervalMillis());
        return Math.max(1, (onlineCount + slicesPerCycle - 1) / slicesPerCycle);
    }

    /**
     * 每轮保存的间隔，由配置 autosave_interval_seconds 决定，未配置时使用默认值。
     */
    public static long getIntervalMillis() {
        long seconds = GameConfig.getServerLong("autosave_interval_seconds");
        return seconds > 0 ? SECONDS.toMillis(seconds) : DEFAULT_INTERVAL_MILLIS;
    }

    public CharacterAutosaverTask(World world) {
        super(world);
    }
}