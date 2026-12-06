/*
	This file is part of the OdinMS Maple Story Server
    Copyright (C) 2008 Patrick Huy <patrick.huy@frz.cc>
		       Matthias Butz <matze@odinms.de>
		       Jan Christian Meyer <vimes@odinms.de>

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
/* Rebirth NPC
    @author Ronan
    @author wejrox
*/
let status;
let jobId = 0;
const EVENT_TROPHY = 4000038;
let COST_EVENT_TROPHY = 100;
let choice = 0;
let menu = 0;
let rebornAPPerCount = 200;

const ITEM_COST_MAP = new Map([
    [2388043, 1],
    [2388024, 1],
    [2388023, 1],
    [2388022, 1],
]);

function start() {
    status = -1;
    const GameConfig = Java.type('org.gms.config.GameConfig');
    if (!GameConfig.getServerBoolean("use_rebirth_system")) {
        cm.sendOk("重生在这个服务器上是不允许的，你是怎么到这里来的？");
        cm.dispose();
        return;
    }
    action(1, 0, 0);
}

function action(mode, type, selection) {
    if (mode === 1) {
        status++;
    } else {
        cm.dispose();
        return;
    }
    if (status === 0) {
        let text = "你的冒险之路出现瓶颈了吗？我可以帮你重生以突破力量的上限。\r\n";
        text += "你目前已经历过 #r" + cm.getChar().getReborns() + " #k次重生。\r\n\r\n";
        text += "重生说明：\r\n";
        text += "1.角色达到200级可以进行重生\r\n";
        text += "2.重生后成为等级1新手，属性点和血蓝初始化，职业技能等级清零\r\n";
        text += `3.每次重生可在重生NPC领取 （重生次数*${rebornAPPerCount}）点属性点\r\n`;
        text += "4.已学习过的技能和技能书不需要重复学习\r\n";
        cm.sendNext(text);
    } else if (status === 1) {
        let text = "你想让我帮你做什么呢？\r\n\r\n#L0##b我要转生#l\r\n#L1##b重生者特权#k#l";
        text += "\r\n#L2##b现在什么都不想做...#k#l";
        cm.sendSimple(text);
    } else if (status === 2) {
        if (selection === 0) {
            menu = 1;
            cm.sendSimple("请选择重生方式：\r\n\r\n#L0##b我想使用神秘力量进行重生#l\r\n#L1##b我想通过奋斗进行重生#k#l");
        } else if (selection === 1) {
            menu = 2;
            let text = "重生者特权：\r\n\r\n";
            text += "#L0##b找回遗失的的属性点#k#l";
            text += "\r\n#L1##b技能学习#k#l";
            text += "\r\n#L2##b一键转职#k#l";
            // text += "\r\n#L3##b领取转生戒指#k#l";
            text += "\r\n#L4##b领取#z2280002##i2280002##k#l";
            cm.sendSimple(text);
        } else if (selection === 2) {
            cm.sendOk("后会有期!");
            cm.dispose();
        }
    } else if (status === 3) {
        if (menu === 1) {
            if (selection === 0) {
                choice = 0;
                let itemQuantity = cm.getItemQuantity(EVENT_TROPHY);
                if (itemQuantity < COST_EVENT_TROPHY) {
                    cm.sendOk("你的 #r#z" + EVENT_TROPHY + "##k 不够" + COST_EVENT_TROPHY + "个，无法重生。");
                    cm.dispose();
                } else if (cm.getChar().getLevel() === cm.getChar().getMaxClassLevel()) {
                    cm.sendSimple("我明白了... 你想选择哪条路？\r\n\r\n#L0##b冒险家（新手）#l\r\n");
                } else {
                    cm.sendOk("看起来你的冒险之旅还没有结束……当你达到等级 " + cm.getChar().getMaxClassLevel() +"时再回来吧。");
                    cm.dispose();
                }
            } else if (selection === 1) {
                choice = 1;
                if (cm.getChar().getLevel() === cm.getChar().getMaxClassLevel()) {
                    let text = "我明白了... 想要重生需要：\r\n\r\n";
                    text = buildExchangeInfoMessage(text);
                    text += "你想选择哪条路？\r\n\r\n#L0##b冒险家（新手）#l\r\n";
                    cm.sendSimple(text);
                } else {
                    cm.sendOk("看起来你的冒险之旅还没有结束……当你达到等级 " + cm.getChar().getMaxClassLevel() +"时再回来吧。");
                    cm.dispose();
                }
            }
        } else if (menu === 2) {
            if (selection === 0) {
                let rebornAPCount = Number(cm.getAccountExtendValue("重生属性点"));
                if (rebornAPCount > 0) {
                    cm.getChar().rewardRebirthAp();
                    cm.saveOrUpdateAccountExtendValue("重生属性点", "0");
                    cm.sendOk(`你已恢复 #b${rebornAPCount}#k 属性点!`)
                } else {
                    cm.sendOk(`你本次重生已领取过属性点!`)
                }
                cm.dispose();
            } else if (selection === 1) {
                if (cm.getChar().getReborns() <= 0) {
                    cm.sendOk("只有经历过重生的冒险者才能使用技能学习。");
                    cm.dispose();
                } else if (!isFourthJob(cm.getJob().getId())) {
                    cm.sendOk("只有完成职业四转的冒险者才能使用技能学习。");
                    cm.dispose();
                } else {
                    cm.dispose();
                    cm.openNpc(cm.getNpc(), "技能学习");
                }
            } else if (selection === 2) {
                if (cm.getChar().getReborns() > 0) {
                    cm.dispose();
                    cm.openNpc(cm.getNpc(), "一键转职");
                } else {
                    cm.sendOk('只有经历过重生的冒险者才能使用一键转职。');
                    cm.dispose();
                }
            } else if (selection === 3) {
                let reborns = cm.getChar().getReborns();
                if (reborns <= 0) {
                    cm.sendOk("只有经历过重生的冒险者才能领取转生戒指。");
                    cm.dispose();
                } else {
                    let ringId = reborns >= 5 ? 1112439 : 1112434 + reborns;
                    if (cm.haveItem(ringId) || cm.getPlayer().haveItemEquipped(ringId)) {
                        cm.sendOk("你已经领取过 #b#t" + ringId + "##k 了。");
                    } else if (!cm.canHold(ringId)) {
                        cm.sendOk("你的背包空间不足，无法领取 #b#t" + ringId + "##k。");
                    } else {
                        cm.gainItem(ringId, 1);
                        cm.sendOk("你已领取 #b#t" + ringId + "##k！");
                    }
                    cm.dispose();
                }
            } else if (selection === 4) {
                if (!isFourthJob(cm.getJob().getId())) {
                    cm.sendOk("只有完成职业四转的冒险者才能领取 #b#t2280002##k。");
                    cm.dispose();
                } else if (!cm.canHold(2280002)) {
                    cm.sendOk("你的背包空间不足，无法领取 #b#t2280002##k。");
                    cm.dispose();
                } else {
                    cm.gainItem(2280002, 1);
                    cm.sendOk("你已领取 #b#t2280002##k！");
                    cm.dispose();
                }
            }
        }
    } else if (status === 4) {
        // 0 => beginner, 1000 => noblesse, 2000 => legend
        // makes this very easy :-)
        jobId = selection * 1000;

        let job = "";
        if (selection === 0) job = "冒险家（新手）";
        else if (selection === 1) job = "皇家骑士团（初心者）";
        else if (selection === 2) job = "战神（战童）";
        cm.sendYesNo("你确定要重生成为一个 #r" + job + "#k 吗？");
    }
    else if (status === 5) {
        if (choice == 0) {
            cm.gainItem(EVENT_TROPHY, -COST_EVENT_TROPHY);
        } else {
            let checkResult = true;
            let text = "";
            ITEM_COST_MAP.forEach((cost, itemId) => {
                if (cost !== 0) {
                    let textTemp = checkItems(itemId, cost);
                    if (textTemp) {
                        checkResult = false;
                        text += textTemp;
                    }
                }
            });
            if (!checkResult) {
                cm.sendOkLevel("Dispose", text);
                return;
            }
            ITEM_COST_MAP.forEach((cost, itemId) => {
                if (cost > 0) {
                    cm.gainItem(itemId, -cost);
                }
            });
        }
        cm.getChar().executeRebornAsId(jobId);
        let rebornAPCount = cm.getChar().getReborns() * rebornAPPerCount;
        cm.saveOrUpdateAccountExtendValue("重生属性点", rebornAPCount.toString());
        cm.sendOk("你现在已经重生了。当前已经历 #r" + cm.getChar().getReborns() + "#k 次重生。当你想要再次重生时，来找我吧。");
        cm.dispose();
    }
}

function buildExchangeInfoMessage(text) {
    ITEM_COST_MAP.forEach((cost, itemId) => {
        text += buildItemNeedText(itemId, cost);
    });
    text += "\r\n你当前拥有:\r\n";
    ITEM_COST_MAP.forEach((cost, itemId) => {
        text += buildItemHaveText(itemId, cost);
    });
    return text;
}

function buildItemNeedText(itemId, cost) {
    let text = "";
    if (cost !== 0) {
        text += "#r" + cost + "#k个#r#t" + itemId + "##k#r#i" + itemId + "##k\r\n";
    }
    return text;
}

function buildItemHaveText(itemId, cost) {
    let text = "";
    if (cost !== 0) {
        text += "#b" + cm.getItemQuantity(itemId) + "#k个#b#t" + itemId + "##k#b#i" + itemId + "##k\r\n";
    }
    return text;
}

function checkItems(itemId, cost) {
    let itemQuantity = cm.getItemQuantity(itemId);
    let text = "";
    if (itemQuantity < cost) {
        text = "#b#t" + itemId + "##k#i" + itemId + "#不足#r" + cost + "#k个\r\n";
        return text;
    }
    return null;
}

function isFourthJob(jobId) {
    return jobId % 10 === 2;
}

function levelDispose() {
    cm.dispose();
}