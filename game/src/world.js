// world.js: the garden itself — plots, crops, water, weeds, bugs, seasons,
// the day cycle and the shop. No drawing here; render.js reads this state.

import {
  BEDS, PLOTS_PER_BED, CROPS, CROP_KEYS, TOTAL_DAYS, START_COINS,
  GOAL_COINS, seasonOf, plotRect,
} from './config.js';
import { mulberry32 } from './random.js';

export const STAGE_SEED = 1;
export const STAGE_SPROUT = 2;
export const STAGE_GROWING = 3;
export const STAGE_MATURE = 4;

/** A fresh empty plot. */
export function freshPlot() {
  return { crop: null, progress: 0, water: 0, weed: false, bug: false, withered: false, dryDays: 0 };
}

/** Growth stage (0 = bare soil) from a plot's crop and progress. */
export function growthStage(plot) {
  if (!plot.crop) return 0;
  if (plot.withered) return STAGE_GROWING;
  const crop = CROPS[plot.crop];
  if (plot.progress <= 0) return STAGE_SEED;
  if (plot.progress >= crop.growth) return STAGE_MATURE;
  return STAGE_SPROUT + Math.floor((plot.progress / crop.growth) * 2);
}

/** A fresh game. `seed` fixes the overnight dice (rain, weeds, bugs). */
export function createWorld(seed = 1) {
  const world = {
    seed,
    rng: mulberry32(seed),
    day: 1,
    coins: START_COINS,
    seeds: { carrot: 3, tomato: 2, pumpkin: 1, lettuce: 3 },
    harvest: { carrot: 0, tomato: 0, pumpkin: 0, lettuce: 0 },
    plots: [],
    gardener: { x: 120, y: 660, facing: 1, walking: false, tool: 'water', seed: 'carrot' },
    hover: { bed: -1, plot: -1 },
    weather: 'sun',
    rained: false,
    message: 'Welcome to Sunny Plot! Plant seeds, water them, harvest when ripe.',
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, weeded: 0 },
    over: false,
    won: false,
    droplets: [],
    sparkles: [],
    muted: false,
  };
  for (let i = 0; i < BEDS * PLOTS_PER_BED; i += 1) world.plots.push(freshPlot());
  return world;
}

/** Reset an existing world object in place (same object, fresh game). */
export function resetWorld(world, seed = 1) {
  const fresh = createWorld(seed);
  for (const key of Object.keys(fresh)) world[key] = fresh[key];
  return world;
}

export function plotAt(world, bed, plot) {
  if (bed < 0 || bed >= BEDS || plot < 0 || plot >= PLOTS_PER_BED) return null;
  return world.plots[bed * PLOTS_PER_BED + plot];
}

export function seasonName(world) {
  return seasonOf(world.day).name;
}

/** Coins earned so far from selling harvests. */
export function totalHarvest(world) {
  return CROP_KEYS.reduce((sum, key) => sum + world.harvest[key], 0);
}

/** Plant the gardener's chosen seed on a plot. Returns a message. */
export function plantSeed(world, bed, plot) {
  const target = plotAt(world, bed, plot);
  if (!target) return null;
  if (target.weed) return 'Pull the weed first (weeding fork).';
  if (target.crop) return 'Something already grows here.';
  const key = world.gardener.seed;
  if (world.seeds[key] <= 0) return `No ${CROPS[key].name} seeds left — buy more in the shop.`;
  world.seeds[key] -= 1;
  target.crop = key;
  target.progress = 0;
  target.withered = false;
  target.dryDays = 0;
  world.stats.planted += 1;
  return `Planted ${CROPS[key].name}. Water it!`;
}

/** Water a plot: soil stays wet for the day. Returns a message. */
export function waterPlot(world, bed, plot, px, py) {
  const target = plotAt(world, bed, plot);
  if (!target) return null;
  if (!target.crop && !target.weed) return 'Nothing to water here — plant a seed first.';
  target.water = 2;
  target.dryDays = 0;
  if (target.withered) target.withered = false;
  world.stats.watered += 1;
  for (let i = 0; i < 10; i += 1) {
    world.droplets.push({
      x: px + (world.rng() - 0.5) * 60, y: py - 30 - world.rng() * 30,
      vy: 160 + world.rng() * 120, life: 0.7 + world.rng() * 0.3,
    });
  }
  return target.crop ? `Watered the ${CROPS[target.crop].name}.` : 'Watered the soil.';
}

/** Harvest a ripe crop (or squash a bug / clear a weed with the right tool). */
export function harvestPlot(world, bed, plot) {
  const target = plotAt(world, bed, plot);
  if (!target) return null;
  if (!target.crop) return 'Nothing ripe here.';
  if (growthStage(target) !== STAGE_MATURE) {
    return `The ${CROPS[target.crop].name} is not ripe yet — keep watering it.`;
  }
  const crop = CROPS[target.crop];
  world.harvest[target.crop] += 1;
  world.coins += crop.sellPrice;
  world.stats.harvested += 1;
  world.stats.earned += crop.sellPrice;
  world.sparkles.push({ bed, plot, life: 1 });
  const msg = `Harvested ${crop.name} — sold for ${crop.sellPrice} coins!`;
  target.crop = null;
  target.progress = 0;
  target.water = 0;
  target.bug = false;
  return msg;
}

/** Pull a weed or squash a bug. */
export function weedPlot(world, bed, plot) {
  const target = plotAt(world, bed, plot);
  if (!target) return null;
  if (target.bug) {
    target.bug = false;
    world.stats.weeded += 1;
    return 'Squashed the aphid — the crop can breathe again.';
  }
  if (target.weed) {
    target.weed = false;
    world.stats.weeded += 1;
    return 'Weed pulled. The bed is clear.';
  }
  if (target.withered) {
    target.crop = null;
    target.progress = 0;
    target.withered = false;
    return 'Cleared the withered plant.';
  }
  return 'Nothing to weed here.';
}

/** Apply the gardener's current tool to a plot. */
export function useTool(world, bed, plot, px, py) {
  const tool = world.gardener.tool;
  let message = null;
  if (tool === 'seed') message = plantSeed(world, bed, plot);
  else if (tool === 'water') message = waterPlot(world, bed, plot, px, py);
  else if (tool === 'harvest') message = harvestPlot(world, bed, plot);
  else if (tool === 'weed') message = weedPlot(world, bed, plot);
  if (message) world.message = message;
  return message;
}

/** Buy one seed packet of a crop. */
export function buySeed(world, key) {
  const crop = CROPS[key];
  if (world.coins < crop.seedPrice) {
    world.message = `Not enough coins for ${crop.name} seeds (${crop.seedPrice}).`;
    return false;
  }
  world.coins -= crop.seedPrice;
  world.seeds[key] += 1;
  world.message = `Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`;
  return true;
}

/**
 * End the day: crops grow if watered, dry crops suffer, weeds and bugs may
 * appear, it may rain, and the season may turn. Returns the overnight report.
 */
export function endDay(world) {
  if (world.over) return world.message;
  const season = seasonOf(world.day);
  const notes = [];
  world.rained = world.rng() < 0.25;
  world.weather = world.rained ? 'rain' : 'sun';
  if (world.rained) notes.push('Rain fell overnight — every bed is watered.');

  for (const plot of world.plots) {
    if (plot.crop && !plot.withered) {
      const crop = CROPS[plot.crop];
      const watered = plot.water > 0 || world.rained;
      if (watered) {
        // A crop in its favourite season grows twice as fast.
        plot.progress += season.name === crop.favourite || crop.key === 'lettuce' ? 2 : 1;
        if (plot.progress > crop.growth) plot.progress = crop.growth;
        plot.dryDays = 0;
      } else {
        plot.dryDays += 1;
        if (plot.dryDays >= 2 && plot.progress > 0 && plot.progress < crop.growth) {
          plot.withered = true;
          notes.push(`A ${crop.name} withered from thirst — water it to revive it.`);
        }
      }
      plot.water = world.rained ? 2 : Math.max(0, plot.water - 1);
    } else if (!plot.crop && !plot.weed && world.rng() < 0.16) {
      plot.weed = true;
      notes.push('Weeds sprouted in an empty bed.');
    }
    if (plot.crop && !plot.bug && plot.progress > 0 && plot.progress < CROPS[plot.crop].growth && world.rng() < 0.12) {
      plot.bug = true;
      notes.push(`Aphids found a ${CROPS[plot.crop].name}! Weed them off.`);
    }
  }

  world.day += 1;
  if (world.day > TOTAL_DAYS) {
    world.over = true;
    world.won = world.coins >= GOAL_COINS;
    world.day = TOTAL_DAYS;
    notes.push(world.won
      ? `Season complete — ${world.coins} coins! You beat the ${GOAL_COINS}-coin goal.`
      : `Season complete — ${world.coins} coins, short of the ${GOAL_COINS}-coin goal.`);
  } else {
    const next = seasonOf(world.day);
    if (next.name !== season.name) notes.push(`A new season begins: ${next.name}!`);
  }
  const ripe = world.plots.filter((p) => p.crop && growthStage(p) === STAGE_MATURE).length;
  if (ripe > 0) notes.push(`${ripe} crop${ripe > 1 ? 's' : ''} ripe and ready to harvest.`);
  world.message = notes.length > 0 ? notes.join(' ') : `Day ${world.day} dawns over Sunny Plot.`;
  return world.message;
}

/** Advance droplet / sparkle animations by dt seconds. */
export function stepEffects(world, dt) {
  for (const drop of world.droplets) {
    drop.y += drop.vy * dt;
    drop.life -= dt;
  }
  world.droplets = world.droplets.filter((d) => d.life > 0);
  for (const spark of world.sparkles) spark.life -= dt * 0.8;
  world.sparkles = world.sparkles.filter((s) => s.life > 0);
}

/** Nearest plot centre to a pixel point (for keyboard play). */
export function nearestPlot(world, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (let bed = 0; bed < BEDS; bed += 1) {
    for (let plot = 0; plot < PLOTS_PER_BED; plot += 1) {
      const rect = plotRect(bed, plot);
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2;
      const distance = Math.hypot(cx - x, cy - y);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = { bed, plot, x: cx, y: cy };
      }
    }
  }
  return best;
}
