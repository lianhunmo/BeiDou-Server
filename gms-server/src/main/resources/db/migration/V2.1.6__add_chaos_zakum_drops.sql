INSERT INTO `drop_data` (`dropperid`, `itemid`, `minimum_quantity`, `maximum_quantity`, `questid`, `chance`)
SELECT 8800102, `itemid`, `minimum_quantity`, `maximum_quantity`, `questid`, `chance`
FROM `drop_data`
WHERE `dropperid` = 8800002;