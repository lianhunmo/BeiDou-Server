/*
 * Time Temple - Kirston
 * 诸神的黄昏
 */

function start() {
    cm.sendAcceptDecline("要是我有善良之镜，就能重新召唤黑魔法师了！\r\n等等！不对劲！为什么黑魔法师没有被召唤？等等，这股力量是什么？我感觉到某种……与黑魔法师完全不同的东西，啊啊啊啊啊！！！！！\r\n\r\n #b（把手放在克里斯顿的肩上。）");
}

function action(mode, type, selection) {
    if (mode == 1) {
        cm.removeNpc(270050100, 2141000);
        cm.forceStartReactor(270050100, 2709000);
    }
    cm.dispose();

// If accepted, = summon PB + Kriston Disappear + 1 hour timer
// If deny = NoTHING HAPPEN
}