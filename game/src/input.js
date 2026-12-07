// The Last Lighthouse — input.js
// Mouse input: hover glow, the pointer cursor that answers back, and
// clicks — on hotspots (the keeper walks over, then acts), on inventory
// items (select them), and on the restart button.

import { HOTSPOTS, INVENTORY_ITEMS, INVENTORY_SLOTS, RESTART_BUTTON } from './config.js';
import {
  applyAction,
  hotspotAt,
  inventorySlotAt,
  planHotspotClick,
  restartWorld,
  showHint,
  toggleSelect,
} from './world.js';

/** The restart button's box, for hit-testing. */
function restartHit(x, y) {
  const b = RESTART_BUTTON;
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}

/** Refresh the hover state for a pointer position (canvas coordinates). */
export function handleHover(world, x, y) {
  world.hoverHotspot = hotspotAt(world, x, y);
  world.hoverSlot = inventorySlotAt(INVENTORY_SLOTS, x, y);
  world.hoverRestart = restartHit(x, y);
  return world;
}

/** The cursor for a pointer position: pointer over anything usable, else default. */
export function cursorFor(world, x, y) {
  if (restartHit(x, y)) return 'pointer';
  if (hotspotAt(world, x, y) !== null) return 'pointer';
  const slot = inventorySlotAt(INVENTORY_SLOTS, x, y);
  if (slot >= 0 && world.inventory.includes(INVENTORY_ITEMS[slot].id)) return 'pointer';
  return 'default';
}

/**
 * Handle a click at canvas coordinates. A hotspot click sends the keeper
 * walking there; the planned action runs when he arrives (see main.js).
 * An inventory click selects the item; the restart button resets the game.
 */
export function handleClick(world, x, y) {
  if (restartHit(x, y)) {
    restartWorld(world);
    return world;
  }
  const slot = inventorySlotAt(INVENTORY_SLOTS, x, y);
  if (slot >= 0) {
    toggleSelect(world, INVENTORY_ITEMS[slot].id);
    return world;
  }
  const hotspotId = hotspotAt(world, x, y);
  if (hotspotId !== null) {
    const plan = planHotspotClick(world, hotspotId);
    if (plan.action !== undefined) {
      // Walk to the hotspot first; the action waits for arrival.
      world.pendingHotspot = hotspotId;
      world.walkTarget = HOTSPOTS[hotspotId].standX;
      world.facingLeft = world.walkTarget < world.keeperX;
    } else {
      showHint(world, plan.hint);
    }
    return world;
  }
  return world;
}

/**
 * Called when the keeper arrives at a hotspot: run the waiting action.
 * Returns the log line written, or null when nothing was waiting.
 */
export function arriveAtHotspot(world) {
  const hotspotId = world.pendingHotspot;
  world.pendingHotspot = null;
  world.walkTarget = null;
  if (hotspotId === null) return null;
  const plan = planHotspotClick(world, hotspotId);
  if (plan.action === undefined) {
    showHint(world, plan.hint);
    return null;
  }
  return applyAction(world, plan.action);
}
