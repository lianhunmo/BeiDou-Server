/*
    This file is part of the HeavenMS MapleStory Server
    Copyleft (L) 2016 - 2019 RonanLana

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License as
    published by the Free Software Foundation version 3 as published by
    the Free Software Foundation. You may not use, modify or distribute
    this program under any other version of the GNU Affero General Public
    License.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Affero General Public License for more details.

    You should have received a copy of the GNU Affero General Public License
    along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/

/**
 * @author: Ronan
 * @event: Chaos Horntail Battle
 */

var isPq = true;
var minPlayers = 6, maxPlayers = 30;
var minLevel = 150, maxLevel = 255;
var entryMap = 240060001;
var exitMap = 240050600;
var recruitMap = 240050400;
var clearMap = 240050600;

var minMapId = 240060001;
var maxMapId = 240060201;

var eventTime = 120;     // 120 minutes

const maxLobbies = 1;

const GameConfig = Java.type('org.gms.config.GameConfig');
minPlayers = GameConfig.getServerBoolean("use_enable_solo_expeditions") ? 1 : minPlayers;  //如果解除远征队人数限制，则最低人数改为1人
// 进阶暗黑龙王固定要求 150 级起，不随 use_enable_party_level_limit_lift 放宽，避免绕过等级门槛

function init() {
    setEventRequirements();
}

function getMaxLobbies() {
    return maxLobbies;
}

function setEventRequirements() {
    var reqStr = "";

    reqStr += "\r\n   组队人数: ";
    if (maxPlayers - minPlayers >= 1) {
        reqStr += minPlayers + " ~ " + maxPlayers;
    } else {
        reqStr += minPlayers;
    }

    reqStr += "\r\n   等级要求: ";
    if (maxLevel - minLevel >= 1) {
        reqStr += minLevel + " ~ " + maxLevel;
    } else {
        reqStr += minLevel;
    }

    reqStr += "\r\n   时间限制: ";
    reqStr += eventTime + " 分钟";

    em.setProperty("party", reqStr);
}

function setEventExclusives(eim) {
    var itemSet = [];
    eim.setExclusiveItems(itemSet);
}

function setEventRewards(eim) {
    var itemSet, itemQty, evLevel, expStages, mesoStages;

    evLevel = 1;    //Rewards at clear PQ
    itemSet = [];
    itemQty = [];
    eim.setEventRewards(evLevel, itemSet, itemQty);

    expStages = [];    //bonus exp given on CLEAR stage signal
    eim.setEventClearStageExp(expStages);

    mesoStages = [];    //bonus meso given on CLEAR stage signal
    eim.setEventClearStageMeso(mesoStages);
}

function afterSetup(eim) {}

function setup(channel) {
    var eim = em.newInstance("ChaosHorntail" + channel);
    eim.setProperty("canJoin", 1);
    eim.setProperty("defeatedBoss", 0);
    eim.setProperty("defeatedHead", 0);

    var level = 1;
    eim.getInstanceMap(240060001).resetPQ(level);
    eim.getInstanceMap(240060101).resetPQ(level);
    eim.getInstanceMap(240060201).resetPQ(level);

    const LifeFactory = Java.type('org.gms.server.life.LifeFactory');
    const Point = Java.type('java.awt.Point');
    var map, mob;
    map = eim.getInstanceMap(240060001);
    mob = LifeFactory.getMonster(8810100);
    map.spawnMonsterOnGroundBelow(mob, new Point(960, 120));

    map = eim.getInstanceMap(240060101);
    mob = LifeFactory.getMonster(8810101);
    map.spawnMonsterOnGroundBelow(mob, new Point(-420, 120));

    eim.startEventTimer(eventTime * 60000);
    setEventRewards(eim);
    setEventExclusives(eim);

    return eim;
}

/**
 * 处理玩家进入远征副本事件 - 当玩家进入进阶暗黑龙王副本时触发
 * @param {ExpeditionInstanceManager} eim - 远征副本实例管理器
 * @param {Player} player - 进入副本的玩家对象
 * @returns {void}
 * @description 校验队长重生与等级门槛，通过后将玩家传送到副本入口地图
 */
function playerEntry(eim, player) {
    // 只有开启远征队的队长必须是转生者，队员不校验重生次数
    if (eim.isEventLeader(player) && (!GameConfig.getServerBoolean("use_rebirth_system") || player.getReborns() < 1)) {
        eim.unregisterPlayer(player);
        player.dropMessage(5, "[远征队] 进阶暗黑龙王要求开启远征队的队长是经历过重生的冒险者，你已被移出远征队。");
        return;
    }

    // 等级不足 minLevel 的角色无法进入进阶暗黑龙王副本
    if (player.getLevel() < minLevel) {
        eim.unregisterPlayer(player);
        player.dropMessage(5, "[远征队] 进阶暗黑龙王只对 " + minLevel + " 级及以上的冒险者开放，你已被移出远征队。");
        return;
    }

    eim.dropMessage(5, "[远征队] " + player.getName() + " 已进入进阶暗黑龙王副本地图。");
    var map = eim.getMapInstance(entryMap);
    player.changeMap(map, map.getPortal(0));
    //开启伤害记录
    if(GameConfig.getServerBoolean("damage_ranking")) {
        eim.startDamageRecording();
        player.dropMessage(6, "当前副本已开启伤害统计。");
    }
}

function scheduledTimeout(eim) {
    eim.broadcastDamageRanking();   // 时间结束时通报
    end(eim);
}

function changedMap(eim, player, mapid) {
    if (mapid < minMapId || mapid > maxMapId) {
        partyPlayersCheck(eim, player);
    }
}

function changedLeader(eim, leader) {}

function playerDead(eim, player) {}

function playerRevive(eim, player) {
    partyPlayersCheck(eim, player);
}

function playerDisconnected(eim, player) {
    partyPlayersCheck(eim, player);
}

function leftParty(eim, player) {}

function disbandParty(eim) {}

function monsterValue(eim, mobId) {
    return 1;
}

function playerUnregistered(eim, player) {}

function playerExit(eim, player) {
    eim.unregisterPlayer(player);
    player.changeMap(exitMap, 0);
}

function end(eim) {
    var party = eim.getPlayers();
    for (var i = 0; i < party.size(); i++) {
        playerExit(eim, party.get(i));
    }
    eim.dispose();
}

function giveRandomEventReward(eim, player) {
    eim.giveEventReward(player);
}

function clearPQ(eim) {
    eim.stopEventTimer();
    eim.setEventCleared();
}

function isChaosHorntailHead(mob) {
    var mobid = mob.getId();
    return (mobid == 8810100 || mobid == 8810101);
}

function isChaosHorntail(mob) {
    var mobid = mob.getId();
    return (mobid == 8810122);
}

function monsterKilled(mob, eim) {
    if (isChaosHorntail(mob)) {
        eim.setIntProperty("defeatedBoss", 1);
        eim.showClearEffect(mob.getMap().getId());
        eim.broadcastDamageRanking();  // BOSS死亡时通报
        eim.clearPQ();

        mob.getMap().broadcastChaosHorntailVictory();
    } else if (isChaosHorntailHead(mob)) {
        var killed = eim.getIntProperty("defeatedHead");
        eim.setIntProperty("defeatedHead", killed + 1);
        eim.showClearEffect(mob.getMap().getId());
    }
}

function allMonstersDead(eim) {}

function cancelSchedule() {}

function dispose(eim) {}
/**
 * 检测队伍人数是否满足最低人数要求
 * @param {ExpeditionInstanceManager} eim - 远征副本实例管理器
 * @param {Player} player - 触发事件的玩家对象
 * @returns {void}
 */
function partyPlayersCheck(eim, player) {
    if (eim.isExpeditionTeamLackingNow(true, minPlayers, player)) {
        eim.unregisterPlayer(player);
        eim.dropMessage(5, "[远征队] 队长已退出远征或者队伍人数不足最低要求，无法继续。");
        end(eim);
        return false;
    } else {
        eim.dropMessage(5, "[远征队] " + player.getName() + " 已离开副本。");
        eim.unregisterPlayer(player);
        return true;
    }
}