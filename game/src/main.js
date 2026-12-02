// main.js: the game loop. A normal run plays live; ?shot=start|play|harvest|end
// stages one screenshot scene and stops, and ?seed=N fixes the overnight dice.

import { VIEW } from './config.js';
import { createWorld, resetWorld, stepEffects } from './world.js';
import { drawWorld, getSidebarRects, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { attachInput } from './input.js';
import { playSound } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shotName = params.get('shot');

let world;
let screen = SCREEN_PLAY;
let staged = false;

if (shotName) {
  const stagedShot = stageShot(shotName, seed);
  world = stagedShot.world;
  screen = stagedShot.screen;
  staged = true;
} else {
  world = createWorld(seed);
  screen = SCREEN_TITLE;
}

const input = attachInput(canvas, world, {
  getSidebar: () => getSidebarRects(),
  onAction: (name) => {
    playSound(name, world.muted);
    if (world.over) screen = 'over';
  },
  onRestart: () => {
    resetWorld(world, seed);
    screen = SCREEN_TITLE;
  },
});

let last = performance.now();
let shown = false;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const time = now / 1000;
  if (!staged) {
    input.stepMovement(dt);
    stepEffects(world, dt);
    if (world.over) screen = 'over';
    else if (screen === 'title' && world.stats.planted > 0) screen = SCREEN_PLAY;
  } else {
    stepEffects(world, 0.016);
  }
  drawWorld(ctx, world, time, screen);
  status.textContent = `Sunny Plot, day ${world.day}. ${world.message} Coins: ${world.coins}.`;
  if (staged && !shown) {
    shown = true;
    window.__shotReady = true;
  }
  if (!staged) requestAnimationFrame(frame);
  else if (world.droplets.length > 0) requestAnimationFrame(frame);
  else window.__shotReady = true;
}

drawWorld(ctx, world, 0, screen);
window.__shotReady = staged;
requestAnimationFrame(frame);
