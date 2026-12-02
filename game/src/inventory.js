// Seed and harvest inventory, coins and the seed shop.
// Seeds are bought with coins; harvested crops are sold from the basket.
import { CROPS, CROP_ORDER } from './crops.js';

/** Starting purse and seed stock for a new game. */
export function createInventory() {
  return {
    coins: 40,
    seeds: { radish: 4, carrot: 3, sunflower: 2, tomato: 2, pumpkin: 1, frostberry: 0 },
    harvest: { radish: 0, carrot: 0, sunflower: 0, tomato: 0, pumpkin: 0, frostberry: 0 },
  };
}

/** Buy one seed of a crop. Returns a message for the player. */
export function buySeed(inventory, cropId) {
  const crop = CROPS[cropId];
  if (inventory.coins < crop.seedPrice) return `Not enough coins for ${crop.name} seeds.`;
  inventory.coins -= crop.seedPrice;
  inventory.seeds[cropId] = (inventory.seeds[cropId] ?? 0) + 1;
  return `Bought 1 ${crop.name} seed.`;
}

/** Add a harvested crop to the basket. */
export function addHarvest(inventory, cropId) {
  inventory.harvest[cropId] = (inventory.harvest[cropId] ?? 0) + 1;
}

/** Sell everything in the basket. Returns the coins earned. */
export function sellHarvest(inventory) {
  let earned = 0;
  let count = 0;
  for (const cropId of CROP_ORDER) {
    const n = inventory.harvest[cropId] ?? 0;
    earned += n * CROPS[cropId].sellPrice;
    count += n;
    inventory.harvest[cropId] = 0;
  }
  inventory.coins += earned;
  return { earned, count };
}

/** Total coins the basket would fetch right now. */
export function basketValue(inventory) {
  return CROP_ORDER.reduce(
    (sum, id) => sum + (inventory.harvest[id] ?? 0) * CROPS[id].sellPrice,
    0,
  );
}

/** Total seeds held across all crops. */
export function seedTotal(inventory) {
  return CROP_ORDER.reduce((sum, id) => sum + (inventory.seeds[id] ?? 0), 0);
}
