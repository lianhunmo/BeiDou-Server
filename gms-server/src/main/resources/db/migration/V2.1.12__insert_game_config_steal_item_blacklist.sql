-- 神通术（Steal）窃取物品黑名单：列表中的物品不允许被偷取
-- 默认黑名单：火焰羽毛(4001006)、黄金枫叶(4000313)、枫叶(4001126)、HP上限突破药剂(2024000)、MP上限突破药剂(2024001)
INSERT INTO `game_config`(`config_type`, `config_sub_type`, `config_clazz`, `config_code`, `config_value`, `config_desc`, `update_time`)
SELECT 'server', 'Game Mechanics', 'java.lang.String', 'steal_item_blacklist', '[4001006,4000313,4001126,2024000,2024001]', 'steal_item_blacklist', '2026-12-18 00:00:00'
WHERE NOT EXISTS (
    SELECT 1 FROM `game_config` WHERE `config_code` = 'steal_item_blacklist'
);

-- 中文内容
INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'zh-CN', 'game_config', 'steal_item_blacklist', '神通术不允许窃取的物品ID黑名单，配置为数组，例如：[4001006,4000313,4001126,2024000,2024001]', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'zh-CN' AND `lang_code` = 'steal_item_blacklist'
);

-- 英文内容
INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'en-US', 'game_config', 'steal_item_blacklist', 'Item ID blacklist that the Steal skill cannot steal from, configured as an array, e.g. [4001006,4000313,4001126,2024000,2024001]', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'en-US' AND `lang_code` = 'steal_item_blacklist'
);