// The Last Lighthouse — world.js
// The game state and the puzzle chain: take the key, open the storeroom
// with it, take the oil, fill the lamp with it, turn the crank, light
// the beacon. Each step remembers the ones before it.

import { HOTSPOTS } from './config.js';
import { dialogueForStage, HINTS, logDiscovery } from './dialogue.js';

// Progress stages: 0 start, 1 key taken, 2 oil taken, 3 lamp filled, 4 lit.
export const STAGE_START = 0;
export const STAGE_LIT = 4;

/** A fresh game state. */
export function createWorld() {
  return {
    stage: STAGE_START,
    // Inventory: the ids the player carries, in strip order.
    inventory: [],
    // The inventory item currently selected (null when none).
    selected: null,
    // The keeper's position and walk target on the ground line.
    keeperX: 640,
    facingLeft: false,
    walkTarget: null,
    // Hover state, kept here so the renderer can glow what is under the mouse.
    hoverHotspot: null,
    hoverSlot: -1,
    hoverRestart: false,
    // The action waiting until the keeper arrives (a hotspot id or null).
    pendingHotspot: null,
    dialogue: dialogueForStage(STAGE_START),
    log: { entries: ['Arrived at the lighthouse as the storm rolls in.'] },
    lit: false,
    // The ?shot=end preset only: the aftermath frame, calm after the storm.
    // Never set during play; restartWorld rebuilds the world without it.
    endShot: false,
    // Beam sweep angle, advanced by the loop once lit.
    beamAngle: -0.5,
    // The lamp glows warm once filled, even before it is lit.
    lampFilled: false,
    // Which hotspots have been used up (drawn dimmed with a tick).
    usedHotspots: { key: false, oil: false, crank: false },
    // A short-lived toast for wrong-item feedback.
    toast: null,
  };
}

/** Start the game over from the beginning. */
export function restartWorld(world) {
  const fresh = createWorld();
  Object.assign(world, fresh);
  return world;
}

/** Whether an inventory item is carried. */
export function hasItem(world, itemId) {
  return world.inventory.includes(itemId);
}

/** Whether a hotspot can be used right now (its puzzle beat is the next one). */
export function hotspotAvailable(world, hotspotId) {
  if (hotspotId === 'key') return world.stage === 0;
  if (hotspotId === 'oil') return world.stage === 1;
  if (hotspotId === 'crank') return world.stage === 2 || world.stage === 3;
  return false;
}

/**
 * What clicking a hotspot should do once the keeper walks up to it:
 * either a puzzle action, or a hint line explaining what is missing.
 * Returns { action } or { hint }.
 */
export function planHotspotClick(world, hotspotId) {
  if (world.stage >= STAGE_LIT) return { hint: HINTS.alreadyLit };
  if (hotspotId === 'key') {
    if (world.stage === 0) return { action: 'takeKey' };
    return { hint: HINTS.alreadyKey };
  }
  if (hotspotId === 'oil') {
    if (world.stage === 0) return { hint: HINTS.oilLocked };
    if (world.stage === 1) {
      if (world.selected === 'key') return { action: 'unlockAndTakeOil' };
      return { hint: HINTS.oilNeedKeySelected };
    }
    return { hint: HINTS.alreadyOil };
  }
  if (hotspotId === 'crank') {
    if (world.stage === 2) {
      if (world.selected === 'oil') return { action: 'fillLamp' };
      return { hint: HINTS.crankNeedOilSelected };
    }
    if (world.stage === 3) return { action: 'turnCrank' };
    return { hint: HINTS.crankDry };
  }
  return { hint: HINTS.emptyClick };
}

/**
 * Run a planned puzzle action, advancing the stage, the inventory, the
 * dialogue and the discovery log. Returns the log line it wrote.
 */
export function applyAction(world, action) {
  let line = '';
  if (action === 'takeKey') {
    world.inventory.push('key');
    world.stage = 1;
    world.usedHotspots.key = true;
    line = 'Took the Brass Key from the table.';
  } else if (action === 'unlockAndTakeOil') {
    world.stage = 2;
    world.inventory.push('oil');
    world.selected = null;
    world.usedHotspots.oil = true;
    line = 'Unlocked the storeroom with the Brass Key — took the Oil Can.';
  } else if (action === 'fillLamp') {
    world.stage = 3;
    world.lampFilled = true;
    world.selected = null;
    line = 'Poured the oil into the lamp — it is full and ready.';
  } else if (action === 'turnCrank') {
    world.stage = STAGE_LIT;
    world.lit = true;
    world.usedHotspots.crank = true;
    line = 'Turned the Lens Crank — the beacon is LIT! 47 ships saved.';
  }
  if (line !== '') {
    logDiscovery(world.log, line);
    world.dialogue = dialogueForStage(world.stage);
  }
  return line;
}

/** Set a hint as the current dialogue line (the keeper corrects the player). */
export function showHint(world, hint) {
  world.dialogue = hint;
  return world;
}

/** Toggle an inventory item's selection (clicking it again deselects). */
export function toggleSelect(world, itemId) {
  if (!hasItem(world, itemId)) return world;
  world.selected = world.selected === itemId ? null : itemId;
  return world;
}

/** The hotspot whose circle a point falls in, or null. */
export function hotspotAt(world, x, y) {
  for (const hotspot of Object.values(HOTSPOTS)) {
    const dx = x - hotspot.x;
    const dy = y - hotspot.y;
    if (dx * dx + dy * dy <= hotspot.radius * hotspot.radius) return hotspot.id;
  }
  return null;
}

/** The inventory slot index a point falls in, or -1. */
export function inventorySlotAt(slots, x, y) {
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return i;
  }
  return -1;
}
