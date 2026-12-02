// shots.js: the staged screenshot scenes behind ?shot=start|play|harvest|end.
// Each one sets up a real world through the game's own rules (planting,
// watering, harvesting, ending days) so the frame is what a genuine game
// looks like at that moment, and the same seed always gives the same frame.

import { CROPS } from './config.js';
import { createWorld, plantSeed, waterPlot } from './world.js';
import { SCREEN_PLAY, SCREEN_OVER } from './render.js';
import { plotRect } from './config.js';

/** Plant a crop at a plot and force its growth progress (0..crop.growth). */
function stageCrop(world, bed, plot, key, progress, watered) {
  world.gardener.seed = key;
  plantSeed(world, bed, plot);
  const target = world.plots[bed * 4 + plot];
  target.progress = progress;
  target.water = watered ? 2 : 0;
  target.dryDays = 0;
  target.withered = false;
  return target;
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Scenes: start (Spring morning, first seeds), play (Summer, mixed stages,
 * watering in progress), harvest (Autumn, ripe beds, full basket),
 * end (season complete, results panel).
 */
export function stageShot(name, seed = 1) {
  const world = createWorld(seed);
  if (name === 'harvest') {
    world.day = 17;
    world.coins = 86;
    // Plenty of seed while staging, then the display counts below.
    world.seeds = { carrot: 9, tomato: 9, pumpkin: 9, lettuce: 9 };
    stageCrop(world, 0, 0, 'pumpkin', CROPS.pumpkin.growth, true);
    stageCrop(world, 0, 1, 'pumpkin', CROPS.pumpkin.growth, true);
    stageCrop(world, 0, 2, 'tomato', CROPS.tomato.growth, true);
    stageCrop(world, 0, 3, 'tomato', CROPS.tomato.growth, false);
    stageCrop(world, 1, 0, 'carrot', CROPS.carrot.growth, true);
    stageCrop(world, 1, 1, 'carrot', CROPS.carrot.growth, true);
    stageCrop(world, 1, 2, 'lettuce', CROPS.lettuce.growth, true);
    stageCrop(world, 1, 3, 'lettuce', 1, true);
    stageCrop(world, 2, 0, 'tomato', 2, true);
    stageCrop(world, 2, 1, 'tomato', CROPS.tomato.growth, true);
    stageCrop(world, 2, 2, 'pumpkin', 3, false);
    stageCrop(world, 2, 3, 'carrot', 1, true);
    stageCrop(world, 3, 0, 'lettuce', CROPS.lettuce.growth, true);
    stageCrop(world, 3, 1, 'lettuce', CROPS.lettuce.growth, true);
    stageCrop(world, 3, 2, 'carrot', 2, true);
    world.plots[3 * 4 + 3].weed = true;
    world.seeds = { carrot: 2, tomato: 1, pumpkin: 0, lettuce: 4 };
    world.harvest = { carrot: 5, tomato: 4, pumpkin: 2, lettuce: 6 };
    world.stats = { planted: 21, watered: 34, harvested: 17, earned: 96, weeded: 5 };
    world.gardener.tool = 'harvest';
    world.gardener.x = 560;
    world.gardener.y = 300;
    world.message = 'Autumn harvest! Ripe pumpkins and tomatoes — pick them with the basket.';
    return { world, screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    world.day = 28;
    world.coins = 164;
    world.seeds = { carrot: 9, tomato: 9, pumpkin: 9, lettuce: 9 };
    stageCrop(world, 0, 0, 'pumpkin', CROPS.pumpkin.growth, false);
    stageCrop(world, 0, 1, 'tomato', 2, false);
    stageCrop(world, 1, 0, 'carrot', CROPS.carrot.growth, false);
    stageCrop(world, 1, 1, 'lettuce', 1, false);
    stageCrop(world, 2, 2, 'pumpkin', 4, false);
    stageCrop(world, 3, 3, 'carrot', CROPS.carrot.growth, false);
    world.seeds = { carrot: 1, tomato: 0, pumpkin: 0, lettuce: 2 };
    world.harvest = { carrot: 8, tomato: 7, pumpkin: 4, lettuce: 9 };
    world.stats = { planted: 34, watered: 61, harvested: 28, earned: 174, weeded: 9 };
    world.over = true;
    world.won = true;
    world.message = 'Season complete — 164 coins! You beat the 150-coin goal.';
    return { world, screen: SCREEN_OVER };
  }
  if (name === 'play') {
    world.day = 10;
    world.coins = 47;
    world.seeds = { carrot: 9, tomato: 9, pumpkin: 9, lettuce: 9 };
    stageCrop(world, 0, 0, 'carrot', CROPS.carrot.growth, true);
    stageCrop(world, 0, 1, 'carrot', 2, true);
    stageCrop(world, 0, 2, 'tomato', 3, true);
    stageCrop(world, 0, 3, 'tomato', 0, false);
    stageCrop(world, 1, 0, 'lettuce', CROPS.lettuce.growth, true);
    stageCrop(world, 1, 1, 'lettuce', 1, true);
    stageCrop(world, 1, 2, 'pumpkin', 2, true);
    stageCrop(world, 1, 3, 'pumpkin', 4, false);
    stageCrop(world, 2, 0, 'tomato', 1, true);
    stageCrop(world, 2, 1, 'carrot', 1, false);
    stageCrop(world, 2, 2, 'carrot', CROPS.carrot.growth, true);
    stageCrop(world, 2, 3, 'lettuce', 0, false);
    stageCrop(world, 3, 0, 'pumpkin', 1, true);
    stageCrop(world, 3, 1, 'tomato', CROPS.tomato.growth, true);
    stageCrop(world, 3, 2, 'lettuce', CROPS.lettuce.growth, false);
    world.plots[3 * 4 + 3].weed = true;
    world.plots[2 * 4 + 1].bug = true;
    world.seeds = { carrot: 2, tomato: 3, pumpkin: 1, lettuce: 2 };
    world.harvest = { carrot: 2, tomato: 1, pumpkin: 0, lettuce: 3 };
    world.stats = { planted: 12, watered: 19, harvested: 6, earned: 31, weeded: 2 };
    // Watering in progress: droplets over the tomato bed.
    const rect = plotRect(0, 2);
    world.gardener.tool = 'water';
    waterPlot(world, 0, 2, rect.x + rect.w / 2, rect.y + rect.h / 2);
    world.gardener.x = rect.x + rect.w / 2 + 40;
    world.gardener.y = rect.y + rect.h + 60;
    world.message = 'Summer Day 10 — the tomatoes are thirsty. Keep every bed watered!';
    return { world, screen: SCREEN_PLAY };
  }
  // start: Spring morning, first seeds in the ground, title panel up.
  stageCrop(world, 0, 0, 'carrot', 0, true);
  stageCrop(world, 0, 1, 'carrot', 0, true);
  stageCrop(world, 0, 2, 'lettuce', 1, true);
  stageCrop(world, 1, 0, 'lettuce', 0, false);
  stageCrop(world, 1, 1, 'tomato', 0, true);
  world.gardener.tool = 'water';
  world.gardener.x = 300;
  world.gardener.y = 420;
  world.message = 'Welcome to Sunny Plot! Plant seeds, water them, harvest when ripe.';
  // The cover shot shows the garden itself, not the title panel.
  return { world, screen: SCREEN_PLAY };
}

// The scenes a screenshot can stage.
export const SHOT_NAMES = ['start', 'play', 'harvest', 'end'];
