// Sproutvale Garden — bootstrap, game state and the main loop.
// A complete gardening game: plant seeds, water them with the can, harvest
// ripe crops, sell them, and beat the 500-coin goal before the 28-day year ends.
import { createGarden, plantSeed, waterPlot, harvestPlot, clearPlot, advanceDay, readyCount } from './garden.js';
import { createInventory, buySeed, addHarvest, sellHarvest } from './inventory.js';
import { CROP_ORDER } from './crops.js';
import { TOTAL_DAYS, seasonOfDay } from './seasons.js';
import { drawGame, STAGE_W, STAGE_H } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { playPlant, playWater, playHarvest, playCoin, playError, playDay, setMuted, isMuted } from './audio.js';

const GOAL_COINS = 500;

/** Small seeded RNG so forecasts are stable per seed. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createState(seed) {
  const rng = mulberry32(seed);
  const forecast = {};
  for (let d = 1; d <= TOTAL_DAYS; d++) forecast[d] = rng() < 0.25 ? 'rain' : 'sunny';
  return {
    day: 1,
    weather: forecast[1],
    forecast,
    garden: createGarden(),
    inventory: createInventory(),
    can: { water: 10, max: 10 },
    tool: 'water',
    selectedSeed: 'radish',
    message: 'Welcome to Sproutvale! Pick a seed, plant it, and keep it watered.',
    muted: false,
    over: false,
    won: false,
    totalHarvested: 0,
    lastWater: null,
  };
}

function refillCan(state) {
  if (state.can.water >= state.can.max) {
    state.message = 'The can is already full.';
    return;
  }
  state.can.water = state.can.max;
  state.message = 'Can refilled at the pond. 💧';
}

function endDay(state) {
  if (state.over) return;
  const reports = advanceDay(state.garden, state.day, state.weather);
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.over = true;
    state.won = state.inventory.coins >= GOAL_COINS;
    state.message = state.won ? 'You did it — Harvest Master!' : 'The year is over.';
    playDay();
    return;
  }
  state.weather = state.forecast[state.day];
  const ready = readyCount(state.garden);
  state.message = reports.length > 0
    ? reports[0]
    : state.weather === 'rain'
      ? `Day ${state.day} — rain! Every bed is soaked.`
      : `Day ${state.day} — ${ready > 0 ? `${ready} crop${ready > 1 ? 's' : ''} ripe and ready!` : 'a fresh morning in the garden.'}`;
  playDay();
}

function useToolOnPlot(state, index) {
  if (state.over) return;
  if (state.tool === 'plant') {
    const msg = plantSeed(state.garden, index, state.selectedSeed, state.inventory.seeds);
    state.message = msg;
    if (msg.includes('planted')) playPlant();
    else playError();
  } else if (state.tool === 'water') {
    const result = waterPlot(state.garden, index, state.can);
    state.message = result.message;
    if (result.used) {
      state.lastWater = { plot: index, at: Date.now() };
      playWater();
    } else {
      playError();
    }
  } else if (state.tool === 'harvest') {
    const result = harvestPlot(state.garden, index);
    state.message = result.message;
    if (result.cropId) {
      addHarvest(state.inventory, result.cropId);
      state.totalHarvested += 1;
      playHarvest();
    } else {
      playError();
    }
  } else if (state.tool === 'shovel') {
    state.message = clearPlot(state.garden, index);
    playPlant();
  }
}

function handleRegion(state, id) {
  if (id === 'end-day') { endDay(state); return; }
  if (id === 'mute') {
    setMuted(!isMuted());
    state.muted = isMuted();
    state.message = state.muted ? 'Sound off.' : 'Sound on.';
    return;
  }
  if (id === 'pond') { refillCan(state); return; }
  if (id === 'sell') {
    const result = sellHarvest(state.inventory);
    state.message = result.count > 0
      ? `Sold ${result.count} crops for ${result.earned} coins! 🪙`
      : 'The basket is empty — harvest something first.';
    if (result.count > 0) playCoin();
    else playError();
    return;
  }
  if (id === 'restart') {
    const fresh = createState(Date.now() % 2147483647);
    Object.assign(state, fresh);
    return;
  }
  if (id.startsWith('tool:')) {
    state.tool = id.slice(5);
    state.message = `Tool: ${state.tool}. Click a plot to use it.`;
    return;
  }
  if (id.startsWith('buy:')) {
    state.message = buySeed(state.inventory, id.slice(4));
    playCoin();
    return;
  }
  if (id.startsWith('seed:')) {
    state.selectedSeed = id.slice(5);
    state.tool = 'plant';
    state.message = `Planting ${state.selectedSeed}. Click an empty plot.`;
  }
}

function cycleSeed(state) {
  const i = CROP_ORDER.indexOf(state.selectedSeed);
  state.selectedSeed = CROP_ORDER[(i + 1) % CROP_ORDER.length];
  state.tool = 'plant';
  state.message = `Planting ${state.selectedSeed}. Click an empty plot.`;
}

function main() {
  const canvas = document.getElementById('game');
  canvas.width = STAGE_W;
  canvas.height = STAGE_H;
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed') ?? 20261201) || 20261201;
  const state = createState(seed);
  window.__state = state;

  attachInput(canvas, {
    onPlot: (index) => useToolOnPlot(state, index),
    onRegion: (id) => handleRegion(state, id),
    onTool: (tool) => {
      state.tool = tool;
      state.message = `Tool: ${tool}. Click a plot to use it.`;
    },
    onCycleSeed: () => cycleSeed(state),
    onRefill: () => refillCan(state),
    onEndDay: () => endDay(state),
    onMute: () => {
      setMuted(!isMuted());
      state.muted = isMuted();
    },
  });

  // Deterministic screenshot scenes (?shot=start|plant|harvest|autumn).
  const shot = params.get('shot');
  if (shot) {
    applyShot(state, shot);
    state.weather = state.forecast[state.day];
  }

  let frames = 0;
  function frame() {
    drawGame(ctx, state);
    frames += 1;
    if (shot && frames >= 2) window.__shotReady = true;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if (!shot) window.__shotReady = true;
}

main();
