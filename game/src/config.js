// The Last Lighthouse — config.js
// Every tunable number of the game in one place: canvas size, palette,
// hotspot geometry, the keeper's walk and the win payoff.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

// The cliff-top ground line the keeper walks on.
export const GROUND_Y = 586;
// Where the sea meets the storm sky.
export const HORIZON_Y = 372;

// The named hook on the title bar, and the big payoff shown when the light burns.
export const HOOK_LINE = 'LIGHT THE BEACON';
export const HOOK_SUB = 'before the storm swallows the coast';
export const WIN_HEADLINE = '47 SHIPS SAVED';
export const WIN_SUBLINE = 'THE LIGHT IS LIT — THE COAST IS SAFE TONIGHT';

// How fast the keeper walks toward a clicked hotspot (pixels per second).
export const WALK_SPEED = 300;

// The lighthouse lamp room: the beam's origin.
export const LAMP_X = 1012;
export const LAMP_Y = 158;

// Palette: a painted storm dusk — slate sky, ember horizon, dark rock.
export const PALETTE = {
  skyTop: '#1b2438',
  skyMid: '#3a4a6b',
  skyLow: '#7a5a52',
  horizonGlow: '#e8a34c',
  seaFar: '#2c3e55',
  seaNear: '#1d2c40',
  foam: '#cfe3ee',
  cliffTop: '#4a3f38',
  cliffFace: '#2e2724',
  cliffEdge: '#6b5a4a',
  rockDark: '#241f1d',
  towerRed: '#a63d2f',
  towerCream: '#e8dcc3',
  towerShade: '#8a7a5e',
  lampGlow: '#ffd977',
  beam: 'rgba(255, 214, 110, 0.30)',
  wood: '#6e4f2e',
  woodDark: '#4a3419',
  brass: '#d9a441',
  brassDark: '#8a6420',
  keeperCoat: '#e0a92e',
  keeperDark: '#23201c',
  panel: 'rgba(12, 16, 26, 0.82)',
  panelEdge: '#5a6a86',
  ink: '#f2ead8',
  inkDim: '#b8ac93',
  accent: '#ffd977',
};

// Hotspot geometry (canvas coordinates). Each hotspot is one puzzle beat:
// the brass key, the oil can, and the lens crank.
export const HOTSPOTS = {
  key: {
    id: 'key',
    label: 'Brass Key',
    icon: '⚿',
    // The key rests on the wooden table, left of the scene.
    x: 218,
    y: 548,
    radius: 46,
    standX: 218,
  },
  oil: {
    id: 'oil',
    label: 'Oil Can',
    icon: '🛢',
    // The can sits on the storeroom shelf, mid-scene.
    x: 452,
    y: 470,
    radius: 48,
    standX: 452,
  },
  crank: {
    id: 'crank',
    label: 'Lens Crank',
    icon: '⚙',
    // The crank wheel turns at the lighthouse foot.
    x: 892,
    y: 540,
    radius: 52,
    standX: 892,
  },
};

// The two inventory objects, in strip order.
export const INVENTORY_ITEMS = [
  { id: 'key', name: 'Brass Key', icon: '⚿' },
  { id: 'oil', name: 'Oil Can', icon: '🛢' },
];

// Inventory slot boxes (canvas coordinates).
export const INVENTORY_SLOTS = [
  { x: 560, y: 664, w: 74, h: 46 },
  { x: 646, y: 664, w: 74, h: 46 },
];

// Restart button (canvas coordinates).
export const RESTART_BUTTON = { x: 1130, y: 14, w: 136, h: 40 };
