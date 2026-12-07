// The Last Lighthouse — main.js
// The game loop: canvas setup, the animation clock, the keeper's walk,
// and the ?shot= presets the screenshots use to open the game in the
// exact state each shot needs (start, play, puzzle, climax, end).

import { CANVAS_HEIGHT, CANVAS_WIDTH, GROUND_Y, WALK_SPEED } from './config.js';
import { drawFrame } from './render.js';
import { arriveAtHotspot, cursorFor, handleClick, handleHover } from './input.js';
import { applyAction, createWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const world = createWorld();

// ---------------------------------------------------------------- shot presets

/** Open the game in a preset state, for screenshots: ?shot=climax etc. */
function applyShotPreset() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (shot === null) return;
  // Walk the puzzle chain instantly, without the keeper's stroll.
  if (shot === 'play' || shot === 'puzzle' || shot === 'climax' || shot === 'end') {
    applyAction(world, 'takeKey');
    world.keeperX = 452;
    if (shot === 'play') {
      world.selected = 'key';
      applyAction(world, 'unlockAndTakeOil');
      world.selected = 'oil';
      world.keeperX = 892;
      return;
    }
    applyAction(world, 'unlockAndTakeOil');
    if (shot === 'puzzle') {
      // The pour just happened: the lamp glows warm, the crank waits.
      applyAction(world, 'fillLamp');
      world.keeperX = 892;
      return;
    }
    applyAction(world, 'fillLamp');
    if (shot === 'climax' || shot === 'end') {
      applyAction(world, 'turnCrank');
      if (shot === 'end') {
        // The aftermath frame, distinct from the climax: the keeper stands
        // mid-scene watching the light, and render.js drops the rain and
        // adds the THE END line. Same win, a different moment.
        world.endShot = true;
        world.keeperX = 640;
      } else {
        world.keeperX = 800;
      }
    }
  }
}

// ---------------------------------------------------------------- input wiring

/** Convert a pointer event to canvas coordinates (the canvas is scaled to fit). */
function toCanvasCoords(event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
  const y = ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
  return { x, y };
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toCanvasCoords(event);
  handleHover(world, x, y);
  canvas.style.cursor = cursorFor(world, x, y);
});

canvas.addEventListener('click', (event) => {
  const { x, y } = toCanvasCoords(event);
  handleClick(world, x, y);
  canvas.style.cursor = cursorFor(world, x, y);
  announceStatus();
});

// Keyboard: R restarts, 1/2 select an inventory item, Escape clears selection.
document.addEventListener('keydown', (event) => {
  if (event.key === 'r' || event.key === 'R') {
    world.selected = null;
    Object.assign(world, createWorld());
    announceStatus();
  } else if (event.key === '1' || event.key === '2') {
    const item = world.inventory[Number(event.key) - 1];
    if (item !== undefined) world.selected = world.selected === item ? null : item;
  } else if (event.key === 'Escape') {
    world.selected = null;
  }
});

/** Keep the screen-reader status line in step with the dialogue. */
function announceStatus() {
  status.textContent = world.dialogue;
}

// ---------------------------------------------------------------- the loop

function resizeCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS_WIDTH, window.innerHeight / CANVAS_HEIGHT);
  canvas.style.width = `${Math.floor(CANVAS_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS_HEIGHT * scale)}px`;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
applyShotPreset();
announceStatus();

let lastTime = performance.now();

/** One animation frame: walk the keeper, then draw the scene. */
function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  if (world.walkTarget !== null) {
    const dx = world.walkTarget - world.keeperX;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      world.keeperX = world.walkTarget;
      arriveAtHotspot(world);
      announceStatus();
    } else {
      world.keeperX += Math.sign(dx) * step;
      world.facingLeft = dx < 0;
    }
  }

  // Keep the keeper on the ledge.
  world.keeperX = Math.max(60, Math.min(CANVAS_WIDTH - 60, world.keeperX));

  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawFrame(ctx, world, now);
  requestAnimationFrame(frame);
}

// Fixed canvas resolution: the scene is painted at 1280x720 and scaled by CSS.
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
requestAnimationFrame(frame);

// Expose the world for play-testing in the browser console.
window.__lighthouse = world;
