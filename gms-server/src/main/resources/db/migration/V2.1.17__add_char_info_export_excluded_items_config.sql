-- 查看他人角色信息时是否下发对方宠物的过滤道具清单，关闭后客户端不再收到非本角色的 PET_EXCEPTION_LIST 封包
INSERT INTO `game_config`(`config_type`, `config_sub_type`, `config_clazz`, `config_code`, `config_value`, `config_desc`, `update_time`)
SELECT 'server', 'Game Mechanics', 'java.lang.Boolean', 'use_export_excluded_items_on_char_info', 'true', 'use_export_excluded_items_on_char_info', '2026-12-29 00:00:00'
WHERE NOT EXISTS (
    SELECT 1 FROM `game_config` WHERE `config_code` = 'use_export_excluded_items_on_char_info'
);

-- 中文内容
INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'zh-CN', 'game_config', 'use_export_excluded_items_on_char_info', '查看其他角色信息时是否同步下发对方宠物的过滤道具清单，关闭后客户端不再收到非本角色的宠物过滤列表封包（排查客户端闪退时可关闭做对照）', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'zh-CN' AND `lang_code` = 'use_export_excluded_items_on_char_info'
);

-- 英文内容
INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'en-US', 'game_config', 'use_export_excluded_items_on_char_info', 'Whether to send the target character pet item filter list when requesting another character info, disable it to stop sending foreign PET_EXCEPTION_LIST packets while troubleshooting client crashes', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'en-US' AND `lang_code` = 'use_export_excluded_items_on_char_info'
);