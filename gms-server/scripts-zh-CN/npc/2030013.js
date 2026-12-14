/*
	This file is part of the OdinMS Maple Story Server
    Copyright (C) 2008 Patrick Huy <patrick.huy@frz.cc> 
                       Matthias Butz <matze@odinms.de>
                       Jan Christian Meyer <vimes@odinms.de>

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License version 3
    as published by the Free Software Foundation. You may not use, modify
    or distribute this program under any other version of the
    GNU Affero General Public License.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Affero General Public License for more details.

    You should have received a copy of the GNU Affero General Public License
    along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/
/*Adobis
 *
 *@author Alan (SharpAceX)
 *@author Ronan
 */

var status = 0;
var expedition;
var expedMembers;
var player;
var em;
const ExpeditionType = Java.type('org.gms.server.expeditions.ExpeditionType');
const ZAKUM = ExpeditionType.ZAKUM;
const CHAOS_ZAKUM = ExpeditionType.CHAOS_ZAKUM;
const CHAOS_ZAKUM_MIN_LEVEL = 150;
var exped = ZAKUM;
var expedName = "Zakum";
var expedBoss = "扎昆";
var expedMap = "扎昆祭坛";
var expedItem = 4001017;

var list = "你想做什么？#b\r\n\r\n#L1#查看当前远征队成员#l\r\n#L2#开始战斗！#l\r\n#L3#退出远征队#l";

function start() {
    action(1, 0, 0);
}

function hasRebirthRequirement() {
    const GameConfig = Java.type('org.gms.config.GameConfig');
    if (!GameConfig.getServerBoolean("use_rebirth_system")) {
        return false;
    }
    return cm.getChar().getReborns() >= 1;
}

function notifyChaosZakumRequirement() {
    cm.sendOk("进阶扎昆只对经历过#r重生#k的冒险者开放。\r\n请先完成重生，再来挑战进阶扎昆。");
    cm.dispose();
}

function notifyChaosZakumLevelRequirement() {
    cm.sendOk("进阶扎昆只对#r" + CHAOS_ZAKUM_MIN_LEVEL + " 级#k及以上的冒险者开放。\r\n请提升等级后再来挑战进阶扎昆。");
    cm.dispose();
}

function getExpedMinLevel() {
    return exped == CHAOS_ZAKUM ? CHAOS_ZAKUM_MIN_LEVEL : exped.getMinLevel();
}

function useExpedition(isChaos) {
    if (isChaos) {
        if (!hasRebirthRequirement()) {
            notifyChaosZakumRequirement();
            return false;
        }
        if (cm.getPlayer().getLevel() < CHAOS_ZAKUM_MIN_LEVEL) {
            notifyChaosZakumLevelRequirement();
            return false;
        }
        exped = CHAOS_ZAKUM;
        expedName = "ChaosZakum";
        expedBoss = "进阶扎昆";
        expedMap = "进阶扎昆祭坛";
        em = cm.getEventManager("ChaosZakumBattle");
    } else {
        exped = ZAKUM;
        expedName = "Zakum";
        expedBoss = "扎昆";
        expedMap = "扎昆祭坛";
        em = cm.getEventManager("ZakumBattle");
    }

    return true;
}

function showExpeditionChoice(joinMode) {
    var zakumEm = cm.getEventManager("ZakumBattle");
    var chaosEm = cm.getEventManager("ChaosZakumBattle");
    if (zakumEm == null || chaosEm == null) {
        cm.sendOk("扎昆远征队遇到了一个错误。");
        cm.dispose();
        return;
    }

    var msg = "#e#b<远征：扎昆>\r\n#k#n" + zakumEm.getProperty("party") + "\r\n";
    msg += (joinMode ? "#b#L1#加入扎昆远征队#l" : "#b#L1#挑战扎昆#l");
    msg += "\r\n\r\n#e#b<远征：进阶扎昆>\r\n#k#n" + chaosEm.getProperty("party") + "\r\n";
    if (!hasRebirthRequirement()) {
        msg += "#r（需要重生后才能挑战）#k\r\n";
    }
    if (cm.getPlayer().getLevel() < CHAOS_ZAKUM_MIN_LEVEL) {
        msg += "#r（需要达到 " + CHAOS_ZAKUM_MIN_LEVEL + " 级才能挑战）#k\r\n";
    }
    msg += (joinMode ? "#b#L2#加入进阶扎昆远征队#l" : "#b#L2#挑战进阶扎昆#l");

    cm.sendSimple(msg);
    status = joinMode ? 7 : 5;
}

function handleExpedition(ex) {
    expedition = ex;

    if (exped == CHAOS_ZAKUM && !hasRebirthRequirement()) {
        notifyChaosZakumRequirement();
        return;
    }

    if (player.getLevel() < getExpedMinLevel() || player.getLevel() > exped.getMaxLevel()) { //Don't fit requirement, thanks Conrad
        cm.sendOk("您不符合与" + expedBoss + "战斗的条件！");
        cm.dispose();
    } else if (expedition.isLeader(player)) { //If you're the leader, manage the exped
        if (expedition.isInProgress()) {    // thanks Conrad for noticing exped leaders being able to still manage in-progress expeds
            cm.sendOk("你的探险已经在进行中，对于那些仍在战斗中的人，让我们为那些勇敢的灵魂祈祷吧。");
            cm.dispose();
        } else {
            cm.sendSimple(list);
            status = 2;
        }
    } else if (expedition.isRegistering()) { //If the expedition is registering
        if (expedition.contains(player)) { //If you're in it but it hasn't started, be patient
            cm.sendOk("你已经注册了这次远征。请等待 #r" + expedition.getLeader().getName() + "#k 开始。");
            cm.dispose();
        } else { //If you aren't in it, you're going to get added
            cm.sendOk(expedition.addMember(cm.getPlayer()));
            cm.dispose();
        }
    } else if (expedition.isInProgress()) { //Only if the expedition is in progress
        if (expedition.contains(player)) { //If you're registered, warp you in
            var eim = em.getInstance(expedName + player.getClient().getChannel());
            if (eim.getIntProperty("canJoin") == 1) {
                eim.registerPlayer(player);
            } else {
                cm.sendOk("你的远征队已经开始对抗" + expedBoss + "的战斗。让我们为这些勇敢的灵魂祈祷。");
            }

            cm.dispose();
        } else { //If you're not in by now, tough luck
            cm.sendOk("另一支探险队已经主动挑战了" + expedBoss + "，让我们为这些勇敢的灵魂祈祷吧。");
            cm.dispose();
        }
    } else {
        cm.dispose();
    }
}

function action(mode, type, selection) {

    player = cm.getPlayer();

    if (mode == -1) {
        cm.dispose();
    } else {
        if (mode == 0) {
            cm.dispose();
            return;
        }

        if (status == 0) {
            if (!(cm.isQuestStarted(100200) || cm.isQuestCompleted(100200))) {   // thanks Vcoc for finding out a need of reapproval from the masters for Zakum expeditions
                if (player.getLevel() >= 50) {  // thanks Z1peR for noticing not-so-clear unmet requirements message here.
                    cm.sendOk("小心，古老的力量并未被遗忘……如果你希望有朝一日击败#r扎昆#k，首先要获得#b首领之家议会#k的批准，然后#b面对考验#k，只有这样你才有资格进行战斗。");
                } else {
                    cm.sendOk("小心，古老的力量并未被遗忘……");
                }

                cm.dispose();
                return;
            }

            var zakumExped = cm.getExpedition(ZAKUM);
            var chaosExped = cm.getExpedition(CHAOS_ZAKUM);
            var inZakum = zakumExped != null && zakumExped.contains(player);
            var inChaos = chaosExped != null && chaosExped.contains(player);

            if (inZakum && inChaos) {   // player enlisted on both, let them pick which one to manage
                showExpeditionChoice(true);
            } else if (inZakum) {   // already enlisted on the regular Zakum exped
                useExpedition(false);
                handleExpedition(zakumExped);
            } else if (inChaos) {   // already enlisted on the Chaos Zakum exped
                if (!useExpedition(true)) {
                    return;
                }
                handleExpedition(chaosExped);
            } else if (zakumExped == null && chaosExped == null) {  //Let the player choose which Zakum to challenge
                showExpeditionChoice(false);
            } else if (zakumExped == null) {
                if (!useExpedition(true)) {
                    return;
                }
                handleExpedition(chaosExped);
            } else if (chaosExped == null) {
                useExpedition(false);
                handleExpedition(zakumExped);
            } else {    // both expeditions are running, let the player pick one to join
                showExpeditionChoice(true);
            }
        } else if (status == 5) {
            if (selection == 1) {
                useExpedition(false);
            } else if (selection == 2) {
                if (!useExpedition(true)) {
                    return;
                }
            } else {
                cm.dispose();
                return;
            }

            if (em == null) {
                cm.sendOk("事件无法初始化，请在论坛上报告此问题。");
                cm.dispose();
                return;
            }

            if (player.getLevel() < getExpedMinLevel() || player.getLevel() > exped.getMaxLevel()) {
                cm.sendOk("您不符合与" + expedBoss + "战斗的条件！");
                cm.dispose();
                return;
            }

            cm.sendSimple("#e#b<远征：" + expedBoss + ">\r\n#k#n" + em.getProperty("party") + "\r\n\r\n你想组建一个团队来挑战 #r" + expedBoss + "#k 吗？\r\n#b#L1#让我们开始吧！#l\r\n#L2#不，我想再等一会儿...#l");
            status = 1;
        } else if (status == 7) {
            if (selection == 1) {
                useExpedition(false);
            } else if (selection == 2) {
                if (!useExpedition(true)) {
                    return;
                }
            } else {
                cm.dispose();
                return;
            }

            var chosenExped = cm.getExpedition(exped);
            if (chosenExped == null) {
                cm.sendOk("该远征队已经解散了，请稍后再试。");
                cm.dispose();
                return;
            }

            handleExpedition(chosenExped);
        } else if (status == 1) {
            if (selection == 1) {
                if (exped == CHAOS_ZAKUM) {
                    if (!hasRebirthRequirement()) {
                        notifyChaosZakumRequirement();
                        return;
                    }
                    if (player.getLevel() < CHAOS_ZAKUM_MIN_LEVEL) {
                        notifyChaosZakumLevelRequirement();
                        return;
                    }
                }

                if (!cm.haveItem(expedItem)) {
                    cm.sendOk("作为远征队领袖，你必须携带#b#t" + expedItem + "##k在你的物品栏中，与" + expedBoss + "进行战斗！");
                    cm.dispose();
                    return;
                }

                expedition = cm.getExpedition(exped);
                if (expedition != null) {
                    cm.sendOk("有人已经主动成为了远征队的领袖。试着加入他们吧！");
                    cm.dispose();
                    return;
                }

                var res = cm.createExpedition(exped);
                if (res == 0) {
                    cm.sendOk("#r" + expedBoss + " 远征#k 已经创建。\r\n\r\n再次与我交谈，查看当前队伍，或开始战斗！");
                } else if (res > 0) {
                    cm.sendOk("抱歉，您已经达到了此次远征的尝试配额！请另选他日再试……");
                } else {
                    cm.sendOk("在开始远征时发生了意外错误，请稍后重试。");
                }

                cm.dispose();

            } else if (selection == 2) {
                cm.sendOk("当然，并非每个人都能挑战" + expedBoss + "。");
                cm.dispose();

            }
        } else if (status == 2) {
            if (selection == 1) {
                if (expedition == null) {
                    cm.sendOk("无法加载远征。");
                    cm.dispose();
                    return;
                }
                expedMembers = expedition.getMemberList();
                var size = expedMembers.size();
                if (size == 1) {
                    cm.sendOk("你是探险队中唯一的成员。");
                    cm.dispose();
                    return;
                }
                var text = "以下成员组成了你的探险队（点击成员名字可以将其踢出探险队）：\r\n";
                text += "\r\n\t\t1." + expedition.getLeader().getName();
                for (var i = 1; i < size; i++) {
                    text += "\r\n#b#L" + (i + 1) + "#" + (i + 1) + ". " + expedMembers.get(i).getValue() + "#l\n";
                }
                cm.sendSimple(text);
                status = 6;
            } else if (selection == 2) {
                var min = exped.getMinSize();

                var size = expedition.getMemberList().size();
                if (size < min) {
                    cm.sendOk("你的远征队至少需要有" + min + "名玩家注册。");
                    cm.dispose();
                    return;
                }

                cm.sendOk("探险队将开始，现在将由护送你前往 #b" + expedMap + "#k。");
                status = 4;
            } else if (selection == 3) {
                const PacketCreator = Java.type('org.gms.util.PacketCreator');
                player.getMap().broadcastMessage(PacketCreator.serverNotice(6, expedition.getLeader().getName() + "探险结束了。"));
                cm.endExpedition(expedition);
                cm.sendOk("这次探险已经结束。有时候最好的策略就是逃跑。");
                cm.dispose();

            }
        } else if (status == 4) {
            if (em == null) {
                cm.sendOk("事件无法初始化，请在论坛上报告此问题。");
                cm.dispose();
                return;
            }

            em.setProperty("leader", player.getName());
            em.setProperty("channel", player.getClient().getChannel());
            if (!em.startInstance(expedition)) {
                cm.sendOk("另一支探险队已经主动挑战了" + expedBoss + "，让我们为这些勇敢的灵魂祈祷吧。");
                cm.dispose();
                return;
            }

            cm.dispose();

        } else if (status == 6) {
            if (selection > 0) {
                var banned = expedMembers.get(selection - 1);
                expedition.ban(banned);
                cm.sendOk("你已经从远征中禁止了 " + banned.getValue() + "。");    // getValue, thanks MedicOP (MicroWilly69) for finding this issue
                cm.dispose();
            } else {
                cm.sendSimple(list);
                status = 2;
            }
        }
    }
}