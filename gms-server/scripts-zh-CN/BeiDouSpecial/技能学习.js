/**
 * @description 技能学习与快捷键绑定中心 (全职业通用技能系统)
 *              支持全职业学习二段跳(F10)、瞬移术(F11)及四转极速领域(F12)
 *              学习并绑定后立即下发客户端按键封包，并同步强制保存至数据库
 */
var OldTitle = "#e【BeiDou】技能学习中心#n\r\n";
var status = -1;
var lastSkillInfo = null;
var resultType = "";
var forgetTargets = [];

var SKILL_FLASH_JUMP = 4111006;      // 飞侠二段跳
var KEY_FLASH_JUMP = 68;             // 键盘 F10 键

var SKILL_TELEPORT = 2101002;        // 法师瞬移术
var KEY_TELEPORT = 87;               // 键盘 F11 键

var SKILL_SPEED_INFUSION = 5121009;  // 海盗极速领域
var KEY_SPEED_INFUSION = 88;         // 键盘 F12 键

function hasCompletedFourthJob() {
    return true
    // var job = cm.getJob();
    // if (job == null) return false;
    // var jobId = job.getId();
    // return jobId !== 2212 && (job.getJobTier() >= 4 || (jobId >= 2213 && jobId <= 2218));
}

function canUseSkill(skillId) {
    return skillId !== SKILL_SPEED_INFUSION || hasCompletedFourthJob();
}

function universalSpeedInfusionAccessFailure() {
    return "完成四转后才能学习或重新绑定【极速领域】";
}

function start() {
    status = -1;
    lastSkillInfo = null;
    resultType = "";
    forgetTargets = [];
    action(1, 0, 0);
}

function action(mode, type, selection) {
    if (mode === 1) {
        status++;
    } else if (mode === -1) {
        status--;
    } else {
        cm.dispose();
        return;
    }

    if (status === 0) {
        showSkillList();
    } else if (status === 1) {
        handleSkillSelection(selection);
    } else if (status === 2) {
        handleResultSelection(selection);
    } else if (status === 3) {
        handleForgetSelection(selection);
    } else if (status === 4) {
        handleForgetResultSelection(selection);
    }
}

function showSkillList() {
    var player = cm.getPlayer();

    var hasDoubleJump = player.getSkillLevel(SKILL_FLASH_JUMP) > 0;
    var hasTeleport = player.getSkillLevel(SKILL_TELEPORT) > 0;
    var hasSpeedInfusion = player.getSkillLevel(SKILL_SPEED_INFUSION) > 0;
    var hasFourthJob = hasCompletedFourthJob();

    var text = OldTitle;
    text += "点击技能自动完成学习并绑定到指定按键：#n\r\n\r\n";
    text += "#b════════════════════════════════#k\r\n\r\n";

    if (hasDoubleJump) {
        text += "#L0##b#s" + SKILL_FLASH_JUMP + "# #q" + SKILL_FLASH_JUMP + "##k (已学会，重新绑定到 #eF10#n 键)#l\r\n\r\n";
    } else {
        text += "#L0##b#s" + SKILL_FLASH_JUMP + "# #q" + SKILL_FLASH_JUMP + "##k (学习并绑定到 #eF10#n 键)#l\r\n\r\n";
    }

    if (hasTeleport) {
        text += "#L1##b#s" + SKILL_TELEPORT + "# #q" + SKILL_TELEPORT + "##k (已学会，重新绑定到 #eF11#n 键)#l\r\n\r\n";
    } else {
        text += "#L1##b#s" + SKILL_TELEPORT + "# #q" + SKILL_TELEPORT + "##k (学习并绑定到 #eF11#n 键)#l\r\n\r\n";
    }

    if (hasFourthJob) {
        if (hasSpeedInfusion) {
            text += "#L2##b#s" + SKILL_SPEED_INFUSION + "# #q" + SKILL_SPEED_INFUSION + "##k (已学会，重新绑定到 #eF12#n 键)#l\r\n\r\n";
        } else {
            text += "#L2##b#s" + SKILL_SPEED_INFUSION + "# #q" + SKILL_SPEED_INFUSION + "##k (学习并绑定到 #eF12#n 键)#l\r\n\r\n";
        }
    } else {
        text += "#L2##r#s" + SKILL_SPEED_INFUSION + "# #q" + SKILL_SPEED_INFUSION + "##k（四转职业专属解锁，绑定 #eF12#n 键）#l\r\n\r\n";
    }

    text += "#L3#遗忘额外学习的技能（等级归零）#l\r\n\r\n";
    text += "#L4#取消退出#l";

    cm.sendSimple(text);
}

function handleSkillSelection(selection) {
    var skillId, keyCode, skillName, keyName;

    switch (selection) {
        case 0:  // 二段跳
            skillId = SKILL_FLASH_JUMP;
            keyCode = KEY_FLASH_JUMP;
            skillName = "#q" + SKILL_FLASH_JUMP + "#";
            keyName = "#eF10#n 键";
            break;
        case 1:  // 瞬移术
            skillId = SKILL_TELEPORT;
            keyCode = KEY_TELEPORT;
            skillName = "#q" + SKILL_TELEPORT + "#";
            keyName = "#eF11#n 键";
            break;
        case 2:  // 极速领域
            skillId = SKILL_SPEED_INFUSION;
            keyCode = KEY_SPEED_INFUSION;
            skillName = "#q" + SKILL_SPEED_INFUSION + "#";
            keyName = "#eF12#n 键";
            break;
        case 3:
            status = 2;
            showForgetList();
            return;
        case 4:
            cm.dispose();
            return;
        default:
            cm.dispose();
            return;
    }

    lastSkillInfo = {
        skillId: skillId,
        keyCode: keyCode,
        skillName: skillName,
        keyName: keyName
    };

    var result = processSkill(skillId, keyCode, skillName, keyName);
    resultType = result.success ? "success" : "fail";
    showResult(result);
}

function showResult(result) {
    var text = OldTitle;
    text += "#b════════════════════════════════#k\r\n";

    if (result.success) {
        text += "#e#g操作成功！#k#n\r\n";
        text += "#b════════════════════════════════#k\r\n\r\n";
        text += result.message;
        text += "\r\n\r\n#b════════════════════════════════#k\r\n\r\n";
        text += "#L0#继续学习其他技能#l\r\n";
        text += "#L1#完成并退出#l";
    } else {
        text += "#e#r操作失败！#k#n\r\n";
        text += "#b════════════════════════════════#k\r\n\r\n";
        text += result.message;
        text += "\r\n\r\n#b════════════════════════════════#k\r\n\r\n";
        text += "#L0#重试一次#l\r\n";
        text += "#L1#返回技能列表#l\r\n";
        text += "#L2#取消退出#l";
    }

    cm.sendSimple(text);
}

function handleResultSelection(selection) {
    if (resultType === "success") {
        if (selection === 0) {
            status = 0;
            showSkillList();
        } else {
            cm.dispose();
        }
    } else if (resultType === "fail") {
        if (selection === 0) {
            if (lastSkillInfo !== null) {
                var result = processSkill(
                    lastSkillInfo.skillId,
                    lastSkillInfo.keyCode,
                    lastSkillInfo.skillName,
                    lastSkillInfo.keyName
                );
                resultType = result.success ? "success" : "fail";
                showResult(result);
            } else {
                status = 0;
                showSkillList();
            }
        } else if (selection === 1) {
            status = 0;
            showSkillList();
        } else {
            cm.dispose();
        }
    }
}

function processSkill(skillId, keyCode, skillName, keyName) {
    var player = cm.getPlayer();
    var messages = [];
    var success = true;
    var alreadyLearned = false;

    if (!canUseSkill(skillId)) {
        return {success: false, message: "#r" + universalSpeedInfusionAccessFailure() + "。#k"};
    }

    var hasSkill = player.getSkillLevel(skillId) > 0;

    if (!hasSkill) {
        var learnResult = learnSkill(skillId, skillName);
        if (learnResult.success) {
            messages.push(learnResult.message);
        } else {
            messages.push("#r学习失败：" + learnResult.message + "#k");
            success = false;
        }
    } else {
        messages.push("#g已习得 " + skillName + "。#k");
        alreadyLearned = true;
    }

    if (success) {
        var bindResult = bindSkill(skillId, skillName, keyCode, keyName, alreadyLearned);
        if (bindResult.success) {
            messages.push(bindResult.message);
        } else {
            messages.push("#r按键绑定失败：" + bindResult.message + "#k");
            success = false;
        }
    }

    // 成功后强制同步存盘（写入 skills & keymap），保障绝对持久化
    if (success) {
        try {
            player.saveCharToDB(true);
            messages.push("#b[持久化状态]#k 技能与键位已同步保存至数据库。");
        } catch (e) {
            // 忽略非致命存盘通知异常
        }
    }

    return {
        success: success,
        message: messages.join("\r\n\r\n")
    };
}

function learnSkill(skillId, skillName) {
    var player = cm.getPlayer();

    if (!canUseSkill(skillId)) {
        return {success: false, message: universalSpeedInfusionAccessFailure()};
    }

    if (player.getSkillLevel(skillId) > 0) {
        return {success: true, message: "#g已学会 " + skillName + "。#k"};
    }

    try {
        var SkillFactory = Java.type('org.gms.client.SkillFactory');
        var skill = SkillFactory.getSkill(skillId);

        if (skill == null) {
            return {success: false, message: "技能定义不存在 (ID: " + skillId + ")"};
        }

        var maxLevel = 20;
        try {
            maxLevel = skill.getMaxLevel();
            if (maxLevel <= 0) {
                maxLevel = 20;
            }
        } catch (e) {
            maxLevel = 20;
        }

        player.changeSkillLevel(skill, maxLevel, maxLevel, -1);

        return {
            success: true,
            message: "#g成功学会 " + skillName + "#k\r\n" +
                "技能等级：" + maxLevel + "/" + maxLevel
        };

    } catch (e) {
        return {success: false, message: "学习异常：" + e.toString()};
    }
}

function bindSkill(skillId, skillName, keyCode, keyName, alreadyLearned) {
    var player = cm.getPlayer();

    if (!canUseSkill(skillId)) {
        return {success: false, message: universalSpeedInfusionAccessFailure()};
    }

    if (player.getSkillLevel(skillId) <= 0) {
        return {success: false, message: "尚未学习此技能"};
    }

    try {
        var KeyBinding = Java.type('org.gms.client.keybind.KeyBinding');
        var javaKeyBinding = new KeyBinding(1, skillId);

        player.changeKeybinding(keyCode, javaKeyBinding);
        // 关键：立即下发客户端 keymap 封包，客户端界面当场显示并生效
        player.sendKeymap();

        var message = "";
        if (alreadyLearned) {
            message = "#g已重新将 " + skillName + " 绑定到 " + keyName + "#k";
        } else {
            message = "#g已将 " + skillName + " 成功绑定到 " + keyName + "#k";
        }

        message += "\r\n按键：" + keyName;
        message += "\r\n#e[即时生效]#n 快捷键已刷新至当前客户端，可直接按键使用！";

        return {success: true, message: message};

    } catch (e) {
        return {success: false, message: "绑定异常：" + e.toString()};
    }
}

function showForgetList() {
    var player = cm.getPlayer();
    forgetTargets = [];

    var candidates = [SKILL_FLASH_JUMP, SKILL_TELEPORT, SKILL_SPEED_INFUSION];

    var text = OldTitle;
    text += "选择要遗忘的技能，遗忘后该技能等级将归零：#n\r\n\r\n";
    text += "#b════════════════════════════════#k\r\n\r\n";

    for (var i = 0; i < candidates.length; i++) {
        var level = player.getSkillLevel(candidates[i]);
        if (level > 0) {
            text += "#L" + forgetTargets.length + "#b#s" + candidates[i] + "# #q" + candidates[i] +
                "##k（当前等级 " + level + "，遗忘后归零）#l\r\n\r\n";
            forgetTargets.push(candidates[i]);
        }
    }

    if (forgetTargets.length === 0) {
        text += "#r当前没有已学习的额外技能可供遗忘。#k\r\n\r\n";
        text += "#L0#返回技能列表#l";
    } else {
        text += "#L" + forgetTargets.length + "#遗忘全部额外技能（等级全部归零）#l\r\n\r\n";
        text += "#L" + (forgetTargets.length + 1) + "#返回技能列表#l";
    }

    cm.sendSimple(text);
}

function handleForgetSelection(selection) {
    var learnedCount = forgetTargets.length;

    if (learnedCount === 0) {
        if (selection === 0) {
            status = 0;
            showSkillList();
        } else {
            cm.dispose();
        }
        return;
    }

    var allIndex = learnedCount;
    var backIndex = learnedCount + 1;

    if (selection === backIndex) {
        status = 0;
        showSkillList();
        return;
    }

    var targets = [];
    if (selection === allIndex) {
        for (var i = 0; i < learnedCount; i++) {
            targets.push(forgetTargets[i]);
        }
    } else if (selection >= 0 && selection < learnedCount) {
        targets.push(forgetTargets[selection]);
    } else {
        cm.dispose();
        return;
    }

    var result = forgetSkills(targets);
    status = 3;
    showForgetResult(result);
}

function showForgetResult(result) {
    var text = OldTitle;
    text += "#b════════════════════════════════#k\r\n";

    if (result.success) {
        text += "#e#g遗忘成功！#k#n\r\n";
    } else {
        text += "#e#r遗忘失败！#k#n\r\n";
    }

    text += "#b════════════════════════════════#k\r\n\r\n";
    text += result.message;
    text += "\r\n\r\n#b════════════════════════════════#k\r\n\r\n";
    text += "#L0#返回技能列表#l\r\n";
    text += "#L1#完成并退出#l";

    cm.sendSimple(text);
}

function handleForgetResultSelection(selection) {
    if (selection === 0) {
        status = 0;
        showSkillList();
    } else {
        cm.dispose();
    }
}

function forgetSkills(skillIds) {
    var player = cm.getPlayer();
    var messages = [];
    var success = true;

    try {
        var SkillFactory = Java.type('org.gms.client.SkillFactory');

        for (var i = 0; i < skillIds.length; i++) {
            var skillId = skillIds[i];
            var skill = SkillFactory.getSkill(skillId);

            if (skill == null) {
                messages.push("#r技能定义不存在 (ID: " + skillId + ")#k");
                success = false;
                continue;
            }

            if (player.getSkillLevel(skillId) <= 0) {
                messages.push("技能 #q" + skillId + "# 尚未学习，无需遗忘。");
                continue;
            }

            player.changeSkillLevel(skill, -1, -1, -1);
            messages.push("#g已遗忘技能 #q" + skillId + "#，等级已归零。#k");
        }
    } catch (e) {
        return {success: false, message: "遗忘异常：" + e.toString()};
    }

    if (success) {
        try {
            player.saveCharToDB(true);
            messages.push("#b[持久化状态]#k 技能状态已同步保存至数据库。");
        } catch (e) {
            // 忽略非致命存盘通知异常
        }
    }

    return {
        success: success,
        message: messages.join("\r\n\r\n")
    };
}