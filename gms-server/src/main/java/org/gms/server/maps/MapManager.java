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
package org.gms.server.maps;

import org.gms.net.server.Server;
import org.gms.scripting.event.EventInstanceManager;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;

public class MapManager {
    private final int channel;
    private final int world;
    private EventInstanceManager event;

    private final Map<Integer, MapleMap> maps = new HashMap<>();
    // 记录每张缓存地图的最近访问时间，用于空闲淘汰；单独维护以避免 accessOrder 链表带来的写锁开销
    private final Map<Integer, Long> lastAccess = new ConcurrentHashMap<>();
    // 事件脚本 init 阶段标记：此窗口内取到的地图实例会被脚本长期持有，需要退出淘汰候选
    private static final ThreadLocal<Boolean> SCRIPT_INIT_WINDOW = new ThreadLocal<>();

    private final Lock mapsRLock;
    private final Lock mapsWLock;

    /**
     * 开启"脚本初始化"窗口，窗口内通过 getMap 取到的地图实例会被标记为脚本持有
     */
    public static void beginScriptInitWindow() {
        SCRIPT_INIT_WINDOW.set(Boolean.TRUE);
    }

    /**
     * 关闭"脚本初始化"窗口，必须与 beginScriptInitWindow 成对调用
     */
    public static void endScriptInitWindow() {
        SCRIPT_INIT_WINDOW.remove();
    }

    private static MapleMap markIfScriptInit(MapleMap map) {
        if (map != null && Boolean.TRUE.equals(SCRIPT_INIT_WINDOW.get())) {
            map.markScriptOwned();
        }
        return map;
    }

    public MapManager(EventInstanceManager eim, int world, int channel) {
        this.world = world;
        this.channel = channel;
        this.event = eim;

        ReadWriteLock readWriteLock = new ReentrantReadWriteLock();
        this.mapsRLock = readWriteLock.readLock();
        this.mapsWLock = readWriteLock.writeLock();
    }

    public MapleMap resetMap(int mapid) {
        mapsWLock.lock();
        try {
            maps.remove(mapid);
            lastAccess.remove(mapid);
        } finally {
            mapsWLock.unlock();
        }

        return getMap(mapid);
    }

    private synchronized MapleMap loadMapFromWz(int mapid, boolean cache) {
        MapleMap map;

        if (cache) {
            mapsRLock.lock();
            try {
                map = maps.get(mapid);
            } finally {
                mapsRLock.unlock();
            }

            if (map != null) {
                lastAccess.put(mapid, Server.getInstance().getCurrentTime());
                return map;
            }
        }

        map = MapFactory.loadMapFromWz(mapid, world, channel, event);

        if (cache) {
            mapsWLock.lock();
            try {
                maps.put(mapid, map);
            } finally {
                mapsWLock.unlock();
            }
            lastAccess.put(mapid, Server.getInstance().getCurrentTime());
        }

        return map;
    }

    public MapleMap getMap(int mapid) {
        MapleMap map;

        mapsRLock.lock();
        try {
            map = maps.get(mapid);
        } finally {
            mapsRLock.unlock();
        }

        if (map != null) {
            // 命中缓存时刷新访问时间，保证"玩家正在赶往的地图"不会被判定为空闲
            lastAccess.put(mapid, Server.getInstance().getCurrentTime());
            return markIfScriptInit(map);
        }

        return markIfScriptInit(loadMapFromWz(mapid, true));
    }

    public MapleMap getMapByLifeId(int lifeId) {
        String mapId = MapFactory.getMapIdByLifeId(lifeId);
        return mapId == null ? null : getMap(Integer.parseInt(mapId));
    }

    public MapleMap getDisposableMap(int mapid) {
        return loadMapFromWz(mapid, false);
    }

    public boolean isMapLoaded(int mapId) {
        mapsRLock.lock();
        try {
            return maps.containsKey(mapId);
        } finally {
            mapsRLock.unlock();
        }
    }

    public Map<Integer, MapleMap> getMaps() {
        mapsRLock.lock();
        try {
            return new HashMap<>(maps);
        } finally {
            mapsRLock.unlock();
        }
    }

    public void updateMaps() {
        for (MapleMap map : getMaps().values()) {
            map.respawn();
            map.mobMpRecovery();
        }
    }

    /**
     * 淘汰空闲的地图缓存，回收随运行时间单调增长的堆内存。
     * <p>
     * 只淘汰同时满足"无玩家、无事件、无地图所有权、无商店"且空闲超过 idleMillis 的地图；
     * 若淘汰后仍超过 maxMaps 上限，再按最近访问时间由远及近补充淘汰。
     *
     * @param occupiedMapIds 当前频道所有玩家所在的地图 id，用于兜住玩家切图瞬间的空窗
     * @param idleMillis     允许淘汰的空闲时长（毫秒）
     * @param maxMaps        单频道缓存地图数量上限
     * @return 实际淘汰的地图数量
     */
    public int evictIdleMaps(Set<Integer> occupiedMapIds, long idleMillis, int maxMaps) {
        final long now = Server.getInstance().getCurrentTime();
        List<Integer> idleCandidates = new ArrayList<>();
        List<Integer> lruCandidates = new ArrayList<>();
        int loaded;

        mapsRLock.lock();
        try {
            loaded = maps.size();
            for (Map.Entry<Integer, MapleMap> entry : maps.entrySet()) {
                int mapid = entry.getKey();
                if (occupiedMapIds.contains(mapid) || !entry.getValue().isEvictable()) {
                    continue;
                }

                long last = lastAccess.getOrDefault(mapid, now);
                if (now - last >= idleMillis) {
                    idleCandidates.add(mapid);
                } else {
                    lruCandidates.add(mapid);
                }
            }
        } finally {
            mapsRLock.unlock();
        }

        if (idleCandidates.isEmpty() && loaded <= maxMaps) {
            return 0;
        }

        List<Integer> toEvict = new ArrayList<>(idleCandidates);
        int remain = loaded - idleCandidates.size();
        if (remain > maxMaps) {
            lruCandidates.sort(Comparator.comparingLong(id -> lastAccess.getOrDefault(id, now)));
            int need = remain - maxMaps;
            for (int i = 0; i < lruCandidates.size() && need > 0; i++, need--) {
                toEvict.add(lruCandidates.get(i));
            }
        }

        int evicted = 0;
        for (Integer mapid : toEvict) {
            MapleMap map;

            mapsWLock.lock();
            try {
                map = maps.remove(mapid);
                lastAccess.remove(mapid);
            } finally {
                mapsWLock.unlock();
            }

            if (map == null) {
                continue;
            }

            // 只摘除缓存引用，不调用 dispose：地图对象可能仍被全局事件脚本长期持有
            // （如 Boats.js 在 init 阶段取出的船坞/船舱地图），销毁会让这些引用上的
            // footholds、portals 变为 null，导致脚本后续刷怪时抛出 NPE。
            // 摘除后缓存不再持有强引用，等地图上的定时任务（无玩家时会自行停止）
            // 释放引用后即可被 GC 回收，内存同样能归还。
            evicted++;
        }

        return evicted;
    }

    public void dispose() {
        for (MapleMap map : getMaps().values()) {
            map.dispose();
        }

        lastAccess.clear();
        this.event = null;
    }

}