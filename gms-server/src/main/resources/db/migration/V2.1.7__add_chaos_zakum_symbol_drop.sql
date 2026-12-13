-- 进阶扎昆（Chaos Zakum）的象征掉落
-- 道具 4001138 仿照扎昆的象征（4001083）新增，由进阶扎昆 8800102 掉落。
-- 掉率沿用扎昆的象征在 8800002 上的实际生效值 999999（约 100%，实际还会乘频道掉率）。

INSERT INTO `drop_data` (`dropperid`, `itemid`, `minimum_quantity`, `maximum_quantity`, `questid`, `chance`)
VALUES
    (8800102, 4001138, 1, 1, 0, 999999)
ON DUPLICATE KEY UPDATE
    `minimum_quantity` = VALUES(`minimum_quantity`),
    `maximum_quantity` = VALUES(`maximum_quantity`),
    `questid` = VALUES(`questid`),
    `chance` = VALUES(`chance`);