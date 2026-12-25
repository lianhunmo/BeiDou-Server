-- P0：补全角色加载/存档热路径索引。
-- 背景：saveCharToDB 与登录加载会对十余张表执行 WHERE characterid = ? 的 SELECT/DELETE，
-- 这些列长期没有索引，InnoDB 只能全表扫描，并把扫描到的行全部加锁，
-- 多角色并发存档时互相锁等待，偶发卡顿甚至回档（同 V1.11.4 keymap 的问题）。
-- 本迁移只补索引，另将 area_info 由 MyISAM 升级为 InnoDB（表级锁会放大存档写入竞争），
-- 不改动列定义、不清洗或重置任何数据。
-- 每一项都先查 information_schema，已存在则跳过，兼容手工加过索引或迁移中断后重跑。
-- 注意：queststatus / questprogress / characterexplogs 数据量随角色与经验日志线性增长，
-- 建议在维护窗口执行，或先确认 MySQL 走 INPLACE 在线 DDL 再放行。

-- area_info：MyISAM 表级锁在存档写入时成为瓶颈，先升级引擎再补索引
SET @area_info_engine_sql = (
  SELECT IF(UPPER(`ENGINE`) = 'INNODB',
            'SELECT 1',
            'ALTER TABLE `area_info` ENGINE = InnoDB')
  FROM `information_schema`.`TABLES`
  WHERE `TABLE_SCHEMA` = DATABASE() AND `TABLE_NAME` = 'area_info'
);
PREPARE area_info_engine_statement FROM @area_info_engine_sql;
EXECUTE area_info_engine_statement;
DEALLOCATE PREPARE area_info_engine_statement;

SET @idx_area_info_charid_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'area_info'
      AND `INDEX_NAME` = 'idx_charid'
  ),
  'SELECT 1',
  'ALTER TABLE `area_info` ADD INDEX `idx_charid` (`charid`)'
);
PREPARE idx_area_info_charid_statement FROM @idx_area_info_charid_sql;
EXECUTE idx_area_info_charid_statement;
DEALLOCATE PREPARE idx_area_info_charid_statement;

-- queststatus：加载与存档均按 characterid 过滤，表大且增长快，优先级最高
SET @idx_queststatus_characterid_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'queststatus'
      AND `INDEX_NAME` = 'idx_characterid'
  ),
  'SELECT 1',
  'ALTER TABLE `queststatus` ADD INDEX `idx_characterid` (`characterid`)'
);
PREPARE idx_queststatus_characterid_statement FROM @idx_queststatus_characterid_sql;
EXECUTE idx_queststatus_characterid_statement;
DEALLOCATE PREPARE idx_queststatus_characterid_statement;

-- questprogress：按 characterid 加载与存档
SET @idx_questprogress_characterid_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'questprogress'
      AND `INDEX_NAME` = 'idx_characterid'
  ),
  'SELECT 1',
  'ALTER TABLE `questprogress` ADD INDEX `idx_characterid` (`characterid`)'
);
PREPARE idx_questprogress_characterid_statement FROM @idx_questprogress_characterid_sql;
EXECUTE idx_questprogress_characterid_statement;
DEALLOCATE PREPARE idx_questprogress_characterid_statement;

-- medalmaps：现只有 queststatusid 索引，按 characterid 删除/加载无索引可用
SET @idx_medalmaps_characterid_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'medalmaps'
      AND `INDEX_NAME` = 'idx_characterid'
  ),
  'SELECT 1',
  'ALTER TABLE `medalmaps` ADD INDEX `idx_characterid` (`characterid`)'
);
PREPARE idx_medalmaps_characterid_statement FROM @idx_medalmaps_characterid_sql;
EXECUTE idx_medalmaps_characterid_statement;
DEALLOCATE PREPARE idx_medalmaps_characterid_statement;

-- skills：已有唯一索引 skillpair(skillid, characterid)，前导列是 skillid，
-- 无法用于 WHERE characterid = ?，需单独补 characterid 索引
SET @idx_skills_characterid_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'skills'
      AND `INDEX_NAME` = 'idx_characterid'
  ),
  'SELECT 1',
  'ALTER TABLE `skills` ADD INDEX `idx_characterid` (`characterid`)'
);
PREPARE idx_skills_characterid_statement FROM @idx_skills_characterid_sql;
EXECUTE idx_skills_characterid_statement;
DEALLOCATE PREPARE idx_skills_characterid_statement;

-- cooldowns：加载与存档均按 charid 过滤
SET @idx_cooldowns_charid_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'cooldowns'
      AND `INDEX_NAME` = 'idx_charid'
  ),
  'SELECT 1',
  'ALTER TABLE `cooldowns` ADD INDEX `idx_charid` (`charid`)'
);
PREPARE idx_cooldowns_charid_statement FROM @idx_cooldowns_charid_sql;
EXECUTE idx_cooldowns_charid_statement;
DEALLOCATE PREPARE idx_cooldowns_charid_statement;

-- playerdiseases：加载与存档均按 charid 过滤
SET @idx_playerdiseases_charid_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'playerdiseases'
      AND `INDEX_NAME` = 'idx_charid'
  ),
  'SELECT 1',
  'ALTER TABLE `playerdiseases` ADD INDEX `idx_charid` (`charid`)'
);
PREPARE idx_playerdiseases_charid_statement FROM @idx_playerdiseases_charid_sql;
EXECUTE idx_playerdiseases_charid_statement;
DEALLOCATE PREPARE idx_playerdiseases_charid_statement;

-- skillmacros：加载与存档均按 characterid 过滤
SET @idx_skillmacros_characterid_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'skillmacros'
      AND `INDEX_NAME` = 'idx_characterid'
  ),
  'SELECT 1',
  'ALTER TABLE `skillmacros` ADD INDEX `idx_characterid` (`characterid`)'
);
PREPARE idx_skillmacros_characterid_statement FROM @idx_skillmacros_characterid_sql;
EXECUTE idx_skillmacros_characterid_statement;
DEALLOCATE PREPARE idx_skillmacros_characterid_statement;

-- savedlocations：加载与存档均按 characterid 过滤
SET @idx_savedlocations_characterid_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'savedlocations'
      AND `INDEX_NAME` = 'idx_characterid'
  ),
  'SELECT 1',
  'ALTER TABLE `savedlocations` ADD INDEX `idx_characterid` (`characterid`)'
);
PREPARE idx_savedlocations_characterid_statement FROM @idx_savedlocations_characterid_sql;
EXECUTE idx_savedlocations_characterid_statement;
DEALLOCATE PREPARE idx_savedlocations_characterid_statement;

-- trocklocations：加载与存档均按 characterid 过滤
SET @idx_trocklocations_characterid_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'trocklocations'
      AND `INDEX_NAME` = 'idx_characterid'
  ),
  'SELECT 1',
  'ALTER TABLE `trocklocations` ADD INDEX `idx_characterid` (`characterid`)'
);
PREPARE idx_trocklocations_characterid_statement FROM @idx_trocklocations_characterid_sql;
EXECUTE idx_trocklocations_characterid_statement;
DEALLOCATE PREPARE idx_trocklocations_characterid_statement;

-- inventorymerchant：存档时 DELETE WHERE characterid = ? 无索引
SET @idx_inventorymerchant_characterid_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'inventorymerchant'
      AND `INDEX_NAME` = 'idx_characterid'
  ),
  'SELECT 1',
  'ALTER TABLE `inventorymerchant` ADD INDEX `idx_characterid` (`characterid`)'
);
PREPARE idx_inventorymerchant_characterid_statement FROM @idx_inventorymerchant_characterid_sql;
EXECUTE idx_inventorymerchant_characterid_statement;
DEALLOCATE PREPARE idx_inventorymerchant_characterid_statement;

-- characters.name：按名字查角色（私聊/组队/公会邀请/改名）走全表扫描
SET @idx_characters_name_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'characters'
      AND `INDEX_NAME` = 'idx_name'
  ),
  'SELECT 1',
  'ALTER TABLE `characters` ADD INDEX `idx_name` (`name`)'
);
PREPARE idx_characters_name_statement FROM @idx_characters_name_sql;
EXECUTE idx_characters_name_statement;
DEALLOCATE PREPARE idx_characters_name_statement;

-- guilds.name：WHERE name = ? 现无法命中 (guildid, name) 复合索引
SET @idx_guilds_name_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'guilds'
      AND `INDEX_NAME` = 'idx_name'
  ),
  'SELECT 1',
  'ALTER TABLE `guilds` ADD INDEX `idx_name` (`name`)'
);
PREPARE idx_guilds_name_statement FROM @idx_guilds_name_sql;
EXECUTE idx_guilds_name_statement;
DEALLOCATE PREPARE idx_guilds_name_statement;

-- guilds.leader：WHERE leader = ? 无索引
SET @idx_guilds_leader_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'guilds'
      AND `INDEX_NAME` = 'idx_leader'
  ),
  'SELECT 1',
  'ALTER TABLE `guilds` ADD INDEX `idx_leader` (`leader`)'
);
PREPARE idx_guilds_leader_statement FROM @idx_guilds_leader_sql;
EXECUTE idx_guilds_leader_statement;
DEALLOCATE PREPARE idx_guilds_leader_statement;

-- notes.to：收件箱查询 WHERE `to` = ? AND deleted = 0 无索引
SET @idx_notes_to_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'notes'
      AND `INDEX_NAME` = 'idx_to'
  ),
  'SELECT 1',
  'ALTER TABLE `notes` ADD INDEX `idx_to` (`to`)'
);
PREPARE idx_notes_to_statement FROM @idx_notes_to_sql;
EXECUTE idx_notes_to_statement;
DEALLOCATE PREPARE idx_notes_to_statement;

-- dueypackages.ReceiverId：登录与快递查询按收件人过滤
SET @idx_dueypackages_receiverid_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'dueypackages'
      AND `INDEX_NAME` = 'idx_receiverid'
  ),
  'SELECT 1',
  'ALTER TABLE `dueypackages` ADD INDEX `idx_receiverid` (`ReceiverId`)'
);
PREPARE idx_dueypackages_receiverid_statement FROM @idx_dueypackages_receiverid_sql;
EXECUTE idx_dueypackages_receiverid_statement;
DEALLOCATE PREPARE idx_dueypackages_receiverid_statement;

-- dueypackages.TIMESTAMP：过期快递清理 WHERE `TIMESTAMP` < ? 无索引
SET @idx_dueypackages_timestamp_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'dueypackages'
      AND `INDEX_NAME` = 'idx_timestamp'
  ),
  'SELECT 1',
  'ALTER TABLE `dueypackages` ADD INDEX `idx_timestamp` (`TIMESTAMP`)'
);
PREPARE idx_dueypackages_timestamp_statement FROM @idx_dueypackages_timestamp_sql;
EXECUTE idx_dueypackages_timestamp_statement;
DEALLOCATE PREPARE idx_dueypackages_timestamp_statement;

-- mts_items.seller：我的挂单查询按 seller 过滤
SET @idx_mts_items_seller_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'mts_items'
      AND `INDEX_NAME` = 'idx_seller'
  ),
  'SELECT 1',
  'ALTER TABLE `mts_items` ADD INDEX `idx_seller` (`seller`)'
);
PREPARE idx_mts_items_seller_statement FROM @idx_mts_items_seller_sql;
EXECUTE idx_mts_items_seller_statement;
DEALLOCATE PREPARE idx_mts_items_seller_statement;

-- mts_items：商城分页 WHERE tab = ? AND type = ? AND transfer = 0
SET @idx_mts_items_tab_type_transfer_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'mts_items'
      AND `INDEX_NAME` = 'idx_tab_type_transfer'
  ),
  'SELECT 1',
  'ALTER TABLE `mts_items` ADD INDEX `idx_tab_type_transfer` (`tab`, `type`, `transfer`)'
);
PREPARE idx_mts_items_tab_type_transfer_statement FROM @idx_mts_items_tab_type_transfer_sql;
EXECUTE idx_mts_items_tab_type_transfer_statement;
DEALLOCATE PREPARE idx_mts_items_tab_type_transfer_statement;

-- bbs_threads.guildid：公会公告板列表按 guildid 过滤
SET @idx_bbs_threads_guildid_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'bbs_threads'
      AND `INDEX_NAME` = 'idx_guildid'
  ),
  'SELECT 1',
  'ALTER TABLE `bbs_threads` ADD INDEX `idx_guildid` (`guildid`)'
);
PREPARE idx_bbs_threads_guildid_statement FROM @idx_bbs_threads_guildid_sql;
EXECUTE idx_bbs_threads_guildid_statement;
DEALLOCATE PREPARE idx_bbs_threads_guildid_statement;

-- bbs_replies.threadid：读取/删除帖子回复按 threadid 过滤
SET @idx_bbs_replies_threadid_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'bbs_replies'
      AND `INDEX_NAME` = 'idx_threadid'
  ),
  'SELECT 1',
  'ALTER TABLE `bbs_replies` ADD INDEX `idx_threadid` (`threadid`)'
);
PREPARE idx_bbs_replies_threadid_statement FROM @idx_bbs_replies_threadid_sql;
EXECUTE idx_bbs_replies_threadid_statement;
DEALLOCATE PREPARE idx_bbs_replies_threadid_statement;

-- storages：登录时 WHERE accountid = ? AND world = ? 无索引
SET @idx_storages_account_world_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'storages'
      AND `INDEX_NAME` = 'idx_account_world'
  ),
  'SELECT 1',
  'ALTER TABLE `storages` ADD INDEX `idx_account_world` (`accountid`, `world`)'
);
PREPARE idx_storages_account_world_statement FROM @idx_storages_account_world_sql;
EXECUTE idx_storages_account_world_statement;
DEALLOCATE PREPARE idx_storages_account_world_statement;

-- bosslog_daily：出击次数校验 WHERE characterid = ? AND bosstype LIKE ?
SET @idx_bosslog_daily_char_boss_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'bosslog_daily'
      AND `INDEX_NAME` = 'idx_char_boss'
  ),
  'SELECT 1',
  'ALTER TABLE `bosslog_daily` ADD INDEX `idx_char_boss` (`characterid`, `bosstype`)'
);
PREPARE idx_bosslog_daily_char_boss_statement FROM @idx_bosslog_daily_char_boss_sql;
EXECUTE idx_bosslog_daily_char_boss_statement;
DEALLOCATE PREPARE idx_bosslog_daily_char_boss_statement;

-- bosslog_weekly：同上，周常 BOSS 计数
SET @idx_bosslog_weekly_char_boss_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'bosslog_weekly'
      AND `INDEX_NAME` = 'idx_char_boss'
  ),
  'SELECT 1',
  'ALTER TABLE `bosslog_weekly` ADD INDEX `idx_char_boss` (`characterid`, `bosstype`)'
);
PREPARE idx_bosslog_weekly_char_boss_statement FROM @idx_bosslog_weekly_char_boss_sql;
EXECUTE idx_bosslog_weekly_char_boss_statement;
DEALLOCATE PREPARE idx_bosslog_weekly_char_boss_statement;

-- characterexplogs：经验日志表随游玩无限增长，删除角色时 DELETE WHERE charid = ? 无索引
SET @idx_characterexplogs_charid_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'characterexplogs'
      AND `INDEX_NAME` = 'idx_charid'
  ),
  'SELECT 1',
  'ALTER TABLE `characterexplogs` ADD INDEX `idx_charid` (`charid`)'
);
PREPARE idx_characterexplogs_charid_statement FROM @idx_characterexplogs_charid_sql;
EXECUTE idx_characterexplogs_charid_statement;
DEALLOCATE PREPARE idx_characterexplogs_charid_statement;