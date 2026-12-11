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
package org.gms.net.server.channel.handlers;

import org.gms.client.Character;
import org.gms.client.Client;
import org.gms.client.inventory.Pet;
import org.gms.config.GameConfig;
import org.gms.net.packet.InPacket;
import org.gms.server.maps.MapItem;
import org.gms.server.movement.LifeMovementFragment;
import org.gms.util.PacketCreator;
import org.gms.exception.EmptyMovementException;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

public final class MovePetHandler extends AbstractMovementPacketHandler {
    private static final Map<Integer, Long> lastItemVacTime = new ConcurrentHashMap<>();
    private static final long ITEM_VAC_INTERVAL_MS = 1000;
    private static final int RANGED_RANGE_X = 400;
    private static final int RANGED_RANGE_Y = 250;
    private static final int DEFAULT_RANGE_X = 250;
    private static final int DEFAULT_RANGE_Y = 250;

    @Override
    public final void handlePacket(InPacket p, Client c) {
        int petId = p.readInt();
        p.readLong();
//        Point startPos = StreamUtil.readShortPoint(slea);
        List<LifeMovementFragment> res;

        try {
            res = parseMovement(p);
        } catch (EmptyMovementException e) {
            return;
        }
        Character player = c.getPlayer();
        byte slot = player.getPetIndex(petId);
        if (slot == -1) {
            return;
        }
        player.getPet(slot).updatePosition(res);
        player.getMap().broadcastMessage(player, PacketCreator.movePet(player.getId(), petId, slot, res), false);
        if (GameConfig.getServerBoolean("pet_itemvac")) {
            itemVac(player, slot);
        }

    }
    private final boolean shouldPickupItem(Character player, MapItem mapitem, byte petIndex) {
        if (mapitem == null || mapitem.isPickedUp()) {
            return false;
        }
        if (mapitem.getMeso() > 0) {
            if (!player.isEquippedMesoMagnet(petIndex)) {
                return false;
            }

            if (player.isEquippedPetItemIgnore(petIndex)) {
                final Set<Integer> petIgnore = player.getExcludedItems();
                return petIgnore.isEmpty() || !petIgnore.contains(Integer.MAX_VALUE);
            }
        } else {
            if (!player.isEquippedItemPouch(petIndex)) {
                return false;
            }

            if (player.isEquippedPetItemIgnore(petIndex)) {
                final Set<Integer> petIgnore = player.getExcludedItems();
                return petIgnore.isEmpty() || !petIgnore.contains(mapitem.getItem().getItemId());
            }
        }
        return true;
    }

    private static final class PickupRange {
        final int x, y;
        PickupRange(int x, int y) { this.x = x; this.y = y; }
    }

    private static PickupRange getPickupRange(Character player) {
        int j = player.getJob().getId();
        if (j >= 300 && j <= 511
                || j >= 1400 && j <= 1611
                || j >= 3000 && j <= 3211) {
            return new PickupRange(RANGED_RANGE_X, RANGED_RANGE_Y);
        }
        return new PickupRange(DEFAULT_RANGE_X, DEFAULT_RANGE_Y);
    }

    public void itemVac(Character player, byte slot) {
        Pet pet = player.getPet(slot);
        if (pet == null) return;
        if (5000060 != pet.getItemId()) return;

        long now = System.currentTimeMillis();
        Long last = lastItemVacTime.get(player.getId());
        if (last != null && now - last < ITEM_VAC_INTERVAL_MS) return;
        lastItemVacTime.put(player.getId(), now);

        if (!player.isEquippedMesoMagnet(slot) && !player.isEquippedItemPouch(slot)) return;

        PickupRange range = getPickupRange(player);
        List<MapItem> list = player.getMap().getItemsInRect(pet.getPos(), range.x, range.y);
        for (MapItem mapItem : list) {
            if (mapItem.isPickedUp()) continue;
            int itemId = mapItem.getItemId();
            if (4001074 == itemId) continue;
            if (mapItem.isPlayerDrop()) continue;

            int ownerId = mapItem.getOwnerId();
            if (ownerId != player.getId() && ownerId != player.getPartyId()) continue;

            if (!player.needQuestItem(mapItem.getQuest(), itemId)) continue;

            if (shouldPickupItem(player, mapItem, slot)) {
                player.pickupItem(mapItem, (int) slot);
            }
        }
    }
}