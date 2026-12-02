// Deterministic screenshot scenes for Sproutvale Garden.
// Each scene sets the whole game state so a screenshot shows a real,
// playable moment: beds with crops at several growth stages, the watering
// can in hand, the seed and harvest inventory, and the season calendar.
import { CROP_ORDER } from './crops.js';
import { emptyPlot } from './garden.js';

function setPlot(state, index, cropId, progress, water) {
  const plot = emptyPlot();
  plot.crop = cropId;
  plot.progress = progress;
  plot.water = water;
  state.garden[index] = plot;
}

function sunnyForecast(state) {
  for (let d = 1; d <= 28; d++) state.forecast[d] = 'sunny';
}

export function applyShot(state, name) {
  sunnyForecast(state);
  state.tool = 'water';
  state.message = '';
  state.lastWater = null;
  if (name === 'start') {
    // Spring Day 1: a new garden, first seeds in, can full and in hand.
    state.day = 1;
    state.weather = 'sunny';
    state.inventory.coins = 40;
    state.inventory.seeds = { radish: 4, carrot: 3, sunflower: 2, tomato: 2, pumpkin: 1, frostberry: 0 };
    state.inventory.harvest = { radish: 0, carrot: 0, sunflower: 0, tomato: 0, pumpkin: 0, frostberry: 0 };
    state.can.water = 10;
    state.selectedSeed = 'radish';
    setPlot(state, 0, 'radish', 0, 100);
    setPlot(state, 1, 'radish', 0.6, 100);
    setPlot(state, 2, 'carrot', 1.2, 100);
    setPlot(state, 3, 'carrot', 0, 0);
    setPlot(state, 6, 'radish', 1.4, 100);
    setPlot(state, 7, 'sunflower', 0.8, 0);
    state.message = 'Welcome to Sproutvale! Plant seeds, water them, harvest at dusk.';
  } else if (name === 'plant') {
    // Spring Day 4: beds at several stages, planting in progress.
    state.day = 4;
    state.weather = 'sunny';
    state.forecast[6] = 'rain';
    state.inventory.coins = 58;
    state.inventory.seeds = { radish: 2, carrot: 4, sunflower: 1, tomato: 3, pumpkin: 1, frostberry: 0 };
    state.inventory.harvest = { radish: 2, carrot: 0, sunflower: 0, tomato: 0, pumpkin: 0, frostberry: 0 };
    state.can.water = 7;
    state.tool = 'plant';
    state.selectedSeed = 'carrot';
    setPlot(state, 0, 'radish', 2, 40);
    setPlot(state, 1, 'radish', 1.2, 100);
    setPlot(state, 2, 'carrot', 0, 100);
    setPlot(state, 3, 'carrot', 2.4, 40);
    setPlot(state, 4, 'sunflower', 1.6, 100);
    setPlot(state, 6, 'tomato', 2.2, 40);
    setPlot(state, 7, 'tomato', 0.6, 100);
    setPlot(state, 8, 'carrot', 3, 100);
    setPlot(state, 12, 'radish', 0.4, 0);
    setPlot(state, 13, 'sunflower', 3.2, 40);
    state.message = 'Carrots love spring soil — plant them now, twice as fast!';
  } else if (name === 'harvest') {
    // Summer Day 12: ripe crops everywhere, a full basket, coins rolling in.
    state.day = 12;
    state.weather = 'sunny';
    state.forecast[14] = 'rain';
    state.inventory.coins = 186;
    state.inventory.seeds = { radish: 3, carrot: 2, sunflower: 2, tomato: 1, pumpkin: 0, frostberry: 0 };
    state.inventory.harvest = { radish: 4, carrot: 3, sunflower: 2, tomato: 1, pumpkin: 0, frostberry: 0 };
    state.can.water = 9;
    state.tool = 'harvest';
    state.selectedSeed = 'tomato';
    setPlot(state, 0, 'tomato', 5, 40);
    setPlot(state, 1, 'sunflower', 4, 100);
    setPlot(state, 2, 'sunflower', 2.4, 40);
    setPlot(state, 3, 'tomato', 3.4, 100);
    setPlot(state, 4, 'radish', 2, 0);
    setPlot(state, 6, 'tomato', 5, 40);
    setPlot(state, 7, 'carrot', 3, 100);
    setPlot(state, 8, 'sunflower', 4, 40);
    setPlot(state, 12, 'pumpkin', 2.8, 100);
    setPlot(state, 13, 'tomato', 1.2, 40);
    setPlot(state, 14, 'radish', 2, 100);
    state.message = 'Ripe tomatoes sparkle — harvest them before dusk!';
  } else if (name === 'autumn') {
    // Autumn Day 18: pumpkins coming ripe, the garden turns orange.
    state.day = 18;
    state.weather = 'sunny';
    state.forecast[20] = 'rain';
    state.inventory.coins = 320;
    state.inventory.seeds = { radish: 1, carrot: 2, sunflower: 0, tomato: 2, pumpkin: 2, frostberry: 1 };
    state.inventory.harvest = { radish: 0, carrot: 4, sunflower: 0, tomato: 3, pumpkin: 1, frostberry: 0 };
    state.can.water = 6;
    state.tool = 'water';
    state.selectedSeed = 'pumpkin';
    setPlot(state, 0, 'pumpkin', 7, 100);
    setPlot(state, 1, 'pumpkin', 5.6, 40);
    setPlot(state, 2, 'pumpkin', 3.5, 100);
    setPlot(state, 3, 'tomato', 5, 40);
    setPlot(state, 4, 'carrot', 3, 100);
    setPlot(state, 6, 'pumpkin', 7, 40);
    setPlot(state, 7, 'carrot', 1.8, 100);
    setPlot(state, 8, 'tomato', 2.6, 40);
    setPlot(state, 12, 'pumpkin', 6.3, 100);
    setPlot(state, 13, 'frostberry', 0, 0);
    state.message = 'Autumn pumpkins are worth 32 coins each — keep them watered!';
  }
  // Keep the seed order stable for the panel.
  void CROP_ORDER;
}
