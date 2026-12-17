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
status = -1;
//Need more questions.
quest = ["在维多利亚岛的魔法密林，你不会见到下列哪位NPC？#b\r\n#L0#谢恩\r\n#L1#弗兰索瓦\r\n#L2#汉斯\r\n#L3#妖精艾雯\r\n#L4#罗埃尔", "在奥西利亚（天空之城），你不会遇到下列哪种怪物……？#b\r\n#L0#白狼\r\n#L1#鳄鱼\r\n#L2#雪人\r\n#L3#狼人\r\n#L4#闪亮精灵", "下列哪种怪物等级最高……？#b\r\n#L0#章鱼\r\n#L1#缎带猪\r\n#L2#绿蘑菇\r\n#L3#斧木桩\r\n#L4#泡泡鱼", "在冒险岛中，下列哪组药水与效果不匹配……？#b\r\n#L0#圣水 - 解除诅咒或封印状态。\r\n#L1#日出露水 - 恢复MP 3000\r\n#L2#汉堡 - 恢复HP 400\r\n#L3#沙拉 - 恢复MP 200\r\n#L4#蓝色药水 - 恢复MP 100", "下列哪位NPC与宠物毫无关系……？#b\r\n#L0#克洛伊\r\n#L1#妖精玛尔\r\n#L2#训练师弗洛德\r\n#L3#维希斯\r\n#L4#杜弗斯"];
ans = [4, 1, 3, 1, 3];
rand = parseInt(Math.random() * quest.length);

function start() {
    if (cm.getPlayer().gotPartyQuestItem("JBQ") && !cm.haveItem(4031058)) {
        if (cm.haveItem(4005004)) {
            if (!cm.canHold(4031058)) {
                cm.sendNext("接受此试炼前，请确保有一个空闲的ETC槽位。");
            } else {
                cm.sendNext("好的...我将在这里测试你的智慧。回答所有问题正确，你就会通过测试，但是，如果你有一次说谎，那么你就得重新开始，好吗，我们开始吧。");
                return;
            }
        } else {
            cm.sendNext("给我一个 #b#t4005004##k 以便继续问题。");
        }
    }
    cm.dispose();
}

function action(mode, type, selection) {
    status++;
    if (mode != 1) {
        cm.dispose();
        return;
    }
    if (status == 0) {
        cm.gainItem(4005004, -1);
    }
    if (status > 0) {
        if (selection != ans[rand]) {
            cm.sendNext("你已经失败了这个问题。");
            cm.dispose();
            return;
        }
    }
    while (quest[rand] === "" && status <= 4) {
        rand = parseInt(Math.random() * quest.length);
    }
    if (status <= 4) {
        cm.sendSimple("这是第" + (status + 1) + (status == 0 ? "st" : status == 1 ? "nd" : status == 2 ? "rd" : "th") + "个问题。" + quest[rand]);
        quest[rand] = "";
    } else {
        cm.sendOk("好的。你的所有答案都被证明是真实的。你的智慧得到了验证。拿着这条项链回去吧。");
        cm.gainItem(4031058, 1);
        cm.dispose();
    }
}