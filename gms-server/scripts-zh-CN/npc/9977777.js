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
/* Ronan
	Hidden Street - Developers' Headquarters (777777777)
	HeavenMS developer info.
 */

var status;

var ambientSong = "Bgm04/Shinin'Harbor";

var feature_tree = [];
var feature_cursor;

var tabs = ["PQs", "Skills", "Quests", "玩家社交网络", "现金与道具", "怪物、地图与反应物", "组队任务潜能", "玩家潜能", "服务器潜能", "Commands", "自定义 NPC", "本地服务器修改", "Project"];

function addFeature(feature) {
    feature_cursor.push(feature);
}

function writeFeatureTab_PQs() {
    addFeature("HPQ/KPQ/LPQ/LMPQ/OPQ/APQ/EllinPQ/PiratePQ.");
    addFeature("RnJPQ/HorntailPQ/TreasurePQ/ElnathPQ/HolidayPQ.");
    addFeature("绯红要塞组队任务改为远征队副本。");
    addFeature("Scarga/Horntail/Showa/Balrog/Zakum/Pinkbean.");
    addFeature("Expeditions with entry-limit system available.");
    addFeature("公会组队任务及多大厅排队系统可用。");
    addFeature("全新组队任务：BOSS 突袭、咖啡馆。");
    addFeature("武陵道场。");
    addFeature("怪物嘉年华 1 与 2——感谢 Dragohe4rt 和 Jayd！");
    addFeature("阿里安特组队任务——感谢 Dragohe4rt 和 Jayd！");
    addFeature("拉塔尼卡船长，可与队伍一起挑战该 BOSS。");
    addFeature("补全了缺失的必需事件脚本方法。");
    addFeature("确保活动大厅名称副本的唯一性。");
}

function writeFeatureTab_Skills() {
    addFeature("审查了许多技能，例如窃取与时空门。");
    addFeature("治疗类似 GMS：修正 HP 获取与治疗技能数据包。");
    addFeature("改进的战舰：血量可见且跨地图持续。");
    addFeature("开发了制作者技能功能——数据包感谢 Arnah。");
    addFeature("椅子精通——地图椅子可提升 HP/MP 恢复。");
    addFeature("武陵道场技能可用。");
    addFeature("BOSS 身上的魔法磁铁不再导致崩溃。");
    addFeature("修复了魔法磁铁导致的崩溃——感谢 shavit！");
    addFeature("技能消耗 HP/MP 会触发宠物自动喝药。");
    addFeature("属性武器附魔效果对其他玩家可见。");
}

function writeFeatureTab_Quests() {
    addFeature("玩偶屋任务可用。");
    addFeature("任务所需道具能正确显示。");
    addFeature("任务现在能正确奖励道具。");
    addFeature("与 NPC 对话可重新获得初始任务道具。");
    addFeature("奖励选择功能正常。");
    addFeature("大量任务已修复。");
    addFeature("阿兰任务线已重新审核。");
    addFeature("审查了若干四转技能任务线。");
    addFeature("奖励系统现在会考虑道具叠加。");
    addFeature("三转答题，全部 40 题题库可用。");
    addFeature("道具强化功能可用。");
    addFeature("修复了与 NPC 对话时玩家移动的问题。");
    addFeature("审查了任务进度数据作为前置条件的使用。");
}

function writeFeatureTab_PlayerSocialNetwork() {
    addFeature("队伍搜索功能完整可用。");
    addFeature("公会与联盟系统功能完整。");
    addFeature("公会签约系统在公会总部进行。");
    addFeature("仅限初心者的队伍。");
    addFeature("队员血条会计算装备带来的 HP 加成。");
    addFeature("全面审查了个人商店与雇佣商人。");
    addFeature("雇佣商人的交易会即时通知店主。");
    addFeature("玩家交易时正确检查金币空间。");
    addFeature("游戏小房间，密码系统可用。");
    addFeature("非本人道具的正确拾取冷却。");
    addFeature("改进的排名系统，支持每日变动。");
    addFeature("保护并改进了脸部表情系统。");
    addFeature("自动支持玩家 NPC 与名人堂。");
    addFeature("订婚与结婚系统，带戒指特效。");
    addFeature("婚礼心愿单——感谢 Dragohe4rt！");
    addFeature("装备对所有人显示其等级与经验信息。");
    addFeature("进一步改进了现有的迷你游戏机制。");
    addFeature("使用握手同步完成交易。");
    addFeature("交易完成后显示类似 GMS 的交易结果。");
}

function writeFeatureTab_CashItems() {
    addFeature("经验/掉落/外观优惠券。");
    addFeature("经验/掉落优惠券在生效期间作为增益效果。");
    addFeature("大量现金道具可用。");
    addFeature("可使用的现金道具会正确扣除所拾取的格子。");
    addFeature("兑换码功能可用，支持多物品。");
    addFeature("合并了宠物、戒指与现金道具的唯一 ID。");
    addFeature("MapleTV 机制已稳定并按世界分离。");
    addFeature("类似 GMS 的五子棋/配对卡掉落概率。");
    addFeature("新城镇卷轴：抗驱散。可抵抗 BOSS 的驱散。");
    addFeature("物品栏系统会检查空位与叠加空间。");
    addFeature("仓库的“整理道具”功能可用。");
    addFeature("道具近距离评估模式。");
    addFeature("审查了因果剪刀与不可交易道具。");
    addFeature("检查了现金道具栏中的宠物位置问题。");
    addFeature("审查了时尚相关内容，已接近 GMS 样式。");
    addFeature("整形医生/发型师不再卡住角色。");
    addFeature("重做了扭蛋掉落，与官网列表一致。");
    addFeature("鞋钉卷轴。");
    addFeature("防寒卷轴。");
    addFeature("维加的咒语。");
    addFeature("弥涅瓦之鹰。");
    addFeature("宠物忽略道具。");
    addFeature("新年卡片。");
    addFeature("Kite.");
    addFeature("现金商城惊喜。");
    addFeature("枫叶人生。");
    addFeature("经验值提升。");
}

function writeFeatureTab_MonstersMapsReactors() {
    addFeature("所有怪物图鉴卡片现在均可掉落。");
    addFeature("为许多缺失的怪物添加了金币掉落数据。");
    addFeature("怪物图鉴显示更新后的掉落信息。");
    addFeature("所有技能书/精通书现在均可获得。");
    addFeature("增强的仇恨系统，具备实时 DPS 检测。");
    addFeature("傀儡在新仇恨下会将目标怪物留在附近。");
    addFeature("怪物现在可以掉落多件相同装备。");
    addFeature("怪物只掉落玩家/队伍可拾取的道具。");
    addFeature("怪物不再频繁从立足点掉落。");
    addFeature("正确应用非技能怪物攻击的 MP 消耗。");
    addFeature("限制小怪刷新数量。");
    addFeature("实现了怪物触碰与技能移动造成的驱散。");
    addFeature("重新设计暗黑龙王机制：组队集结与伤害承受。");
    addFeature("实现了僵尸化疾病状态。");
    addFeature("伤害反射怪物技能图标不再延迟显示。");
    addFeature("为数十个 BOSS 添加了血量条。");
    addFeature("游戏将优先显示所针对 BOSS 的血量条。");
    addFeature("BOSS 血量条与服务器公告开关——GabrielSin 的想法。");
    addFeature("地图持续伤害与中和剂功能可用。");
    addFeature("道具会始终留在可行走区域内。");
    addFeature("船只、电梯等旅行机制可用。");
    addFeature("绯红巴洛古的船只接近视觉效果可用。");
    addFeature("拥有永久道具的地图不再使道具过期。");
    addFeature("组队任务、出租车与活动会将玩家传送到随机出生点。");
    addFeature("补上了脚本传送门缺失的音效。");
    addFeature("组队任务宝箱打开时会喷洒道具，类似 GMS。");
    addFeature("反应物能从地图上智能拾取道具。");
    addFeature("更新了脚本传送门，现在有正确的传送门音效。");
    addFeature("审查了马斯特里亚、世界旅行、尼哈沙漠与新叶城。");
    addFeature("为蘑菇城、世界旅行与艾琳地区添加了世界地图。");
    addFeature("在世界地图中添加了世界旅行与马斯特里亚大陆。");
    addFeature("检查了世界地图提示与链接的若干问题。");
    addFeature("按大陆分离的全局掉落。");
    addFeature("巨大蛋糕 BOSS 掉落特殊背包与枫叶道具。");
}

function writeFeatureTab_PQpotentials() {
    addFeature("先进且安全的组队任务报名系统。");
    addFeature("大厅系统：同一频道可开启多个组队任务副本。");
    addFeature("Exped system: Many parties can join a same instance.");
    addFeature("公会排队：公会组队任务的报名。");
    addFeature("EIM 池系统：优化副本载入。");
    addFeature("召回系统：玩家掉线后可重新加入组队任务。");
}

function writeFeatureTab_Playerpotentials() {
    addFeature("冒险家坐骑任务可用。");
    addFeature("所有装备均可升级。");
    addFeature("玩家等级倍率。");
    addFeature("可通过任务与活动副本获得人气度。");
    addFeature("宠物进化功能可用（非 GMS 样式）。");
    addFeature("审查了按键设置系统。");
    addFeature("每个世界/全服的角色栏位。");
    addFeature("可按职业分离的现金商城物品栏。");
    addFeature("玩家可自行管理“同类型”邀请。");
    addFeature("玩家增益支持条件性生效效果。");
    addFeature("石头剪刀布迷你游戏——感谢 Arnah！");
}

function writeFeatureTab_Serverpotentials() {
    addFeature("Multi-worlds.");
    addFeature("每个世界可在服务器启动时设定各自的倍率。");
    addFeature("动态世界/频道部署。");
    addFeature("物品栏自动归集与自动整理功能。");
    addFeature("增强的自动喝药系统：智能宠物药水处理。");
    addFeature("增强的增益系统：只保留最强增益效果。");
    addFeature("增强的 AP 自动分配：侧重装备需求。");
    addFeature("增强的物品栏检测：智能获取空位。");
    addFeature("增强的宠物拾取处理：不再暴力遍历物品栏。");
    addFeature("配对系统：由所有人的决定触发动作。");
    addFeature("玩家可指定鹰眼与现金商城的畅销商品。");
    addFeature("调整了宠物/骑宠饱食度，使其成长更均衡。");
    addFeature("统一的经验与金币获取系统。");
    addFeature("Fredrick Store Bank warn/delete unclaimed items.");
    addFeature("NPC 制作师不再随意收购道具。");
    addFeature("杜伊：包裹接收弹窗及多种投递机制。");
    addFeature("宠物拾取优先给玩家攻击的怪物。");
    addFeature("频道容量条及世界容量检测。");
    addFeature("疾病状态对其他玩家可见，切换地图后依然保留。");
    addFeature("疾病状态持久化，玩家登录后仍保留状态。");
    addFeature("中毒伤害数值对其他玩家可见。");
    addFeature("怪物图鉴播报会根据需求显示信息。");
    addFeature("自定义监狱系统。");
    addFeature("自定义钓鱼系统，具有“季节性”捕获时间。");
    addFeature("实际的钓鱼处理，附带鱼网——感谢 Dragohe4rt！");
    addFeature("自定义地图租赁系统。");
    addFeature("Delete Character.");
    addFeature("流畅的查看全部角色，现在会显示账号下所有角色。");
    addFeature("集中式服务器时间，提升处理性能。");
    addFeature("集中式时间戳，移除无用的接收时间戳。");
    addFeature("自动存档（定期将玩家数据保存到数据库）。");
    addFeature("提供固定的与随机的 HP/MP 成长率。");
    addFeature("玩家最大 HP/MP 计算包含装备加成。");
    addFeature("修复了“运行一段时间后 NPC 消失”的问题。");
    addFeature("10 级及以下的初心者可以分配 AP。");
    addFeature("SP 上限可超过阶段等级，转职后恢复。");
    addFeature("已验证用户可跳过 PIN/PIC 系统。");
    addFeature("自动账号注册——感谢 shavit！");
    addFeature("任意 NPC 可脚本化——感谢 GabrielSin！");
}

function writeFeatureTab_Commands() {
    addFeature("召唤扎昆/暗黑龙王/粉红宝贝。");
    addFeature("永久存在的 NPC 与怪物。");
    addFeature("新增了若干命令。");
    addFeature("排名命令可按世界或全服高亮显示玩家。");
    addFeature("服务器命令按 GM 等级分层。");
    addFeature("重构了命令文件结构——感谢 Arthur L！");
    addFeature("优化“搜索”性能并新增地图搜索。");
}

function writeFeatureTab_CustomNPCs() {
    addFeature("斯皮格曼：自动宝石提炼。");
    addFeature("艾希亚：卷轴与稀有物品商店 NPC。");
    addFeature("阿卜杜拉：可查询所需技能书/精通书的掉落来源。");
    addFeature("E 特工：饰品制作师。");
    addFeature("达莱尔：自动装备融合。");
    addFeature("捐赠箱：自动收购道具。");
    addFeature("可可与红心王牌：混沌卷轴制作师。");
    addFeature("巴里（MapleTV）：补全图鉴并兑换卷轴。");
}

function writeFeatureTab_Localhostedits() {
    addFeature("修复了 NPC 对话中显示“n”的问题。");
    addFeature("移除了魔法攻击、武器防御、命中与回避的上限。");
    addFeature("移除了 MTS 限制。");
    addFeature("移除了 10 级以下初心者的组队限制。");
    addFeature("大幅提高了移动速度上限。");
    addFeature("移除了初心者的 AP 使用限制。");
    addFeature("移除了制作者对非武器使用攻击宝石的限制。");
    addFeature("移除了 AP 溢出弹窗——感谢 kevintjuh93！");
    addFeature("移除了“GM 无法攻击”的限制——感谢 kevintjuh93！");
    addFeature("移除了“等级提升！”提示——感谢 PrinceReborn！");
}

function writeFeatureTab_Project() {
    addFeature("整理了项目代码。");
    addFeature("大幅更新的掉落数据。");
    addFeature("高度可配置且优化的服务器。");
    addFeature("修复/补充了许多缺失的数据包操作码。");
    addFeature("发现了源码中的许多操作码。");
    addFeature("审查了许多需要关注的 Java 实现。");
    addFeature("审查了 SQL 数据，删除了重复条目。");
    addFeature("优化登录阶段，使用缓存代替数据库查询。");
    addFeature("修复了登录管理系统中的许多缺陷。");
    addFeature("开发了健壮的防作弊登录协调器。");
    addFeature("修正了登录账号的唯一性处理。");
    addFeature("使用 HikariCP 优化数据库连接调用。");
    addFeature("使用 Java 线程池优化可运行任务调用。");
    addFeature("开发了许多用于内容统计的工具。");
    addFeature("清理了游戏文件中残留的道具名称。");
    addFeature("重构了道具脚本，正确使用 NPC 对话。");
    addFeature("ThreadTracker：用于死锁检测的运行时工具。");
    addFeature("频道、世界及全服计时器管理。");
    addFeature("开发了抢先式任务调度服务。");
    addFeature("全面审查了玩家属性的封装。");
    addFeature("深入重构了定时任务管理，创建的线程大幅减少，缓解了定时器管理器的任务过载。");
}

function writeAllFeatures() {
    var re = /[ ,&\/]+/g;

    for (var i = 0; i < tabs.length; i++) {
        feature_cursor = [];

        var tabName = (tabs[i]).replace(re, "");
        this["writeFeatureTab_" + tabName]();

        feature_tree.push(feature_cursor);
    }
}

function start() {
    status = -1;
    writeAllFeatures();
    action(1, 0, 0);
}

function action(mode, type, selection) {
    const PacketCreator = Java.type('org.gms.util.PacketCreator');
    if (mode == -1) {
        cm.getPlayer().sendPacket(PacketCreator.musicChange(ambientSong));
        cm.dispose();
    } else {
        if (mode == 0 && type > 0) {
            cm.getPlayer().sendPacket(PacketCreator.musicChange(ambientSong));
            cm.dispose();
            return;
        }
        if (mode == 1) {
            status++;
        } else {
            status--;
        }

        if (status == 0) {
            var sendStr = "HeavenMS 的开发历时四年，在 Solaxia 停下脚步的地方继续前行。我很高兴地说，开发过程中一直有数十位贡献者和支持者鼎力相助（真心感谢你们信任的誓言，各位！）。\r\n\r\n谈到成果：许多优秀的功能应运而生，开发目标是重现昔日的 GMS 体验。如今，这些长久缺失的功能都以本服务器的形式呈现在你面前。冒险岛万岁！！\r\n\r\n以下是 #bHeavenMS#k 的功能：\r\n\r\n";
            for (var i = 0; i < tabs.length; i++) {
                sendStr += "#L" + i + "##b" + tabs[i] + "#k#l\r\n";
            }

            cm.sendSimple(sendStr);
        } else if (status == 1) {
            var tabName;

            for (var i = 0; i < tabs.length; i++) {
                if (selection == i) {
                    tabName = feature_tree[i];
                    break;
                }
            }

            var sendStr = "#b" + tabs[selection] + "#k:\r\n\r\n";
            for (var i = 0; i < tabName.length; i++) {
                sendStr += "  #L" + i + "# " + tabName[i];
                sendStr += "#l\r\n";
            }

            cm.sendPrev(sendStr);
        } else {
            cm.getPlayer().sendPacket(PacketCreator.musicChange(ambientSong));
            cm.dispose();
        }
    }
}

function generateSelectionMenu(array) {
    var menu = "";
    for (var i = 0; i < array.length; i++) {
        menu += "#L" + i + "#" + array[i] + "#l\r\n";
    }
    return menu;
}