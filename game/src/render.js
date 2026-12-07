// The Last Lighthouse — render.js
// The painted scene, drawn entirely in canvas code: storm sky, sea,
// cliff, lighthouse, props, the keeper, the light beam, and every UI
// panel (title, discoveries, dialogue, inventory, win banner).

import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  GROUND_Y,
  HORIZON_Y,
  HOOK_LINE,
  HOOK_SUB,
  HOTSPOTS,
  INVENTORY_ITEMS,
  INVENTORY_SLOTS,
  LAMP_X,
  LAMP_Y,
  PALETTE,
  RESTART_BUTTON,
} from './config.js';
import { logEntries, winLines } from './dialogue.js';

// ---------------------------------------------------------------- helpers

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ---------------------------------------------------------------- the sky and sea

function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, HORIZON_Y + 2);

  // Ember glow hugging the horizon where the storm breaks.
  const glow = ctx.createRadialGradient(640, HORIZON_Y, 10, 640, HORIZON_Y, 560);
  glow.addColorStop(0, 'rgba(232, 163, 76, 0.55)');
  glow.addColorStop(1, 'rgba(232, 163, 76, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CANVAS_WIDTH, HORIZON_Y + 2);

  // Heavy storm clouds drifting slowly across the sky.
  ctx.fillStyle = 'rgba(20, 26, 40, 0.85)';
  const clouds = [
    [120, 70, 150, 26], [300, 46, 180, 30], [520, 90, 170, 28],
    [760, 54, 190, 30], [1010, 84, 170, 26], [1180, 44, 150, 26],
    [220, 150, 200, 30], [640, 140, 220, 32], [980, 160, 190, 28],
  ];
  for (const [cx, cy, rx, ry] of clouds) {
    const drift = ((t * 0.008 + cx * 7) % 1400) - 60;
    ellipse(ctx, drift, cy, rx, ry);
    ellipse(ctx, drift + rx * 0.5, cy + 12, rx * 0.6, ry * 0.7);
  }
  // Cloud bellies catch the ember light.
  ctx.fillStyle = 'rgba(232, 163, 76, 0.18)';
  for (const [cx, cy, rx] of [[300, 78, 150], [760, 86, 170], [980, 190, 160]]) {
    const drift = ((t * 0.008 + cx * 7) % 1400) - 60;
    ellipse(ctx, drift, cy, rx * 0.7, 8);
  }
}

function drawSea(ctx, t) {
  const sea = ctx.createLinearGradient(0, HORIZON_Y, 0, GROUND_Y);
  sea.addColorStop(0, PALETTE.seaFar);
  sea.addColorStop(1, PALETTE.seaNear);
  ctx.fillStyle = sea;
  ctx.fillRect(0, HORIZON_Y, CANVAS_WIDTH, GROUND_Y - HORIZON_Y);

  // Rolling wave lines, brighter near the horizon glow.
  ctx.strokeStyle = 'rgba(207, 227, 238, 0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    const y = HORIZON_Y + 14 + row * 22;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_WIDTH; x += 16) {
      const wave = Math.sin((x + t * 0.06 + row * 90) * 0.02) * 4;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  // Foam where the sea breaks on the cliff foot.
  ctx.fillStyle = 'rgba(207, 227, 238, 0.35)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 53 + Math.sin(t * 0.001 + i) * 8) % CANVAS_WIDTH;
    ellipse(ctx, x, GROUND_Y - 8 - (i % 3) * 3, 14 + (i % 3) * 6, 3);
  }
}

// Three tiny ships on the horizon, waiting for the light.
function drawShips(ctx) {
  ctx.fillStyle = '#141a26';
  const ships = [[180, 388], [420, 396], [700, 390]];
  for (const [sx, sy] of ships) {
    ctx.beginPath();
    ctx.moveTo(sx - 26, sy);
    ctx.lineTo(sx + 26, sy);
    ctx.lineTo(sx + 18, sy + 10);
    ctx.lineTo(sx - 18, sy + 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(sx - 2, sy - 18, 4, 18);
  }
  ctx.fillStyle = 'rgba(255, 217, 119, 0.9)';
  for (const [sx, sy] of ships) ellipse(ctx, sx + 8, sy - 4, 2, 2);
}

// ---------------------------------------------------------------- the cliff and lighthouse

function drawCliff(ctx) {
  // The cliff-top ledge the keeper walks on.
  const top = ctx.createLinearGradient(0, 500, 0, CANVAS_HEIGHT);
  top.addColorStop(0, PALETTE.cliffTop);
  top.addColorStop(0.25, PALETTE.cliffFace);
  top.addColorStop(1, PALETTE.rockDark);
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.moveTo(0, 540);
  ctx.lineTo(180, 528);
  ctx.lineTo(420, 542);
  ctx.lineTo(640, 530);
  ctx.lineTo(880, 544);
  ctx.lineTo(1080, 532);
  ctx.lineTo(CANVAS_WIDTH, 542);
  ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.lineTo(0, CANVAS_HEIGHT);
  ctx.closePath();
  ctx.fill();
  // Warm edge light along the ledge.
  ctx.strokeStyle = PALETTE.cliffEdge;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 540);
  ctx.lineTo(180, 528);
  ctx.lineTo(420, 542);
  ctx.lineTo(640, 530);
  ctx.lineTo(880, 544);
  ctx.lineTo(1080, 532);
  ctx.lineTo(CANVAS_WIDTH, 542);
  ctx.stroke();
  // Rock cracks and boulders.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  for (const [x1, y1, x2, y2] of [[120, 560, 150, 600], [560, 556, 590, 606], [760, 560, 730, 610], [1120, 556, 1150, 606]]) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.rockDark;
  ellipse(ctx, 90, 600, 46, 18);
  ellipse(ctx, 1180, 604, 52, 20);
  ellipse(ctx, 330, 612, 40, 14);
}

function drawLighthouse(ctx, world, t) {
  const baseY = GROUND_Y + 14;
  const towerTop = 196;
  const left = 962;
  const right = 1062;
  // Tower body, slightly tapered, red over cream bands.
  const body = ctx.createLinearGradient(left, 0, right, 0);
  body.addColorStop(0, PALETTE.towerShade);
  body.addColorStop(0.5, PALETTE.towerCream);
  body.addColorStop(1, PALETTE.towerShade);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(left + 8, baseY);
  ctx.lineTo(left + 22, towerTop);
  ctx.lineTo(right - 22, towerTop);
  ctx.lineTo(right - 8, baseY);
  ctx.closePath();
  ctx.fill();
  // Red bands.
  ctx.fillStyle = PALETTE.towerRed;
  for (const [by, bh] of [[250, 46], [360, 46]]) {
    const wob = (by - towerTop) / (baseY - towerTop);
    const lx = left + 8 + (22 - 8) * wob;
    const rx = right - 8 - (22 - 8) * wob;
    ctx.fillRect(lx, by, rx - lx, bh);
  }
  // Door at the foot.
  ctx.fillStyle = '#2a1c12';
  roundRect(ctx, 992, baseY - 64, 40, 64, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, 1026, baseY - 32, 3, 3);
  // Gallery railing under the lamp room.
  ctx.fillStyle = '#1c1a18';
  ctx.fillRect(left + 6, towerTop - 14, right - left - 12, 10);
  for (let x = left + 12; x < right - 12; x += 12) ctx.fillRect(x, towerTop - 26, 3, 14);
  // Lamp room: glass glowing warm once the lamp is filled, blazing once lit.
  const lampGlow = world.lit ? 1 : world.lampFilled ? 0.85 : 0.12;
  const glass = ctx.createRadialGradient(LAMP_X, LAMP_Y, 4, LAMP_X, LAMP_Y, 60);
  glass.addColorStop(0, `rgba(255, 217, 119, ${0.25 + lampGlow * 0.75})`);
  glass.addColorStop(1, 'rgba(255, 217, 119, 0)');
  ctx.fillStyle = glass;
  ctx.fillRect(LAMP_X - 70, LAMP_Y - 70, 140, 140);
  ctx.fillStyle = '#20242e';
  ctx.fillRect(LAMP_X - 34, LAMP_Y - 34, 68, 44);
  ctx.fillStyle = `rgba(255, 217, 119, ${0.25 + lampGlow * 0.75})`;
  ctx.fillRect(LAMP_X - 28, LAMP_Y - 28, 56, 32);
  ctx.strokeStyle = '#20242e';
  ctx.lineWidth = 3;
  ctx.strokeRect(LAMP_X - 28, LAMP_Y - 28, 56, 32);
  ctx.beginPath();
  ctx.moveTo(LAMP_X - 28, LAMP_Y - 12);
  ctx.lineTo(LAMP_X + 28, LAMP_Y - 12);
  ctx.stroke();
  // Roof cap.
  ctx.fillStyle = '#a63d2f';
  ctx.beginPath();
  ctx.moveTo(LAMP_X - 40, LAMP_Y - 34);
  ctx.lineTo(LAMP_X, LAMP_Y - 62);
  ctx.lineTo(LAMP_X + 40, LAMP_Y - 34);
  ctx.closePath();
  ctx.fill();
}

// The sweeping beam, once the light is lit: a bright main beam sweeping
// the sea and a fainter counter-beam, the way a real lens throws light.
function drawBeam(ctx, world, t) {
  if (!world.lit) return;
  // The aftermath frame holds the beam still; in play it sweeps.
  const angle = world.endShot ? -0.28 : -0.28 + Math.sin(t * 0.00045) * 0.3;
  drawBeamWedge(ctx, angle, 900, 0.22, 0.7);
  drawBeamWedge(ctx, angle + Math.PI, 700, 0.2, 0.35);
  // A pool of light where the main beam meets the sea.
  ctx.fillStyle = 'rgba(255, 220, 130, 0.22)';
  ellipse(ctx, LAMP_X + Math.cos(angle) * 620, HORIZON_Y + 46, 150, 12);
}

/** One wedge of light from the lamp room. */
function drawBeamWedge(ctx, angle, length, spread, strength) {
  const grad = ctx.createLinearGradient(LAMP_X, LAMP_Y, LAMP_X + Math.cos(angle) * length, LAMP_Y + Math.sin(angle) * length);
  grad.addColorStop(0, `rgba(255, 220, 130, ${strength})`);
  grad.addColorStop(1, 'rgba(255, 220, 130, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(LAMP_X, LAMP_Y);
  ctx.lineTo(LAMP_X + Math.cos(angle - spread) * length, LAMP_Y + Math.sin(angle - spread) * length);
  ctx.lineTo(LAMP_X + Math.cos(angle + spread) * length, LAMP_Y + Math.sin(angle + spread) * length);
  ctx.closePath();
  ctx.fill();
}

// ---------------------------------------------------------------- props: table, shelf, crank

function drawBrassKeyIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-8, 0, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1, 0);
  ctx.lineTo(24, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(18, 8);
  ctx.moveTo(24, 0);
  ctx.lineTo(24, 9);
  ctx.stroke();
  ctx.restore();
}

function drawOilCanIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3d4a5c';
  roundRect(ctx, -14, -8, 28, 24, 4);
  ctx.fill();
  ctx.fillStyle = '#5c6e86';
  ctx.fillRect(-14, -8, 28, 6);
  ctx.strokeStyle = '#2c3644';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, -2);
  ctx.lineTo(24, -12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, -6, 2, 3, 3);
  ctx.restore();
}

function drawCrankIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#8a97a8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
    ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a97a8';
  ellipse(ctx, 0, 0, 4, 4);
  ctx.restore();
}

function drawProps(ctx, world) {
  // Wooden table, left, holding the brass key.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(158, 556, 8, 44);
  ctx.fillRect(268, 556, 8, 44);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(146, 544, 144, 12);
  ctx.fillStyle = 'rgba(255, 217, 119, 0.12)';
  ctx.fillRect(146, 544, 144, 3);
  if (!world.usedHotspots.key) drawBrassKeyIcon(ctx, HOTSPOTS.key.x, HOTSPOTS.key.y, 1);

  // Storeroom shelf, mid-scene, holding the oil can.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(414, 500, 8, 100);
  ctx.fillRect(488, 500, 8, 100);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(404, 492, 96, 10);
  ctx.fillStyle = '#2a1c12';
  ctx.fillRect(418, 452, 68, 40);
  if (!world.usedHotspots.oil) drawOilCanIcon(ctx, HOTSPOTS.oil.x, HOTSPOTS.oil.y, 1.1);

  // Lens crank at the lighthouse foot.
  ctx.fillStyle = '#3a3f47';
  ctx.fillRect(884, 560, 16, 40);
  ctx.fillStyle = '#565e6a';
  ctx.fillRect(872, 552, 40, 10);
  ctx.save();
  ctx.translate(HOTSPOTS.crank.x, HOTSPOTS.crank.y);
  if (world.lit) ctx.rotate(0.6);
  drawCrankIcon(ctx, 0, 0, 1.4);
  ctx.restore();
}

// ---------------------------------------------------------------- the keeper

function drawKeeper(ctx, world, t) {
  const x = world.keeperX;
  const feetY = GROUND_Y;
  const walking = world.walkTarget !== null;
  const bob = walking ? Math.sin(t * 0.02) * 2 : Math.sin(t * 0.002) * 1;
  const facing = world.facingLeft ? -1 : 1;

  // Long shadow on the ledge.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ellipse(ctx, x + 10, feetY + 4, 34, 6);

  ctx.save();
  ctx.translate(x, feetY + bob);
  ctx.scale(facing, 1);
  // Legs.
  ctx.strokeStyle = PALETTE.keeperDark;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const swing = walking ? Math.sin(t * 0.02) * 7 : 0;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-6 + swing, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(7 - swing, 0);
  ctx.stroke();
  // Yellow oilskin coat — the silhouette that reads at a glance.
  ctx.fillStyle = PALETTE.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(-14, -34);
  ctx.lineTo(-10, -78);
  ctx.lineTo(10, -78);
  ctx.lineTo(16, -34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(-14, -44, 30, 5);
  // Arm holding a small lantern.
  ctx.strokeStyle = PALETTE.keeperCoat;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(8, -70);
  ctx.lineTo(20, -56);
  ctx.stroke();
  ctx.fillStyle = '#2c2c2c';
  roundRect(ctx, 16, -56, 12, 16, 3);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 119, 0.95)';
  ellipse(ctx, 22, -48, 4, 5);
  const lanternGlow = ctx.createRadialGradient(22, -48, 2, 22, -48, 26);
  lanternGlow.addColorStop(0, 'rgba(255, 217, 119, 0.35)');
  lanternGlow.addColorStop(1, 'rgba(255, 217, 119, 0)');
  ctx.fillStyle = lanternGlow;
  ellipse(ctx, 22, -48, 26, 26);
  // Head and sou'wester hat.
  ctx.fillStyle = '#d9a986';
  ellipse(ctx, 0, -88, 10, 11);
  ctx.fillStyle = PALETTE.keeperCoat;
  ctx.beginPath();
  ctx.arc(0, -92, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-14, -94, 28, 4);
  ctx.restore();
}

// ---------------------------------------------------------------- rain

function drawRain(ctx, t) {
  ctx.strokeStyle = 'rgba(207, 227, 238, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < 70; i++) {
    const x = (i * 97 + t * 0.12) % (CANVAS_WIDTH + 40) - 20;
    const y = (i * 61 + t * 0.55) % 620;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 16);
  }
  ctx.stroke();
}

// ---------------------------------------------------------------- hotspots

function drawHotspots(ctx, world, t) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const hotspot of Object.values(HOTSPOTS)) {
    const used = world.usedHotspots[hotspot.id];
    const available = !used && (
      (hotspot.id === 'key' && world.stage === 0) ||
      (hotspot.id === 'oil' && world.stage === 1) ||
      (hotspot.id === 'crank' && (world.stage === 2 || world.stage === 3))
    );
    const hovered = world.hoverHotspot === hotspot.id;
    const pulse = available ? 1 + Math.sin(t * 0.006) * 0.12 : 1;

    // Glow ring.
    ctx.save();
    ctx.strokeStyle = used
      ? 'rgba(140, 150, 160, 0.5)'
      : available
        ? `rgba(255, 217, 119, ${hovered ? 0.95 : 0.65})`
        : 'rgba(200, 210, 220, 0.45)';
    ctx.lineWidth = hovered ? 4 : 2.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(hotspot.x, hotspot.y, hotspot.radius * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Label pill above the hotspot.
    const label = hotspot.label;
    ctx.font = 'bold 15px system-ui, sans-serif';
    const labelW = ctx.measureText(`${hotspot.icon}  ${label}`).width + 26;
    const lx = hotspot.x - labelW / 2;
    const ly = hotspot.y - hotspot.radius - 34;
    ctx.fillStyle = hovered ? 'rgba(40, 34, 16, 0.95)' : PALETTE.panel;
    roundRect(ctx, lx, ly, labelW, 26, 13);
    ctx.fill();
    ctx.strokeStyle = available ? PALETTE.accent : PALETTE.panelEdge;
    ctx.lineWidth = hovered ? 2.5 : 1.5;
    roundRect(ctx, lx, ly, labelW, 26, 13);
    ctx.stroke();
    ctx.fillStyle = available ? PALETTE.accent : PALETTE.ink;
    ctx.fillText(`${hotspot.icon}  ${label}`, hotspot.x, ly + 14);

    // Used tick.
    if (used) {
      ctx.fillStyle = '#7fc97f';
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.fillText('✓', hotspot.x + hotspot.radius - 6, hotspot.y - hotspot.radius + 8);
    }
  }
}

// ---------------------------------------------------------------- UI panels

function drawTitleBar(ctx, world) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('THE LAST LIGHTHOUSE', CANVAS_WIDTH / 2, 30);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText(`★  ${HOOK_LINE}  ★`, CANVAS_WIDTH / 2, 58);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 14px system-ui, sans-serif';
  ctx.fillText(HOOK_SUB, CANVAS_WIDTH / 2, 80);

  // Restart button, top right.
  const b = RESTART_BUTTON;
  const hovered = world.hoverRestart === true;
  ctx.fillStyle = hovered ? 'rgba(60, 50, 26, 0.95)' : PALETTE.panel;
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('↺  RESTART', b.x + b.w / 2, b.y + b.h / 2 + 1);
}

function drawLogPanel(ctx, world) {
  const x = 16;
  const y = 100;
  const w = 302;
  const entries = logEntries(world.log);
  ctx.font = '13px system-ui, sans-serif';
  const wrapped = entries.map((entry) => wrapText(ctx, `•  ${entry}`, w - 24));
  const totalLines = wrapped.reduce((n, lines) => n + lines.length, 0);
  const h = 30 + totalLines * 18;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('✦  DISCOVERIES', x + 12, y + 15);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '13px system-ui, sans-serif';
  let lineY = y + 36;
  for (const lines of wrapped) {
    for (const line of lines) {
      ctx.fillText(line, x + 12, lineY);
      lineY += 18;
    }
  }
}

function drawDialogueBar(ctx, world) {
  const x = 16;
  const y = 598;
  const w = CANVAS_WIDTH - 32;
  const h = 54;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  // Keeper portrait dot.
  ctx.fillStyle = PALETTE.keeperCoat;
  ellipse(ctx, x + 28, y + h / 2, 15, 15);
  ctx.fillStyle = '#d9a986';
  ellipse(ctx, x + 28, y + h / 2 - 2, 6, 7);
  ctx.fillStyle = PALETTE.keeperCoat;
  ctx.beginPath();
  ctx.arc(x + 28, y + h / 2 - 6, 7, Math.PI, 0);
  ctx.fill();
  // The keeper's line.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const lines = wrapText(ctx, world.dialogue, w - 90);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, x + 52, y + h / 2 + (lines.length > 1 ? (i === 0 ? -9 : 9) : 0));
  });
}

function drawInventory(ctx, world) {
  const labelX = 396;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('INVENTORY', labelX, 688);
  INVENTORY_SLOTS.forEach((slot, i) => {
    const item = INVENTORY_ITEMS[i];
    const carried = world.inventory.includes(item.id);
    const selected = world.selected === item.id;
    const hovered = world.hoverSlot === i;
    ctx.fillStyle = carried ? 'rgba(40, 36, 22, 0.95)' : 'rgba(12, 16, 26, 0.6)';
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.accent : hovered ? PALETTE.ink : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    if (!carried) ctx.setLineDash([5, 4]);
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.stroke();
    ctx.setLineDash([]);
    if (carried) {
      ctx.textAlign = 'center';
      ctx.font = '22px system-ui, sans-serif';
      if (item.id === 'key') drawBrassKeyIcon(ctx, slot.x + slot.w / 2, slot.y + 17, 0.8);
      else drawOilCanIcon(ctx, slot.x + slot.w / 2, slot.y + 18, 0.85);
      ctx.fillStyle = selected ? PALETTE.accent : PALETTE.ink;
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.fillText(item.name.toUpperCase(), slot.x + slot.w / 2, slot.y + slot.h - 9);
    } else {
      ctx.fillStyle = PALETTE.inkDim;
      ctx.font = '11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('— empty —', slot.x + slot.w / 2, slot.y + slot.h / 2);
    }
  });
  // Usage hint to the right of the strip; once the light burns, the hint
  // stops telling the player to select items and points at a replay instead.
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(
    world.lit ? 'The light is lit — press R to play again.' : 'Click an item to select it, then click where it belongs.',
    742, 688,
  );
}

function drawWinBanner(ctx, world) {
  if (!world.lit) return;
  const { headline, subline } = winLines();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Dark band so the headline reads over the bright beam; taller in the
  // aftermath frame, where a third line closes the story.
  const bandH = world.endShot ? 150 : 120;
  ctx.fillStyle = 'rgba(10, 12, 20, 0.55)';
  ctx.fillRect(0, 218, CANVAS_WIDTH, bandH);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.shadowColor = 'rgba(255, 200, 80, 0.8)';
  ctx.shadowBlur = 28;
  ctx.fillText(headline, CANVAS_WIDTH / 2, 268);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(subline, CANVAS_WIDTH / 2, 314);
  if (world.endShot) {
    ctx.fillStyle = PALETTE.accent;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText('★  THE END  ★  —  PRESS R TO LIGHT HER AGAIN', CANVAS_WIDTH / 2, 346);
  }
}

// ---------------------------------------------------------------- frame

/** Draw one frame of the game. `t` is the animation clock in milliseconds. */
export function drawFrame(ctx, world, t) {
  drawSky(ctx, t);
  drawSea(ctx, t);
  drawShips(ctx);
  drawBeam(ctx, world, t);
  drawCliff(ctx);
  drawLighthouse(ctx, world, t);
  drawProps(ctx, world);
  drawKeeper(ctx, world, t);
  drawHotspots(ctx, world, t);
  // No rain in the aftermath frame: the storm has passed.
  if (!world.endShot) drawRain(ctx, t);
  drawTitleBar(ctx, world);
  drawLogPanel(ctx, world);
  drawDialogueBar(ctx, world);
  drawInventory(ctx, world);
  drawWinBanner(ctx, world);
}
