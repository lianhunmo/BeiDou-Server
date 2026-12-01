-- 自动保存分批滚动间隔（秒）：每隔该时长保存一批在线角色，把整点一次性保存所有角色的尖峰摊平
INSERT INTO `game_config`(`config_type`, `config_sub_type`, `config_clazz`, `config_code`, `config_value`, `config_desc`, `update_time`)
SELECT 'server', 'Game Mechanics', 'java.lang.Long', 'autosave_interval_seconds', '720', 'autosave_interval_seconds', '2026-11-30 00:00:00'
WHERE NOT EXISTS (
    SELECT 1 FROM `game_config` WHERE `config_code` = 'autosave_interval_seconds'
);

-- 每轮自动保存的角色数量，0 表示按在线人数与保存周期自动推算
INSERT INTO `game_config`(`config_type`, `config_sub_type`, `config_clazz`, `config_code`, `config_value`, `config_desc`, `update_time`)
SELECT 'server', 'Game Mechanics', 'java.lang.Integer', 'autosave_batch_size', '0', 'autosave_batch_size', '2026-11-30 00:00:00'
WHERE NOT EXISTS (
    SELECT 1 FROM `game_config` WHERE `config_code` = 'autosave_batch_size'
);

-- 中文内容
INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'zh-CN', 'game_config', 'autosave_interval_seconds', '自动保存分批间隔（秒），每隔该时长保存一批在线角色，用于摊平整点存档压力', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'zh-CN' AND `lang_code` = 'autosave_interval_seconds'
);

INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'zh-CN', 'game_config', 'autosave_batch_size', '每轮自动保存的角色数量，0 表示按在线人数自动计算', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'zh-CN' AND `lang_code` = 'autosave_batch_size'
);

-- 英文内容
INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'en-US', 'game_config', 'autosave_interval_seconds', 'Interval in seconds between autosave batches, spreads the hourly save load over multiple rounds', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'en-US' AND `lang_code` = 'autosave_interval_seconds'
);

INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'en-US', 'game_config', 'autosave_batch_size', 'Number of characters saved per autosave round, 0 means calculated from online players automatically', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'en-US' AND `lang_code` = 'autosave_batch_size'
);