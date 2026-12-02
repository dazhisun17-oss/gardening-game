// render.js: every pixel of Sunny Plot — the beds and crops, the gardener
// with the watering can in hand, the season calendar, the seed and harvest
// inventory, and the end-of-season panel. Pure drawing: it reads the world.

import {
  VIEW, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS, GOAL_COINS, CROPS, CROP_KEYS,
  TOOLS, TOOL_KEYS, GARDEN, SIDEBAR, TOPBAR, CALENDAR, BOTTOMBAR, plotRect, seasonOf,
} from './config.js';
import { growthStage, totalHarvest } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

let sidebarRects = null;
/** The sidebar hit areas from the last draw (used by input.js). */
export function getSidebarRects() {
  return sidebarRects;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = '600', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** One crop plant at a growth stage, centred at (cx, baseY), height ~size. */
export function drawCrop(ctx, key, stage, cx, baseY, size, withered, time) {
  const crop = CROPS[key];
  const sway = Math.sin(time * 1.6 + cx * 0.05) * 2;
  if (stage === 1) {
    // Seeds: three dots in a row on the soil.
    ctx.fillStyle = '#f5e6c8';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.arc(cx + i * size * 0.16, baseY - size * 0.06, size * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (withered) {
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(cx + i * size * 0.18, baseY);
      ctx.quadraticCurveTo(cx + i * size * 0.26 + sway, baseY - size * 0.28, cx + i * size * 0.3, baseY - size * 0.4);
      ctx.stroke();
    }
    return;
  }
  if (stage === 2) {
    // Sprout: two small leaves.
    ctx.fillStyle = '#69b455';
    ctx.beginPath();
    ctx.ellipse(cx - size * 0.1, baseY - size * 0.14, size * 0.1, size * 0.05, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + size * 0.1, baseY - size * 0.14, size * 0.1, size * 0.05, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4c9a3f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - size * 0.16);
    ctx.stroke();
    return;
  }
  // Growing (3) and mature (4) share the plant; mature adds fruit.
  const tall = stage === 4 ? size : size * 0.72;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  if (key === 'pumpkin') {
    // Sprawling vine.
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.42, baseY - size * 0.1);
    ctx.quadraticCurveTo(cx, baseY - size * 0.42 + sway, cx + size * 0.42, baseY - size * 0.08);
    ctx.stroke();
    for (let i = -1; i <= 1; i += 1) {
      ellipse(ctx, cx + i * size * 0.22, baseY - size * 0.24, size * 0.13, size * 0.09, crop.leaf);
    }
  } else if (key === 'lettuce') {
    for (let i = -2; i <= 2; i += 1) {
      ellipse(ctx, cx + i * size * 0.13 + sway * 0.4, baseY - size * 0.22, size * 0.13, size * 0.2, i % 2 ? crop.leaf : crop.fruit);
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx + sway, baseY - tall * 0.55, cx + sway * 1.4, baseY - tall);
    ctx.stroke();
    for (let i = -1; i <= 1; i += 1) {
      ellipse(ctx, cx + i * size * 0.17 + sway * 0.5, baseY - tall * (0.45 + Math.abs(i) * 0.12), size * 0.16, size * 0.09, i * 0.5, crop.leaf);
    }
  }
  if (stage === 4) {
    ctx.fillStyle = crop.fruit;
    if (key === 'carrot') {
      // Orange shoulders peeking out of the soil.
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.moveTo(cx + i * size * 0.16 - size * 0.09, baseY - size * 0.06);
        ctx.lineTo(cx + i * size * 0.16 + size * 0.09, baseY - size * 0.06);
        ctx.lineTo(cx + i * size * 0.16, baseY + size * 0.18);
        ctx.closePath();
        ctx.fill();
      }
    } else if (key === 'tomato') {
      for (const [dx, dy] of [[-0.2, -0.42], [0.18, -0.6], [0.02, -0.3]]) {
        ctx.beginPath();
        ctx.arc(cx + dx * size + sway * 0.5, baseY + dy * size, size * 0.13, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (key === 'pumpkin') {
      ctx.beginPath();
      ctx.arc(cx + sway * 0.4, baseY - size * 0.22, size * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c96a12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx + sway * 0.4, baseY - size * 0.22, size * 0.15, -0.6, 0.9);
      ctx.stroke();
    } else {
      ellipse(ctx, cx, baseY - size * 0.3, size * 0.2, size * 0.16, crop.fruit);
    }
    // Ripe glow: a soft ring so ripe crops read at a glance.
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.ellipse(cx, baseY - size * 0.28, size * 0.52, size * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

/** A weed tuft. */
function drawWeed(ctx, cx, baseY, size, time) {
  const sway = Math.sin(time * 2 + cx) * 2;
  ctx.strokeStyle = '#5a7d2a';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx + i * size * 0.08, baseY);
    ctx.quadraticCurveTo(cx + i * size * 0.12 + sway, baseY - size * 0.3, cx + i * size * 0.2, baseY - size * 0.44);
    ctx.stroke();
  }
}

/** An aphid bug on a crop. */
function drawBug(ctx, cx, y, time) {
  const wiggle = Math.sin(time * 6 + cx) * 2;
  ellipse(ctx, cx + wiggle, y, 7, 5, '#3a2a1a');
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx + wiggle - 4, y + i * 3);
    ctx.lineTo(cx + wiggle - 9, y + i * 4 - 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + wiggle + 4, y + i * 3);
    ctx.lineTo(cx + wiggle + 9, y + i * 4 - 2);
    ctx.stroke();
  }
}

/** The gardener, holding the current tool — the watering can is the star. */
function drawGardener(ctx, world, time) {
  const g = world.gardener;
  const bob = g.walking ? Math.sin(time * 10) * 2 : Math.sin(time * 2) * 1;
  const x = g.x;
  const y = g.y + bob * 0.4;
  ellipse(ctx, x, g.y + 26, 26, 7, 'rgba(0,0,0,0.18)');
  // Legs and overalls.
  ctx.fillStyle = '#3f6fb5';
  roundRect(ctx, x - 11, y + 2, 10, 22, 4);
  ctx.fill();
  roundRect(ctx, x + 1, y + 2, 10, 22, 4);
  ctx.fill();
  // Body.
  ctx.fillStyle = '#e2574c';
  roundRect(ctx, x - 14, y - 16, 28, 22, 8);
  ctx.fill();
  // Head and straw hat.
  ellipse(ctx, x, y - 22, 11, 11, '#f2c89b');
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.ellipse(x, y - 28, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, y - 31, 10, 6, 0, Math.PI, 0);
  ctx.fill();
  // Arm + the tool in hand, on the facing side.
  const side = g.facing >= 0 ? 1 : -1;
  const handX = x + side * 16;
  const handY = y - 6;
  ctx.strokeStyle = '#e2574c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + side * 8, y - 10);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  if (g.tool === 'water') {
    // Blue watering can with a spout.
    ctx.fillStyle = '#2f7fc1';
    roundRect(ctx, handX - 2, handY - 8, 20, 16, 5);
    ctx.fill();
    ctx.strokeStyle = '#2f7fc1';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(handX + 17, handY - 2);
    ctx.lineTo(handX + 30, handY - 12);
    ctx.stroke();
    ctx.fillStyle = '#7ec8f2';
    ctx.beginPath();
    ctx.arc(handX + 31, handY - 13, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1d5a8a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(handX + 2, handY - 8, 7, Math.PI, 0);
    ctx.stroke();
  } else if (g.tool === 'seed') {
    ctx.fillStyle = '#f7f3e3';
    roundRect(ctx, handX - 2, handY - 12, 16, 20, 3);
    ctx.fill();
    ctx.fillStyle = CROPS[g.seed].leaf;
    ctx.beginPath();
    ctx.arc(handX + 6, handY - 4, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (g.tool === 'harvest') {
    ctx.fillStyle = '#b07a3f';
    ctx.beginPath();
    ctx.ellipse(handX + 8, handY + 2, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a5a28';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(handX + 8, handY, 10, Math.PI, 0);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#8a8f96';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(handX, handY - 14);
    ctx.lineTo(handX + 6, handY + 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(handX - 4, handY - 6);
    ctx.lineTo(handX + 10, handY - 2);
    ctx.stroke();
  }
}

/** The 28-day season calendar strip across the top. */
function drawCalendar(ctx, world) {
  const { x, y, width, height } = CALENDAR;
  const cellW = width / TOTAL_DAYS;
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, x, y, width, height, 8);
  ctx.fill();
  ctx.strokeStyle = '#d8d2c4';
  ctx.lineWidth = 1;
  ctx.stroke();
  for (let day = 1; day <= TOTAL_DAYS; day += 1) {
    const season = seasonOf(day);
    const cx = x + (day - 1) * cellW;
    ctx.fillStyle = season.color;
    ctx.globalAlpha = day === world.day ? 1 : 0.45;
    roundRect(ctx, cx + 1.5, y + 4, cellW - 3, height - 8, 4);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (day === world.day) {
      ctx.strokeStyle = '#2b2b2b';
      ctx.lineWidth = 2.5;
      roundRect(ctx, cx + 1.5, y + 4, cellW - 3, height - 8, 4);
      ctx.stroke();
    }
    if (day % DAYS_PER_SEASON === 1) {
      text(ctx, season.name, cx + 4, y + height - 9, 10, '#4a4238', '700');
    }
  }
}

/** The right sidebar: tools, seed shop, harvest basket, goal. */
function drawSidebar(ctx, world) {
  const { x, y, width } = SIDEBAR;
  const rects = { tools: {}, seeds: {}, buy: {}, endDay: null };
  let cy = y;
  ctx.fillStyle = '#fffdf6';
  roundRect(ctx, x, y, width, SIDEBAR.height, 12);
  ctx.fill();
  ctx.strokeStyle = '#d8d2c4';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Tools.
  text(ctx, 'TOOLS  (click or keys 1-7)', x + 16, cy + 26, 13, '#4a4238', '700');
  cy += 36;
  for (const toolKey of TOOL_KEYS) {
    const tool = TOOLS[toolKey];
    const selected = world.gardener.tool === toolKey;
    const rect = { x: x + 12, y: cy, w: width - 24, h: 30 };
    rects.tools[toolKey] = rect;
    ctx.fillStyle = selected ? '#2f7fc1' : '#f0ead9';
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 7);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#1d5a8a';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    const label = toolKey === 'seed' ? `${tool.name}: ${CROPS[world.gardener.seed].name}` : tool.name;
    text(ctx, label, rect.x + 12, rect.y + 20, 14, selected ? '#ffffff' : '#3a332a', '600');
    cy += 36;
  }
  cy += 4;

  // Seed shop / inventory.
  text(ctx, 'SEEDS — click to plant, + to buy', x + 16, cy + 20, 13, '#4a4238', '700');
  cy += 28;
  for (const key of CROP_KEYS) {
    const crop = CROPS[key];
    const selected = world.gardener.tool === 'seed' && world.gardener.seed === key;
    const rect = { x: x + 12, y: cy, w: width - 24, h: 40 };
    rects.seeds[key] = rect;
    ctx.fillStyle = selected ? '#e8f7dd' : '#f7f3e8';
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 7);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#7ec850';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ellipse(ctx, rect.x + 16, rect.y + 20, 8, 8, crop.fruit);
    text(ctx, crop.name, rect.x + 32, rect.y + 17, 14, '#3a332a', '600');
    text(ctx, `${crop.growth} days · loves ${crop.favourite}`, rect.x + 32, rect.y + 34, 11, '#8a7f6d');
    text(ctx, `x${world.seeds[key]}`, rect.x + rect.w - 58, rect.y + 24, 15, '#3a332a', '700', 'right');
    const buy = { x: rect.x + rect.w - 44, y: rect.y + 6, w: 34, h: 28 };
    rects.buy[key] = buy;
    ctx.fillStyle = world.coins >= crop.seedPrice ? '#2f7fc1' : '#b9b2a4';
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 6);
    ctx.fill();
    text(ctx, `+${crop.seedPrice}`, buy.x + buy.w / 2, buy.y + 19, 12, '#ffffff', '700', 'center');
    cy += 46;
  }
  cy += 2;

  // Harvest basket.
  text(ctx, 'HARVEST BASKET', x + 16, cy + 20, 13, '#4a4238', '700');
  cy += 28;
  const basket = CROP_KEYS.map((key) => `${CROPS[key].name} x${world.harvest[key]}`).join('   ');
  text(ctx, basket, x + 16, cy + 16, 14, '#3a332a', '600');
  text(ctx, `Total picked: ${totalHarvest(world)}`, x + 16, cy + 38, 12, '#8a7f6d');
  cy += 52;

  // Goal + end day.
  const progress = Math.min(1, world.coins / GOAL_COINS);
  text(ctx, `GOAL: ${GOAL_COINS} coins by Day ${TOTAL_DAYS}`, x + 16, cy + 18, 13, '#4a4238', '700');
  cy += 26;
  ctx.fillStyle = '#e8e2d2';
  roundRect(ctx, x + 16, cy, width - 32, 14, 7);
  ctx.fill();
  ctx.fillStyle = world.coins >= GOAL_COINS ? '#7ec850' : '#f2b705';
  roundRect(ctx, x + 16, cy, (width - 32) * progress, 14, 7);
  ctx.fill();
  text(ctx, `${world.coins} / ${GOAL_COINS}`, x + width - 16, cy + 12, 12, '#3a332a', '700', 'right');
  cy += 30;
  const endRect = { x: x + 16, y: cy, w: width - 32, h: 40 };
  rects.endDay = endRect;
  ctx.fillStyle = world.over ? '#b9b2a4' : '#e2574c';
  roundRect(ctx, endRect.x, endRect.y, endRect.w, endRect.h, 9);
  ctx.fill();
  text(ctx, world.over ? 'Season over — press R to play again' : 'End Day  (N)', endRect.x + endRect.w / 2, endRect.y + 26, 15, '#ffffff', '700', 'center');
  sidebarRects = rects;
}

/** The whole frame. `screen` may force the title / game-over overlay. */
export function drawWorld(ctx, world, time, screen = SCREEN_PLAY) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  // Sky-to-grass backdrop.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, world.weather === 'rain' ? '#b8c9d6' : '#bfe3f2');
  sky.addColorStop(0.12, '#dff0d8');
  sky.addColorStop(1, '#cfe8b8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Top bar: title, coins, season.
  ctx.fillStyle = '#fffdf6';
  ctx.fillRect(TOPBAR.x, TOPBAR.y, TOPBAR.width, TOPBAR.height);
  ctx.fillStyle = '#7ec850';
  ctx.fillRect(0, TOPBAR.height - 4, TOPBAR.width, 4);
  text(ctx, '🌻 Sunny Plot', 24, 40, 26, '#3a332a', '800');
  const season = seasonOf(world.day);
  text(ctx, `${season.name} · Day ${world.day}`, 250, 38, 17, '#6b6156', '600');
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.arc(560, 30, 13, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, '◉', 552, 36, 16, '#b8860b', '700');
  text(ctx, `${world.coins} coins`, 582, 38, 20, '#3a332a', '800');
  text(ctx, world.weather === 'rain' ? '☂ Rain today' : '☀ Sunny', 1180, 38, 16, '#6b6156', '600', 'right');

  drawCalendar(ctx, world);

  // Garden beds.
  for (let bed = 0; bed < 4; bed += 1) {
    for (let plot = 0; plot < 4; plot += 1) {
      const rect = plotRect(bed, plot);
      const state = world.plots[bed * 4 + plot];
      const hovered = world.hover.bed === bed && world.hover.plot === plot;
      const wet = state.water > 0 || world.rained;
      ctx.fillStyle = wet ? '#6b4a2f' : '#8a6a44';
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
      ctx.fill();
      // Furrows.
      ctx.strokeStyle = wet ? 'rgba(0,0,0,0.22)' : 'rgba(0,0,0,0.14)';
      ctx.lineWidth = 3;
      for (let f = 1; f <= 3; f += 1) {
        ctx.beginPath();
        ctx.moveTo(rect.x + 12, rect.y + (rect.h / 4) * f);
        ctx.lineTo(rect.x + rect.w - 12, rect.y + (rect.h / 4) * f);
        ctx.stroke();
      }
      if (hovered) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
        ctx.stroke();
      }
      const cx = rect.x + rect.w / 2;
      const baseY = rect.y + rect.h - 18;
      if (state.weed) drawWeed(ctx, cx - 40, baseY, 60, time);
      if (state.crop) {
        drawCrop(ctx, state.crop, growthStage(state), cx, baseY, 94, state.withered, time);
        if (state.bug) drawBug(ctx, cx + 26, baseY - 52, time);
        if (wet) {
          ctx.fillStyle = 'rgba(90, 160, 255, 0.35)';
          ctx.beginPath();
          ctx.arc(rect.x + rect.w - 18, rect.y + 16, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (!state.weed) {
        text(ctx, '+', cx, baseY - 8, 30, 'rgba(255,255,255,0.35)', '700', 'center');
      }
      // Sparkle when a harvest just happened here.
      for (const spark of world.sparkles) {
        if (spark.bed === bed && spark.plot === plot) {
          ctx.globalAlpha = Math.max(0, spark.life);
          text(ctx, '✦', cx, baseY - 60, 28, '#ffd700', '700', 'center');
          ctx.globalAlpha = 1;
        }
      }
    }
  }

  // Water droplets in flight.
  ctx.fillStyle = '#5aa0ff';
  for (const drop of world.droplets) {
    ctx.beginPath();
    ctx.ellipse(drop.x, drop.y, 3, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawGardener(ctx, world, time);
  drawSidebar(ctx, world);

  // Bottom hint bar.
  ctx.fillStyle = 'rgba(255, 253, 246, 0.92)';
  ctx.fillRect(BOTTOMBAR.x, BOTTOMBAR.y, BOTTOMBAR.width, BOTTOMBAR.height);
  const tool = TOOLS[world.gardener.tool];
  text(ctx, world.message, 24, BOTTOMBAR.y + 28, 15, '#3a332a', '600');
  text(ctx, 'Arrows/WASD move · Space use tool · 1-4 seeds · 5 water · 6 harvest · 7 weed · N end day · M mute', 1256, BOTTOMBAR.y + 28, 12, '#8a7f6d', '500', 'right');

  if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
    ctx.fillStyle = 'rgba(30, 40, 25, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    const panel = { x: 340, y: 200, w: 600, h: 380 };
    ctx.fillStyle = '#fffdf6';
    roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 16);
    ctx.fill();
    ctx.strokeStyle = '#7ec850';
    ctx.lineWidth = 3;
    ctx.stroke();
    if (screen === SCREEN_TITLE) {
      text(ctx, '🌻 Sunny Plot', panel.x + panel.w / 2, panel.y + 70, 44, '#3a332a', '800', 'center');
      text(ctx, 'Grow a garden through four seasons.', panel.x + panel.w / 2, panel.y + 112, 18, '#6b6156', '600', 'center');
      text(ctx, 'Plant seeds · Water them daily · Harvest ripe crops', panel.x + panel.w / 2, panel.y + 156, 17, '#3a332a', '600', 'center');
      text(ctx, 'Pull weeds, squash aphids, and mind the seasons —', panel.x + panel.w / 2, panel.y + 186, 17, '#3a332a', '600', 'center');
      text(ctx, 'each crop grows fastest in its favourite season.', panel.x + panel.w / 2, panel.y + 214, 17, '#3a332a', '600', 'center');
      text(ctx, `Goal: earn ${GOAL_COINS} coins by Day ${TOTAL_DAYS}.`, panel.x + panel.w / 2, panel.y + 258, 18, '#e2574c', '700', 'center');
      text(ctx, 'Click a plot or press Space to start', panel.x + panel.w / 2, panel.y + 316, 16, '#2f7fc1', '700', 'center');
    } else {
      text(ctx, world.won ? '🏆 Harvest Hero!' : 'Season Complete', panel.x + panel.w / 2, panel.y + 70, 40, '#3a332a', '800', 'center');
      text(ctx, world.won ? `You earned ${world.coins} coins — goal beaten!` : `You earned ${world.coins} coins — goal was ${GOAL_COINS}.`, panel.x + panel.w / 2, panel.y + 116, 18, '#6b6156', '600', 'center');
      text(ctx, `Planted ${world.stats.planted} · Watered ${world.stats.watered} · Harvested ${world.stats.harvested}`, panel.x + panel.w / 2, panel.y + 168, 17, '#3a332a', '600', 'center');
      text(ctx, `Sold for ${world.stats.earned} coins · Weeded ${world.stats.weeded}`, panel.x + panel.w / 2, panel.y + 198, 17, '#3a332a', '600', 'center');
      const basket = CROP_KEYS.map((key) => `${CROPS[key].name} x${world.harvest[key]}`).join('   ');
      text(ctx, `Basket: ${basket}`, panel.x + panel.w / 2, panel.y + 240, 16, '#3a332a', '600', 'center');
      text(ctx, 'Press R or click to play again', panel.x + panel.w / 2, panel.y + 316, 16, '#2f7fc1', '700', 'center');
    }
  }
}
