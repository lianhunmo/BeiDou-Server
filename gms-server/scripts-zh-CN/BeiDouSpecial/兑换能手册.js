const BOOK_COST = 10;

const EXCHANGE_LIST = [
    [2290011, 2290153],
    [2290013, 2290156],
    [2290031, 2290158],
    [2290033, 2290157],
    [2290051, 2290159],
    [2290061, 2290161],
    [2290085, 2290165],
    [2290091, 2290160],
    [2290103, 2290164],
    [2290120, 2290163]
];

let selectedIndex = -1;

function start() {
    levelStart();
}

function levelStart() {
    let text = "#e#b【能手册兑换】#k#n\r\n\r\n";
    text += `使用 #r${BOOK_COST}#k 本 30 级能手册，可以兑换对应技能的 31 级能手册。\r\n`;
    text += "请选择要兑换的技能：\r\n\r\n";
    for (let i = 0; i < EXCHANGE_LIST.length; i++) {
        const book30 = EXCHANGE_LIST[i][0];
        const book31 = EXCHANGE_LIST[i][1];
        const qty = cm.getItemQuantity(book30);
        text += `#L${i}##i${book31}:# #b#z${book31}##k  （#i${book30}:# × #r${BOOK_COST}#k，拥有 #r${qty}#k 本）\r\n`;
    }
    cm.sendNextSelectLevel("ExchangeSelect", text);
}

function levelExchangeSelect(selection) {
    if (selection < 0 || selection >= EXCHANGE_LIST.length) {
        cm.dispose();
        return;
    }
    selectedIndex = selection;
    const book30 = EXCHANGE_LIST[selection][0];
    const book31 = EXCHANGE_LIST[selection][1];
    const qty = cm.getItemQuantity(book30);
    if (qty < BOOK_COST) {
        let text = `你身上的 #b#z${book30}##k 只有 #r${qty}#k 本，兑换 #b#z${book31}##k 需要 #r${BOOK_COST}#k 本，暂时无法兑换。`;
        cm.sendOkLevel("Start", text);
        return;
    }
    let text = `确定要使用 #r${BOOK_COST}#k 本 #b#z${book30}##k 兑换 #b#z${book31}##k 吗？\r\n\r\n`;
    text += `#d兑换后 #r${BOOK_COST}#k 本 30 级能手册将被扣除，31 级能手册会放入消耗栏。#k\r\n`;
    cm.sendYesNoLevel("Start", "ExchangeConfirm", text);
}

function levelExchangeConfirm() {
    const book30 = EXCHANGE_LIST[selectedIndex][0];
    const book31 = EXCHANGE_LIST[selectedIndex][1];
    if (cm.getItemQuantity(book30) < BOOK_COST) {
        let text = `你身上的 #b#z${book30}##k 不足 #r${BOOK_COST}#k 本，无法兑换。`;
        cm.sendOkLevel("Start", text);
        return;
    }
    if (!cm.canHold(book31, 1)) {
        cm.sendOkLevel("Start", "你的消耗栏背包空间不足，请整理背包后再来兑换。");
        return;
    }
    cm.gainItem(book30, -BOOK_COST);
    cm.gainItem(book31, 1);
    let text = `兑换成功！\r\n\r\n`;
    text += `消耗了 #r${BOOK_COST}#k 本 #b#z${book30}##k，获得 #b#z${book31}##k × 1。`;
    cm.sendOkLevel("Start", text);
}