// The garden beds: plots, planting, watering, growth and harvest.
// Four beds of six plots. Soil moisture carries between days; a crop left
// dry for two days in a row withers and must be cleared with the shovel.
import { CROPS, growthPerDay, isReady } from './crops.js';
import { seasonOfDay } from './seasons.js';

export const BED_COUNT = 4;
export const PLOTS_PER_BED = 6;
export const PLOT_COUNT = BED_COUNT * PLOTS_PER_BED;

/** A fresh empty plot. */
export function emptyPlot() {
  return { crop: null, progress: 0, water: 0, dryDays: 0, withered: false };
}

/** A fresh garden: every plot empty and dry. */
export function createGarden() {
  return Array.from({ length: PLOT_COUNT }, () => emptyPlot());
}

/** Plant a seed in an empty plot. Returns a message for the player. */
export function plantSeed(garden, index, cropId, seeds) {
  const plot = garden[index];
  if (!plot || plot.crop) return 'That plot is already planted.';
  if (plot.withered) return 'Clear the withered plant first.';
  if ((seeds[cropId] ?? 0) <= 0) return `No ${CROPS[cropId].name} seeds left — buy more!`;
  seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.progress = 0;
  plot.water = 0;
  plot.dryDays = 0;
  return `${CROPS[cropId].name} planted. Water it!`;
}

/** Water a plot from the can. Returns { message, used } — used is false when the can is empty. */
export function waterPlot(garden, index, can) {
  const plot = garden[index];
  if (!plot || !plot.crop) return { message: 'Nothing planted here to water.', used: false };
  if (plot.withered) return { message: 'Too late — it withered. Clear it.', used: false };
  if (can.water <= 0) return { message: 'The can is empty! Refill at the pond (R).', used: false };
  if (plot.water >= 100) return { message: 'This soil is already soaked.', used: false };
  can.water -= 1;
  plot.water = 100;
  plot.dryDays = 0;
  return { message: `Watered the ${CROPS[plot.crop].name}.`, used: true };
}

/** Pick a ready crop. Returns { message, cropId } — cropId null when nothing to pick. */
export function harvestPlot(garden, index) {
  const plot = garden[index];
  if (!plot || !plot.crop) return { message: 'Nothing to harvest here.', cropId: null };
  if (!isReady(plot.crop, plot.progress)) {
    return { message: `${CROPS[plot.crop].name} is not ripe yet.`, cropId: null };
  }
  const cropId = plot.crop;
  garden[index] = emptyPlot();
  return { message: `Harvested a ${CROPS[cropId].name}!`, cropId };
}

/** Clear a plot (withered plants or a crop you changed your mind about). */
export function clearPlot(garden, index) {
  const plot = garden[index];
  if (!plot) return 'Nothing here.';
  if (!plot.crop && !plot.withered) return 'Already empty.';
  const name = plot.withered ? 'withered plant' : CROPS[plot.crop].name;
  garden[index] = emptyPlot();
  return `Cleared the ${name}.`;
}

/**
 * Advance one day: crops grow when watered, dry out when not, rain soaks
 * every bed. Returns the day's weather report lines.
 */
export function advanceDay(garden, day, weather) {
  const season = seasonOfDay(day);
  const lines = [];
  for (const plot of garden) {
    if (!plot.crop || plot.withered) continue;
    if (weather === 'rain') {
      plot.water = 100;
      plot.dryDays = 0;
    }
    if (plot.water > 0) {
      plot.progress += growthPerDay(plot.crop, season);
      plot.water = Math.max(0, plot.water - 60);
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= 2) {
        plot.withered = true;
        lines.push(`A ${CROPS[plot.crop].name} withered from thirst.`);
      }
    }
  }
  if (weather === 'rain') lines.unshift('Rain soaked every bed.');
  return lines;
}

/** Count of plots holding a ready-to-pick crop. */
export function readyCount(garden) {
  return garden.filter((p) => p.crop && isReady(p.crop, p.progress)).length;
}
