-- 将 item_slot_max 拆分为三类可独立配置的堆叠上限：
-- item_slot_max_consume       消耗栏药水等非可充值物品
-- item_slot_max_rechargeable  消耗栏可充值物品（飞镖、子弹）
-- item_slot_max_etc           其他栏（ETC）物品
-- 三项分类配置为 0 时沿用原 item_slot_max，item_slot_max 为 0 时取 wz 定义的堆叠数量

INSERT INTO `game_config`(`config_type`, `config_sub_type`, `config_clazz`, `config_code`, `config_value`, `config_desc`, `update_time`)
SELECT 'server', 'Game Mechanics', 'java.lang.Short', 'item_slot_max_consume', '0', 'item_slot_max_consume', '2026-12-16 00:00:00'
WHERE NOT EXISTS (
    SELECT 1 FROM `game_config` WHERE `config_code` = 'item_slot_max_consume'
);

INSERT INTO `game_config`(`config_type`, `config_sub_type`, `config_clazz`, `config_code`, `config_value`, `config_desc`, `update_time`)
SELECT 'server', 'Game Mechanics', 'java.lang.Short', 'item_slot_max_rechargeable', '0', 'item_slot_max_rechargeable', '2026-12-16 00:00:00'
WHERE NOT EXISTS (
    SELECT 1 FROM `game_config` WHERE `config_code` = 'item_slot_max_rechargeable'
);

INSERT INTO `game_config`(`config_type`, `config_sub_type`, `config_clazz`, `config_code`, `config_value`, `config_desc`, `update_time`)
SELECT 'server', 'Game Mechanics', 'java.lang.Short', 'item_slot_max_etc', '0', 'item_slot_max_etc', '2026-12-16 00:00:00'
WHERE NOT EXISTS (
    SELECT 1 FROM `game_config` WHERE `config_code` = 'item_slot_max_etc'
);

-- 中文内容
INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'zh-CN', 'game_config', 'item_slot_max_consume', '消耗栏药水等非可充值物品的最大堆叠，0为沿用item_slot_max（item_slot_max为0时取wz定义的堆叠数量）', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'zh-CN' AND `lang_code` = 'item_slot_max_consume'
);

INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'zh-CN', 'game_config', 'item_slot_max_rechargeable', '消耗栏可充值物品（飞镖、子弹）的最大堆叠，0为沿用item_slot_max（item_slot_max为0时取wz定义的堆叠数量）', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'zh-CN' AND `lang_code` = 'item_slot_max_rechargeable'
);

INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'zh-CN', 'game_config', 'item_slot_max_etc', '其他栏（ETC）物品的最大堆叠，0为沿用item_slot_max（item_slot_max为0时取wz定义的堆叠数量）', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'zh-CN' AND `lang_code` = 'item_slot_max_etc'
);

-- 英文内容
INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'en-US', 'game_config', 'item_slot_max_consume', 'Max stack for Consume items such as potions (non-rechargeable), 0 falls back to item_slot_max, which in turn falls back to the WZ-defined stack amount when 0', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'en-US' AND `lang_code` = 'item_slot_max_consume'
);

INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'en-US', 'game_config', 'item_slot_max_rechargeable', 'Max stack for rechargeable Consume items (throwing stars and bullets), 0 falls back to item_slot_max, which in turn falls back to the WZ-defined stack amount when 0', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'en-US' AND `lang_code` = 'item_slot_max_rechargeable'
);

INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'en-US', 'game_config', 'item_slot_max_etc', 'Max stack for Etc items, 0 falls back to item_slot_max, which in turn falls back to the WZ-defined stack amount when 0', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'en-US' AND `lang_code` = 'item_slot_max_etc'
);

-- 更新原 item_slot_max 的中英文说明，标明其作为分类配置兜底值的含义
UPDATE `lang_resources` SET `lang_value` = '消耗栏和其他栏物品最大堆叠的兜底值，当分类配置（item_slot_max_consume/item_slot_max_rechargeable/item_slot_max_etc）为0时生效，0为默认取wz定义的堆叠数量'
WHERE `lang_type` = 'zh-CN' AND `lang_code` = 'item_slot_max';

UPDATE `lang_resources` SET `lang_value` = 'Fallback max stack for Consume and Etc items, used when the per-category configs (item_slot_max_consume/item_slot_max_rechargeable/item_slot_max_etc) are 0; 0 means using the WZ-defined stack amount'
WHERE `lang_type` = 'en-US' AND `lang_code` = 'item_slot_max';