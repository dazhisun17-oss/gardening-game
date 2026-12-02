// Sunny Plot — a gardening game for the make.fun best-gardening-game bounty.
// config.js: every tuning number, crop, season and layout constant in one place,
// so the world, the renderer and the input handler all agree on the same board.

export const VIEW = { width: 1280, height: 800 };

export const SEASONS = [
  { name: 'Spring', color: '#7ec850', light: '#e8f7dd', days: 7 },
  { name: 'Summer', color: '#f2b705', light: '#fdf3cf', days: 7 },
  { name: 'Autumn', color: '#e07b39', light: '#fdeeda', days: 7 },
  { name: 'Winter', color: '#7fb3d5', light: '#e2eef7', days: 7 },
];
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;
export const GOAL_COINS = 150;
export const START_COINS = 30;

export const CROPS = {
  carrot: {
    key: 'carrot', name: 'Carrot', seedPrice: 2, sellPrice: 5,
    growth: 3, favourite: 'Spring',
    leaf: '#3f9e4d', fruit: '#e8734a',
    blurb: 'Quick and hardy. Loves Spring.',
  },
  tomato: {
    key: 'tomato', name: 'Tomato', seedPrice: 3, sellPrice: 8,
    growth: 4, favourite: 'Summer',
    leaf: '#2f8f3a', fruit: '#e23b2e',
    blurb: 'Sun-hungry. Loves Summer.',
  },
  pumpkin: {
    key: 'pumpkin', name: 'Pumpkin', seedPrice: 4, sellPrice: 12,
    growth: 5, favourite: 'Autumn',
    leaf: '#4c9a3f', fruit: '#ef8f1f',
    blurb: 'Big and slow. Loves Autumn.',
  },
  lettuce: {
    key: 'lettuce', name: 'Lettuce', seedPrice: 2, sellPrice: 4,
    growth: 2, favourite: 'Spring',
    leaf: '#69b455', fruit: '#8fd07a',
    blurb: 'Fastest crop. Any season.',
  },
};
export const CROP_KEYS = ['carrot', 'tomato', 'pumpkin', 'lettuce'];

export const TOOLS = {
  seed: { key: 'seed', name: 'Seeds', hint: 'Click a plot to plant the chosen seed' },
  water: { key: 'water', name: 'Watering can', hint: 'Click a plot to water it (crops only grow when watered)' },
  harvest: { key: 'harvest', name: 'Harvest basket', hint: 'Click a ripe crop to pick it and sell it' },
  weed: { key: 'weed', name: 'Weeding fork', hint: 'Click a weed or a bug to clear it' },
};
export const TOOL_KEYS = ['seed', 'water', 'harvest', 'weed'];

// Board geometry (shared by render.js and input.js).
export const GARDEN = { x: 24, y: 118, width: 856, height: 576 };
export const BEDS = 4;
export const PLOTS_PER_BED = 4;
export const BED_GAP = 14;
export const PLOT_GAP = 12;
export const SIDEBAR = { x: 900, y: 118, width: 356, height: 576 };
export const TOPBAR = { x: 0, y: 0, width: 1280, height: 62 };
export const CALENDAR = { x: 24, y: 70, width: 1232, height: 38 };
export const BOTTOMBAR = { x: 0, y: 756, width: 1280, height: 44 };

/** Pixel rect of one plot, bed 0-3, plot 0-3. */
export function plotRect(bed, plot) {
  const plotW = (GARDEN.width - (PLOTS_PER_BED - 1) * PLOT_GAP) / PLOTS_PER_BED;
  const plotH = (GARDEN.height - (BEDS - 1) * BED_GAP) / BEDS;
  return {
    x: GARDEN.x + plot * (plotW + PLOT_GAP),
    y: GARDEN.y + bed * (plotH + BED_GAP),
    w: plotW,
    h: plotH,
  };
}

/** Which season a day (1-based) falls in. */
export function seasonOf(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return { ...SEASONS[index], index, dayInSeason: day - index * DAYS_PER_SEASON };
}
