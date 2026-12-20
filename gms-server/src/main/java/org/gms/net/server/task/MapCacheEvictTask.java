package org.gms.net.server.task;

import org.gms.client.Character;
import org.gms.config.GameConfig;
import org.gms.net.server.PlayerStorage;
import org.gms.net.server.Server;
import org.gms.net.server.channel.Channel;
import org.gms.server.maps.MapManager;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.HashSet;
import java.util.Set;

/**
 * 定期淘汰空闲的地图缓存，避免地图缓存随运行时间单调增长占用堆内存。
 *
 * @author BeiDou
 */
public class MapCacheEvictTask implements Runnable {
    private static final Logger log = LoggerFactory.getLogger(MapCacheEvictTask.class);

    @Override
    public void run() {
        long idleMillis = GameConfig.getServerLong("map_cache_idle_time");
        if (idleMillis <= 0) {
            return;   // 配置为 0 表示关闭地图缓存淘汰
        }

        int maxMaps = GameConfig.getServerInt("map_cache_max_per_channel");
        if (maxMaps <= 0) {
            maxMaps = Integer.MAX_VALUE;
        }

        int totalEvicted = 0;
        for (Channel ch : Server.getInstance().getAllChannels()) {
            PlayerStorage ps = ch.getPlayerStorage();
            MapManager mapManager = ch.getMapFactory();
            if (ps == null || mapManager == null) {
                continue;
            }

            Set<Integer> occupiedMapIds = new HashSet<>();
            for (Character chr : ps.getAllCharacters()) {
                occupiedMapIds.add(chr.getMapId());
            }

            int evicted = mapManager.evictIdleMaps(occupiedMapIds, idleMillis, maxMaps);
            if (evicted > 0) {
                totalEvicted += evicted;
                log.info("频道 {}-{} 淘汰空闲地图 {} 张，剩余缓存 {} 张",
                        ch.getWorld(), ch.getId(), evicted, mapManager.getMaps().size());
            }
        }

        if (totalEvicted > 0) {
            log.info("本轮共淘汰空闲地图 {} 张", totalEvicted);
        }
    }
}