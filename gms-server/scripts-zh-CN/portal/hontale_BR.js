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
function enter(pi) {
    var mapId = pi.getPlayer().getMapId();
    if (mapId == 240060000 || mapId == 240060001) {
        if (pi.getEventInstance().getIntProperty("defeatedHead") >= 1) {
            pi.playPortalSound();
            pi.warp(mapId == 240060001 ? 240060101 : 240060100, 0);
            return true;
        } else {
            pi.getPlayer().dropMessage(6, "【暗黑龙王】的封印阻挡着这扇门！");
            return false;
        }
    } else if (mapId == 240060100 || mapId == 240060101) {
        if (pi.getEventInstance().getIntProperty("defeatedHead") >= 2) {
            pi.playPortalSound();
            pi.warp(mapId == 240060101 ? 240060201 : 240060200, 0);
            return true;
        } else {
            pi.getPlayer().dropMessage(6, "【暗黑龙王】的封印阻挡着这扇门！");
            return false;
        }
    }
    return false;
}