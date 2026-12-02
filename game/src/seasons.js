// The season calendar for Sproutvale Garden.
// A year is 28 days: four seasons of seven days each. The calendar strip on
// screen shows every day, the season it belongs to, and where today sits.
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];

export const SEASON_NAMES = {
  spring: 'Spring',
  summer: 'Summer',
  autumn: 'Autumn',
  winter: 'Winter',
};

export const SEASON_COLORS = {
  spring: '#7ec850',
  summer: '#f2b705',
  autumn: '#e8721c',
  winter: '#7ec8e3',
};

export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;

/** Season id ('spring' | 'summer' | 'autumn' | 'winter') for a 1-based day. */
export function seasonOfDay(day) {
  const clamped = Math.max(1, Math.min(TOTAL_DAYS, day));
  return SEASONS[Math.floor((clamped - 1) / DAYS_PER_SEASON)];
}

/** Day number inside its season, 1-based. */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Short label for a day cell, e.g. "S1" for the first day of spring. */
export function dayLabel(day) {
  return `${seasonOfDay(day)[0].toUpperCase()}${dayInSeason(day)}`;
}
