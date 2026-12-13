let books = Array();
const MAX_STORAGE = 30000;

let bookList = Array(
    2290000, 2290001, 2290002, 2290003, 2290004, 2290005, 2290006, 2290007, 2290008, 2290009,
    2290010, 2290011, 2290012, 2290013, 2290014, 2290015, 2290016, 2290017, 2290018, 2290019,
    2290020, 2290021, 2290022, 2290023, 2290024, 2290025, 2290026, 2290027, 2290028, 2290029,
    2290030, 2290031, 2290032, 2290033, 2290034, 2290035, 2290036, 2290037, 2290038, 2290039,
    2290040, 2290041, 2290042, 2290043, 2290044, 2290045, 2290046, 2290047, 2290048, 2290049,
    2290050, 2290051, 2290052, 2290053, 2290054, 2290055, 2290056, 2290057, 2290058, 2290059,
    2290060, 2290061, 2290062, 2290063, 2290064, 2290065, 2290066, 2290067, 2290068, 2290069,
    2290070, 2290071, 2290072, 2290073, 2290074, 2290075, 2290076, 2290077, 2290078, 2290079,
    2290080, 2290081, 2290082, 2290083, 2290084, 2290085, 2290086, 2290087, 2290088, 2290089,
    2290090, 2290091, 2290092, 2290093, 2290094, 2290095, 2290096, 2290097, 2290098, 2290099,
    2290100, 2290101, 2290102, 2290103, 2290104, 2290105, 2290106, 2290107, 2290108,
    2290110, 2290111, 2290112, 2290113, 2290114, 2290115, 2290116, 2290117, 2290118, 2290119,
    2290120, 2290121, 2290122, 2290123, 2290124, 2290125,
    2290126, 2290127, 2290128, 2290129,
    2290130, 2290131, 2290132, 2290133, 2290134, 2290135, 2290136, 2290137, 2290138, 2290139,
    2290153, 2290154, 2290155, 2290156, 2290157, 2290158, 2290159,
    2290160, 2290161, 2290162, 2290163, 2290164, 2290165
);

let pendingAction = null;

function start() {
    levelStart();
}

/**
 * 主菜单
 * #L0# 存放能手册
 * #L1# 取回能手册
 * #L2# 一键存放能手册
 */
function levelStart() {
    let text = "       #L0##b存放能手册#k#l\t    #L1##b取回能手册#k#l\r\n\r\n";
    text += "     #L2##r一键存放能手册#k#l\r\n\r\n";
    cm.sendSelectLevel("MainMenu", text);
}

function levelMainMenu0() {
    let text = "请选择所要存放的能手册：\r\n";
    for (let i = 0; i < bookList.length; i++) {
        if (!cm.haveItem(bookList[i])) {
            continue;
        }
        text += `#L${i}##k存放：#b#z${bookList[i]}##l\r\n\r\n`;
        text += ` #d- 当前背包内拥有：#r#c${bookList[i]}##d 个。\r\n`;
        if (i != 0 && (i + 1) % 99 == 0) {
            text += "\r\n";
        }
    }
    text += `#L999##b离开#k#l\r\n\r\n`;
    cm.sendNextSelectLevel("StoreSelect", text);
}

function levelMainMenu1() {
    let text = "请选择所要取回的能手册：\r\n";
    for (let i = 0; i < bookList.length; i++) {
        let num = cm.getPlayer().getCharacterStorageInteger(bookList[i], 0);
        if (num < 1) {
            continue;
        }
        text += `#L${i}##k取回：#b#z${bookList[i]}##l\r\n\r\n`;
        text += ` #d- 当前仓库内拥有：#r${num}#d 个。\r\n`;
        if (i != 0 && (i + 1) % 99 == 0) {
            text += "\r\n";
        }
    }
    text += `#L999##b离开#k#l\r\n\r\n`;
    cm.sendNextSelectLevel("WithdrawSelect", text);
}

function levelMainMenu2() {
    let text = "请确定所要存放的能手册：\r\n";
    let havebook = 0;
    for (let i = 0; i < bookList.length; i++) {
        books[i] = cm.getPlayer().getItemQuantity(bookList[i], false);
        if (books[i] != 0) {
            text += ` #b#z${bookList[i]}##k X ${books[i]}  `;
            havebook++;
        }
    }
    if (havebook == 0) {
        cm.sendOkLevel("Dispose", "你的背包里没有任何能手册.");
    } else {
        cm.sendYesNoLevel("Dispose", "AutoStore", text);
    }
}

/**
 * 存放选择回调
 * @param {number} selection bookList 索引或 999 离开
 */
function levelStoreSelect(selection) {
    if (selection == 999) {
        cm.dispose();
        return;
    }
    let itemId = bookList[selection];
    let txt = ` - 当前存放能手册：#r#i${itemId}##l\r\n\r\n`;
    txt += ` #d- 当前背包内拥有：#r#c${itemId}##d 个。\r\n`;
    txt += " #k- 请输入存放道具的数值：\r\n\r\n";
    let numbera = Math.min(cm.itemQuantity(itemId), MAX_STORAGE);
    pendingAction = { type: "store", index: selection };
    cm.sendGetNumber(txt, numbera, 1, numbera);
}

/**
 * 取回选择回调
 * @param {number} selection bookList 索引或 999 离开
 */
function levelWithdrawSelect(selection) {
    if (selection == 999) {
        cm.dispose();
        return;
    }
    let itemId = bookList[selection];
    let num = cm.getPlayer().getCharacterStorageInteger(itemId, 0);
    let txt = ` - 当前取出能手册：#r#i${itemId}##l\r\n\r\n`;
    txt += ` #d- 当前仓库内拥有：#r${num}#d 个。\r\n`;
    txt += " #k- 请输入取出道具的数值：\r\n\r\n";
    let numbera = Math.min(num, MAX_STORAGE);
    pendingAction = { type: "withdraw", index: selection };
    cm.sendGetNumber(txt, numbera, 1, numbera);
}

/**
 * 执行单件存入
 * @param {number} quantity 输入数量
 * @param {number} index bookList 索引
 */
function levelStoreQuantity(quantity, index) {
    let itemId = bookList[index];
    let num = cm.getPlayer().getCharacterStorageInteger(itemId, 0);

    if (quantity > cm.itemQuantity(itemId)) {
        cm.sendOkLevel("Dispose", "背包内没有足够的能手册.");
    } else if (num + quantity > MAX_STORAGE) {
        cm.sendOkLevel("Dispose", "存储数量不能大于3W！");
    } else {
        cm.gainItem(itemId, -quantity);
        cm.getPlayer().setCharacterStorageInteger(itemId, num + quantity);
        cm.sendOkLevel("MainMenu0", `存入 #z${itemId}# x ${quantity} 成功。`);
    }
}

/**
 * 执行单件取出
 * @param {number} quantity 输入数量
 * @param {number} index bookList 索引
 */
function levelWithdrawQuantity(quantity, index) {
    let itemId = bookList[index];
    let num = cm.getPlayer().getCharacterStorageInteger(itemId, 0);

    if (num < quantity) {
        cm.sendOkLevel("Dispose", "仓库内没有足够的能手册.");
    } else if (cm.canHold(itemId, quantity)) {
        cm.gainItem(itemId, quantity);
        cm.getPlayer().setCharacterStorageInteger(itemId, num - quantity);
        cm.sendOkLevel("MainMenu1", `取出 #z${itemId}# x ${quantity} 成功。`);
    } else {
        cm.sendOkLevel("Dispose", "背包空间不足，无法取出能手册.");
    }
}

/**
 * 一键存放执行
 */
function levelAutoStore() {
    let havebook = 0;
    let text1 = "成功存入\r\n";

    for (let i = 0; i < bookList.length; i++) {
        books[i] = cm.getPlayer().getItemQuantity(bookList[i], false);
        if (books[i] != 0) {
            let num = cm.getPlayer().getCharacterStorageInteger(bookList[i], 0);
            if (num + books[i] > MAX_STORAGE) {
                continue;
            }
            cm.gainItem(bookList[i], -books[i]);
            cm.getPlayer().setCharacterStorageInteger(
                bookList[i],
                num + books[i],
            );
            text1 += `#v${bookList[i]}# X ${books[i]}  `;
            havebook++;
        }
    }

    if (havebook != 0) {
        cm.sendOkLevel("Dispose", text1);
    } else {
        cm.sendOkLevel("Dispose", "你的背包里没有任何能手册.");
    }
}

/**
 * 处理 sendGetNumber 的数字输入回调
 */
function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
        return;
    }

    if (!pendingAction) {
        cm.dispose();
        return;
    }

    const data = pendingAction;
    pendingAction = null;

    if (data.type === "store") {
        levelStoreQuantity(selection, data.index);
    } else if (data.type === "withdraw") {
        levelWithdrawQuantity(selection, data.index);
    }
}

/**
 * 统一关闭对话
 */
function levelDispose() {
    cm.dispose();
}