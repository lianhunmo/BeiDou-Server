-- 将 drop_rate 拆分为怪物爆率(drop_rate)与反应堆爆率(reactor_drop_rate)
-- 反应堆爆率默认继承各大区当前的 drop_rate，保证升级后反应堆掉落行为不变
INSERT INTO `game_config`(`config_type`, `config_sub_type`, `config_clazz`, `config_code`, `config_value`, `config_desc`, `update_time`)
SELECT 'world', d.config_sub_type, 'java.lang.Float', 'reactor_drop_rate', d.config_value, 'reactor_drop_rate', NOW()
FROM `game_config` AS d
         LEFT JOIN `game_config` AS r
                   ON r.config_type = 'world'
                       AND r.config_sub_type = d.config_sub_type
                       AND r.config_code = 'reactor_drop_rate'
WHERE d.config_type = 'world'
  AND d.config_code = 'drop_rate'
  AND r.id IS NULL;

-- 中文内容
INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'zh-CN', 'game_config', 'reactor_drop_rate', '反应堆爆率，仅作用于反应堆掉落，与怪物爆率(drop_rate)分开配置', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'zh-CN' AND `lang_code` = 'reactor_drop_rate'
);

-- 英文内容
INSERT INTO `lang_resources`(`lang_type`, `lang_base`, `lang_code`, `lang_value`, `lang_extend`)
SELECT 'en-US', 'game_config', 'reactor_drop_rate', 'Reactor drop rate, only affects reactor drops and is configured separately from the monster drop rate (drop_rate)', NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `lang_resources` WHERE `lang_type` = 'en-US' AND `lang_code` = 'reactor_drop_rate'
);