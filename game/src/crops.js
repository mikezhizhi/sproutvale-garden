// Crop catalogue for Sproutvale Garden.
// Every crop pays off on its own schedule and loves its own seasons:
// planting the right crop at the right time of year is the core choice.
export const CROPS = {
  radish: {
    name: 'Radish', seedPrice: 2, sellPrice: 6, daysToGrow: 2,
    seasons: ['spring', 'summer'],
    fruit: '#e2543e', leaf: '#3f9e4d', blurb: 'Fast and humble.',
  },
  carrot: {
    name: 'Carrot', seedPrice: 3, sellPrice: 9, daysToGrow: 3,
    seasons: ['spring', 'autumn'],
    fruit: '#f08a1d', leaf: '#4caf50', blurb: 'Sweet in cool soil.',
  },
  sunflower: {
    name: 'Sunflower', seedPrice: 5, sellPrice: 14, daysToGrow: 4,
    seasons: ['summer'],
    fruit: '#f7c948', leaf: '#2e7d32', blurb: 'Tall summer gold.',
  },
  tomato: {
    name: 'Tomato', seedPrice: 6, sellPrice: 20, daysToGrow: 5,
    seasons: ['summer', 'autumn'],
    fruit: '#d92626', leaf: '#388e3c', blurb: 'Slow, juicy, rich.',
  },
  pumpkin: {
    name: 'Pumpkin', seedPrice: 8, sellPrice: 32, daysToGrow: 7,
    seasons: ['autumn'],
    fruit: '#e8721c', leaf: '#2f7d32', blurb: 'The autumn jackpot.',
  },
  frostberry: {
    name: 'Frostberry', seedPrice: 5, sellPrice: 18, daysToGrow: 4,
    seasons: ['winter'],
    fruit: '#7ec8e3', leaf: '#5b8c5a', blurb: 'Only winter wakes it.',
  },
};

export const CROP_ORDER = ['radish', 'carrot', 'sunflower', 'tomato', 'pumpkin', 'frostberry'];

export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Mature', 'Ready'];

/** How much a crop grows in one day: full speed in season, half out of it. */
export function growthPerDay(cropId, season) {
  const crop = CROPS[cropId];
  if (season === 'winter' && cropId !== 'frostberry') return 0;
  return crop.seasons.includes(season) ? 1 : 0.5;
}

/** Visual stage 0..4 from growth progress (progress runs 0..daysToGrow). */
export function stageOf(cropId, progress) {
  const crop = CROPS[cropId];
  if (progress >= crop.daysToGrow) return 4;
  return Math.min(3, Math.floor((progress / crop.daysToGrow) * 4));
}

/** True when the crop can be picked. */
export function isReady(cropId, progress) {
  return progress >= CROPS[cropId].daysToGrow;
}
