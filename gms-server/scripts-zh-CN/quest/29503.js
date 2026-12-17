/* 
 *  Dallier - King Medal
 *  Lith Habor = 104000000
 *  Sleepywood = 105040300
 */

var status = -1;

function start(mode, type, selection) {
    if (mode == 0) {
	if (status == 0) {
	    qm.sendNext("准备好了回来找我.");
	    qm.dispose();
	    return;
	} else if (status == 2) {
	    status--;
	} else {
	    qm.dispose();
	    return;
	}
    } else {
	status++;
    }

    if (status == 0) {
	qm.sendAcceptDecline("#v1142030# #e#b#z1142030##k\n\r\n\r - 限时: 1 小时\n\r - 为这个村子捐赠最多....#n想要试试能不能获得这枚勋章吗?");
    } else if (status == 1) {
	qm.sendNext("当前排名 \n\r\n\r1. #bMintLovePep#k : ???,???,??? 金币\n\r2. #bKelviinXD#k : 68,000,000 金币\n\r3. #bxBabyRence#k : 49,999,999 金币\n\r4. #bXxTrIStaArxx#k : 29,999,999 金币n\n\r5. #bxBabyRence#k : 14,000,000 金币\n\r\n\r请注意，我们无法透露当前捐款之王的确切捐款数额。 \n\r另外请记住，所有记录会在每月 1 日重置……");
    } else if (status == 2) {
	qm.sendNextPrev("祝你好运。这个并没有固定的日期，所以如果你觉得自己有资格，就随时来找我，我来判断你是否有资格。请记住，除非你放弃或完成这项挑战，否则你无法挑战其他称号……");
	qm.dispose();
    }
}

function end(mode, type, selection) {
}

/*function getMedalType(ids) {
    var thestring = "#b";
    var extra;
    for (x = 0; x < ids.length; x++) {
	extra = "#L" + x + "##t" + ids[x] + "##l\r\n";
	thestring += extra;
    }
    thestring += "#k";
    return thestring;
}*/