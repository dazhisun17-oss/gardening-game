// input.js: keyboard and mouse for Sunny Plot. The mouse clicks plots and
// sidebar buttons; the keyboard walks the gardener, picks tools and ends days.

import { GARDEN, SIDEBAR, CROP_KEYS, TOOLS, TOOL_KEYS, plotRect } from './config.js';
import { nearestPlot, useTool, buySeed, endDay } from './world.js';

export const KEY_SPEED = 340;

/**
 * Wire up the canvas. `hooks` gives the game its live pieces:
 * world, onAction (redraw / sound after a tool use), sidebar hit areas
 * (computed by render.js each frame: {tool: rect, seed: rect, buy: rect,
 * endDay: rect}) and a getSidebar() that returns the latest ones.
 */
export function attachInput(canvas, world, hooks) {
  const keys = new Set();
  const state = { mouse: { x: 0, y: 0, inside: false } };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function plotFromPoint(point) {
    for (let bed = 0; bed < 4; bed += 1) {
      for (let plot = 0; plot < 4; plot += 1) {
        const r = plotRect(bed, plot);
        if (point.x >= r.x && point.x <= r.x + r.w && point.y >= r.y && point.y <= r.y + r.h) {
          return { bed, plot, cx: r.x + r.w / 2, cy: r.y + r.h / 2 };
        }
      }
    }
    return null;
  }

  function inRect(point, rect) {
    return !!rect && point.x >= rect.x && point.x <= rect.x + rect.w
      && point.y >= rect.y && point.y <= rect.y + rect.h;
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(event);
    state.mouse = { x: point.x, y: point.y, inside: true };
    const hit = plotFromPoint(point);
    world.hover = hit ? { bed: hit.bed, plot: hit.plot } : { bed: -1, plot: -1 };
  });
  canvas.addEventListener('mouseleave', () => {
    state.mouse.inside = false;
    world.hover = { bed: -1, plot: -1 };
  });

  canvas.addEventListener('click', (event) => {
    if (world.over) {
      hooks.onRestart();
      return;
    }
    const point = canvasPoint(event);
    const sidebar = hooks.getSidebar();
    if (sidebar) {
      for (const tool of TOOL_KEYS) {
        if (inRect(point, sidebar.tools[tool])) {
          world.gardener.tool = tool;
          world.message = `${TOOLS[tool].name}: ${TOOLS[tool].hint}`;
          hooks.onAction('select');
          return;
        }
      }
      for (const key of CROP_KEYS) {
        if (inRect(point, sidebar.buy[key])) {
          buySeed(world, key);
          hooks.onAction('coin');
          return;
        }
        if (inRect(point, sidebar.seeds[key])) {
          world.gardener.seed = key;
          world.gardener.tool = 'seed';
          world.message = `Planting ${key}. Click a plot to sow.`;
          hooks.onAction('select');
          return;
        }
      }
      if (inRect(point, sidebar.endDay)) {
        endDay(world);
        hooks.onAction('day');
        return;
      }
    }
    const hit = plotFromPoint(point);
    if (hit) {
      useTool(world, hit.bed, hit.plot, hit.cx, hit.cy);
      hooks.onAction(world.gardener.tool);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    keys.add(key);
    if (world.over) {
      if (key === 'r' || key === 'enter' || key === ' ') hooks.onRestart();
      return;
    }
    if (key === '1' || key === '2' || key === '3' || key === '4') {
      world.gardener.seed = CROP_KEYS[Number(key) - 1];
      world.gardener.tool = 'seed';
      world.message = `Planting ${world.gardener.seed}. Click a plot, or walk to one and press Space.`;
      hooks.onAction('select');
    } else if (key === '5' || key === 'w') {
      world.gardener.tool = 'water';
      world.message = TOOLS.water.hint;
      hooks.onAction('select');
    } else if (key === '6' || key === 'e') {
      world.gardener.tool = 'harvest';
      world.message = TOOLS.harvest.hint;
      hooks.onAction('select');
    } else if (key === '7' || key === 'q') {
      world.gardener.tool = 'weed';
      world.message = TOOLS.weed.hint;
      hooks.onAction('select');
    } else if (key === 'n') {
      endDay(world);
      hooks.onAction('day');
    } else if (key === 'm') {
      world.muted = !world.muted;
      world.message = world.muted ? 'Sound off.' : 'Sound on.';
    } else if (key === ' ') {
      const near = nearestPlot(world, world.gardener.x, world.gardener.y);
      if (near) {
        useTool(world, near.bed, near.plot, near.x, near.y);
        hooks.onAction(world.gardener.tool);
      }
    }
  });
  window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
  window.addEventListener('blur', () => keys.clear());

  /** Move the gardener from the held keys; call once per frame. */
  function stepMovement(dt) {
    if (world.over) return;
    let dx = 0;
    let dy = 0;
    if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
    if (keys.has('arrowright') || keys.has('d')) dx += 1;
    if (keys.has('arrowup')) dy -= 1;
    if (keys.has('arrowdown') || keys.has('s')) dy += 1;
    const gardener = world.gardener;
    gardener.walking = dx !== 0 || dy !== 0;
    if (!gardener.walking) return;
    if (dx !== 0) gardener.facing = dx;
    const length = Math.hypot(dx, dy);
    gardener.x = Math.min(GARDEN.x + GARDEN.width - 14, Math.max(GARDEN.x + 14, gardener.x + (dx / length) * KEY_SPEED * dt));
    gardener.y = Math.min(GARDEN.y + GARDEN.height - 10, Math.max(GARDEN.y + 10, gardener.y + (dy / length) * KEY_SPEED * dt));
  }

  return { keys, state, stepMovement };
}
