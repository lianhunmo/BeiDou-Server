-- P1：清理冗余二级索引。
-- 原理：InnoDB 的二级索引叶子节点已隐含主键列，因此任何"以主键列开头"的二级索引
-- 都等价于主键的一份副本，既无法为 WHERE 主键 之外的查询提供有效过滤，
-- 又会在每次 INSERT/UPDATE 时同步维护，白白放大 accounts / characters 这两张最常写表的写开销。
-- 本次仅删除确认无人使用的冗余索引，不改动任何业务列或数据：
--   accounts.ranking1(id, banned)                       —— 无 WHERE banned 或 ORDER BY banned 的查询
--   accounts.id(id, name)                               —— name 已有 UNIQUE KEY `name` 覆盖
--   accounts.id_2(id, nxCredit, maplePoint, nxPrepaid)   —— 无按点数排序/过滤的查询
--   characters.id(id, accountid, world)                 —— accountid 已有独立索引
--   characters.id_2(id, accountid, name)                —— name 已由 V2.1.15 idx_name 覆盖
--   guilds.guildid(guildid, name)                       —— guildid 即主键，name 已由 V2.1.15 idx_name 覆盖
--   monstercarddata.id(id) 唯一索引                     —— 与 PRIMARY KEY(id) 完全重复
-- 说明：仓库建表脚本中未命名的 INDEX(id, ...) 会被 MySQL 自动命名为首列名，
--       即 id / id_2；若目标库索引名不同，删除前的存在性判断会自动跳过，不会误删。
-- 保留项：characters.ranking1(level, exp)、ranking2(gm, job)、accountid、party 服务于排行与组队，切勿删除。
-- 执行前建议先人工核对：SHOW INDEX FROM `accounts`; SHOW INDEX FROM `characters`; SHOW INDEX FROM `guilds`;

SET @drop_accounts_ranking1_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'accounts'
      AND `INDEX_NAME` = 'ranking1'
      AND `INDEX_NAME` <> 'PRIMARY'
  ),
  'ALTER TABLE `accounts` DROP INDEX `ranking1`',
  'SELECT 1'
);
PREPARE drop_accounts_ranking1_statement FROM @drop_accounts_ranking1_sql;
EXECUTE drop_accounts_ranking1_statement;
DEALLOCATE PREPARE drop_accounts_ranking1_statement;

SET @drop_accounts_id_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'accounts'
      AND `INDEX_NAME` = 'id'
      AND `INDEX_NAME` <> 'PRIMARY'
  ),
  'ALTER TABLE `accounts` DROP INDEX `id`',
  'SELECT 1'
);
PREPARE drop_accounts_id_statement FROM @drop_accounts_id_sql;
EXECUTE drop_accounts_id_statement;
DEALLOCATE PREPARE drop_accounts_id_statement;

SET @drop_accounts_id_2_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'accounts'
      AND `INDEX_NAME` = 'id_2'
      AND `INDEX_NAME` <> 'PRIMARY'
  ),
  'ALTER TABLE `accounts` DROP INDEX `id_2`',
  'SELECT 1'
);
PREPARE drop_accounts_id_2_statement FROM @drop_accounts_id_2_sql;
EXECUTE drop_accounts_id_2_statement;
DEALLOCATE PREPARE drop_accounts_id_2_statement;

SET @drop_characters_id_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'characters'
      AND `INDEX_NAME` = 'id'
      AND `INDEX_NAME` <> 'PRIMARY'
  ),
  'ALTER TABLE `characters` DROP INDEX `id`',
  'SELECT 1'
);
PREPARE drop_characters_id_statement FROM @drop_characters_id_sql;
EXECUTE drop_characters_id_statement;
DEALLOCATE PREPARE drop_characters_id_statement;

SET @drop_characters_id_2_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'characters'
      AND `INDEX_NAME` = 'id_2'
      AND `INDEX_NAME` <> 'PRIMARY'
  ),
  'ALTER TABLE `characters` DROP INDEX `id_2`',
  'SELECT 1'
);
PREPARE drop_characters_id_2_statement FROM @drop_characters_id_2_sql;
EXECUTE drop_characters_id_2_statement;
DEALLOCATE PREPARE drop_characters_id_2_statement;

SET @drop_guilds_guildid_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'guilds'
      AND `INDEX_NAME` = 'guildid'
      AND `INDEX_NAME` <> 'PRIMARY'
  ),
  'ALTER TABLE `guilds` DROP INDEX `guildid`',
  'SELECT 1'
);
PREPARE drop_guilds_guildid_statement FROM @drop_guilds_guildid_sql;
EXECUTE drop_guilds_guildid_statement;
DEALLOCATE PREPARE drop_guilds_guildid_statement;

SET @drop_monstercarddata_id_sql = IF(
  EXISTS(
    SELECT 1 FROM `information_schema`.`STATISTICS`
    WHERE `TABLE_SCHEMA` = DATABASE()
      AND `TABLE_NAME` = 'monstercarddata'
      AND `INDEX_NAME` = 'id'
      AND `INDEX_NAME` <> 'PRIMARY'
  ),
  'ALTER TABLE `monstercarddata` DROP INDEX `id`',
  'SELECT 1'
);
PREPARE drop_monstercarddata_id_statement FROM @drop_monstercarddata_id_sql;
EXECUTE drop_monstercarddata_id_statement;
DEALLOCATE PREPARE drop_monstercarddata_id_statement;