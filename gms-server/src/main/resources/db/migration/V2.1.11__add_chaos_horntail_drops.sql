-- 进阶暗黑龙王（Chaos Horntail）掉落沿用普通暗黑龙王本体的掉落表
-- 掉落主体为进阶暗黑龙王最终阶段 8810122，对应普通暗黑龙王本体 8810018

INSERT INTO `drop_data` (`dropperid`, `itemid`, `minimum_quantity`, `maximum_quantity`, `questid`, `chance`)
SELECT 8810122, `itemid`, `minimum_quantity`, `maximum_quantity`, `questid`, `chance`
FROM `drop_data`
WHERE `dropperid` = 8810018;