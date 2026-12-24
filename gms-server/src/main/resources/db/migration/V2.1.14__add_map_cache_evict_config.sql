-- 地图缓存淘汰扫描间隔（毫秒）：每隔该时长扫描各频道空闲地图并回收，用于抑制地图缓存随运行时间单调增长
INSERT INTO `game_config`(`config_type`, `config_sub_type`, `config_clazz`, `config_code`, `config_value`, `config_desc`, `update_time`)
SELECT 'server', 'Game Mechanics', 'java.lang.Long', 'map_cache_evict_interval', '3600000', 'map_cache_evict_interval', '2026-12-20 00:00:00'
WHERE NOT EXISTS (
    SELECT 1 FROM `game_config` WHERE `config_code` = 'map_cache_evict_interval'
);

-- 地图空闲多久后可被淘汰（毫秒），0 表示关闭地图缓存淘汰
INSERT INTO `game_config`(`config_type`, `config_sub_type`, `config_clazz`, `config_code`, `config_value`, `config_desc`, `update_time`)
SELECT 'server', 'Game Mechanics', 'java.lang.Long', 'map_cache_idle_time', '300000', 'map_cache_idle_time', '2026-12-20 00:00:00'
WHERE NOT EXISTS (
    SELECT 1 FROM `game_config` WHERE `config_code` = 'map_cache_idle_time'
);

-- 单频道缓存地图数量上限，超出后按最近访问时间由远及近淘汰，0 表示不限制
INSERT INTO `game_config`(`config_type`, `config_sub_type`, `config_clazz`, `config_code`, `config_value`, `config_desc`, `update_time`)
SELECT 'server', 'Game Mechanics', 'java.lang.Integer', 'map_cache_max_per_channel', '150', 'map_cache_max_per_channel', '2026-12-20 00:00:00'
WHERE NOT EXISTS (
    SELECT 1 FROM `game_config` WHERE `config_code` = 'map_cache_max_per_channel'
);

-- 中文内容
INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'zh-CN', 'game_config', 'map_cache_evict_interval', '地图缓存淘汰扫描间隔（毫秒），每隔该时长回收一次空闲地图', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'zh-CN' AND `lang_code` = 'map_cache_evict_interval'
);

INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'zh-CN', 'game_config', 'map_cache_idle_time', '地图空闲多久后可被淘汰（毫秒），设为 0 表示关闭地图缓存淘汰', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'zh-CN' AND `lang_code` = 'map_cache_idle_time'
);

INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'zh-CN', 'game_config', 'map_cache_max_per_channel', '单频道缓存地图数量上限，超出后按最近访问时间由远及近淘汰，设为 0 表示不限制', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'zh-CN' AND `lang_code` = 'map_cache_max_per_channel'
);

-- 英文内容
INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'en-US', 'game_config', 'map_cache_evict_interval', 'Interval in milliseconds between map cache eviction scans, which reclaim idle maps', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'en-US' AND `lang_code` = 'map_cache_evict_interval'
);

INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'en-US', 'game_config', 'map_cache_idle_time', 'How long a map must stay idle in milliseconds before it can be evicted, set 0 to disable map cache eviction', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'en-US' AND `lang_code` = 'map_cache_idle_time'
);

INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'en-US', 'game_config', 'map_cache_max_per_channel', 'Max cached maps per channel, exceeding maps are evicted by least recent access, set 0 for unlimited', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'en-US' AND `lang_code` = 'map_cache_max_per_channel'
);