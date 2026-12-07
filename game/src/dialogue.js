// The Last Lighthouse — dialogue.js
// Every line the keeper says, and the discovery log that remembers them.
// The dialogue changes with progress, so the keeper remembers what the
// player has already done.

import { WIN_HEADLINE, WIN_SUBLINE } from './config.js';

// Progress stages: 0 start, 1 key taken, 2 oil taken, 3 lamp filled, 4 lit.
export const DIALOGUE_BY_STAGE = [
  // Stage 0 — the storm is coming and the light is dark.
  'Storm’s coming, and the light is dark. The brass key’s on the table — start there, keeper.',
  // Stage 1 — the key is in hand; the oil is locked away.
  'Key in hand. The oil’s in the locked storeroom, up on the shelf — the key opens it.',
  // Stage 2 — oil in hand; the lamp is dry.
  'Oil can’s yours. The lamp’s dry as bone — select the oil can, then work the crank.',
  // Stage 3 — lamp full; one turn left.
  'Lamp’s full and sweet. Now turn the crank, and let’s wake the light.',
  // Stage 4 — the light burns.
  'She burns! Forty-seven ships out there tonight — every one of them will see her now.',
];

// Hints shown when a click cannot do anything yet.
export const HINTS = {
  oilLocked:
    'Locked. The storeroom needs the brass key — take the key, select it below, then click the oil can.',
  oilNeedKeySelected:
    'The storeroom is locked. Select the Brass Key in your inventory first, then click the oil can.',
  crankDry:
    'The lamp is dry — it will not turn. Bring oil: select the Oil Can below, then click the crank.',
  crankNeedOilSelected:
    'The lamp needs oil first. Select the Oil Can in your inventory, then click the crank.',
  alreadyKey: 'The brass key is already in your pocket.',
  alreadyOil: 'The oil can is already in your hand.',
  alreadyLit: 'The light is already burning — the coast is safe.',
  wrongItem:
    'That doesn’t fit here. Try the other item, or click with empty hands.',
  emptyClick: 'Nothing to do here yet — follow the keeper’s words.',
};

/** The dialogue line for a progress stage. */
export function dialogueForStage(stage) {
  return DIALOGUE_BY_STAGE[Math.min(stage, DIALOGUE_BY_STAGE.length - 1)];
}

/** The win banner lines shown over the lit scene. */
export function winLines() {
  return { headline: WIN_HEADLINE, subline: WIN_SUBLINE };
}

// ---------------------------------------------------------------- the log

/** A fresh discovery log. */
export function createLog() {
  return { entries: [] };
}

/** Append a discovery to the log (kept to the latest five). */
export function logDiscovery(log, text) {
  log.entries.push(text);
  while (log.entries.length > 5) log.entries.shift();
  return log;
}

/** The log entries, oldest first. */
export function logEntries(log) {
  return log.entries.slice();
}
