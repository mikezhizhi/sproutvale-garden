// All canvas drawing for Sproutvale Garden: the beds, the plants at every
// growth stage, the gardener with the watering can in hand, the season
// calendar, and the seed / harvest panels. One fixed logical stage, 1280x860.
import { CROPS, CROP_ORDER, STAGE_NAMES, stageOf } from './crops.js';
import { SEASONS, SEASON_NAMES, SEASON_COLORS, TOTAL_DAYS, seasonOfDay, dayInSeason } from './seasons.js';
import { BED_COUNT, PLOTS_PER_BED } from './garden.js';
import { basketValue } from './inventory.js';

export const STAGE_W = 1280;
export const STAGE_H = 860;

const BED_X = 96;
const BED_Y = 124;
const PLOT_W = 122;
const PLOT_H = 140;
const PLOT_GAP_X = 8;
const PLOT_GAP_Y = 10;
const PANEL_X = 896;
const PANEL_W = 368;

let regions = [];
let mouse = { x: -1, y: -1 };

export function setMouse(x, y) {
  mouse = { x, y };
}

/** Clickable regions registered by the last draw: { x, y, w, h, id }. */
export function hitRegions() {
  return regions;
}

/** Screen rectangle of a plot index (0..23). */
export function plotRect(index) {
  const bed = Math.floor(index / PLOTS_PER_BED);
  const col = index % PLOTS_PER_BED;
  return {
    x: BED_X + col * (PLOT_W + PLOT_GAP_X),
    y: BED_Y + bed * (PLOT_H + PLOT_GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = 'normal', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function drawPlant(ctx, cx, baseY, cropId, stage, scale) {
  const crop = CROPS[cropId];
  const s = scale;
  ctx.save();
  ctx.translate(cx, baseY);
  if (stage === 0) {
    // Freshly sown seeds: three little dots in the soil.
    ctx.fillStyle = '#5b3a1e';
    for (const dx of [-8 * s, 0, 8 * s]) {
      ctx.beginPath();
      ctx.arc(dx, -4 * s, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    // Sprout: two small leaves.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-3 * s, -12 * s, -10 * s, -16 * s);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(3 * s, -12 * s, 10 * s, -16 * s);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(-10 * s, -16 * s, 6 * s, 3.5 * s, -0.6, 0, Math.PI * 2);
    ctx.ellipse(10 * s, -16 * s, 6 * s, 3.5 * s, 0.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Stem with leaves, then fruit as the plant matures.
    const height = stage === 2 ? 30 : stage === 3 ? 44 : 52;
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4 * s, -height * 0.5 * s, 0, -height * s);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, rot] of [[-12, -14, -0.7], [12, -20, 0.7], [-10, -30, -0.5], [11, -36, 0.5]]) {
      ctx.beginPath();
      ctx.ellipse(dx * s, dy * s, 9 * s, 4.5 * s, rot, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage >= 3) {
      const fruits = stage === 3
        ? [[-8, -26], [9, -32]]
        : [[-11, -24], [10, -30], [0, -44], [-3, -14]];
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy] of fruits) {
        ctx.beginPath();
        ctx.arc(dx * s, dy * s, (stage === 3 ? 5 : 7) * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc((dx - 2) * s, (dy - 2) * s, 1.8 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = crop.fruit;
      }
      if (cropId === 'sunflower') {
        ctx.fillStyle = '#6b4423';
        ctx.beginPath();
        ctx.arc(0, -height * s, 11 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = crop.fruit;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * 15 * s, -height * s + Math.sin(a) * 15 * s, 5 * s, 2.5 * s, a, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (stage === 4) {
        // Ripe sparkle so a ready crop reads at a glance.
        ctx.fillStyle = '#fff7ae';
        const t = Date.now() / 400;
        for (const [dx, dy] of [[-18, -40], [18, -48]]) {
          const tw = 0.6 + 0.4 * Math.sin(t + dx);
          ctx.globalAlpha = tw;
          ctx.beginPath();
          ctx.arc(dx * s, dy * s, 3 * s, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  // Spout
  ctx.strokeStyle = '#7a8a99';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-14, -8);
  ctx.lineTo(-30, -18);
  ctx.stroke();
  ctx.fillStyle = '#9fb3c8';
  ctx.beginPath();
  ctx.arc(-31, -19, 4, 0, Math.PI * 2);
  ctx.fill();
  // Body
  ctx.fillStyle = '#5b8c5a';
  roundRect(ctx, -14, -16, 30, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#4a7a49';
  roundRect(ctx, -14, -16, 30, 8, 6);
  ctx.fill();
  // Handle
  ctx.strokeStyle = '#7a8a99';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(18, -3, 9, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.restore();
}

function drawGardener(ctx, x, y, tool, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Legs
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(-9, -26, 7, 26);
  ctx.fillRect(2, -26, 7, 26);
  // Body: green apron over a cream shirt
  ctx.fillStyle = '#f3e6c8';
  roundRect(ctx, -13, -52, 26, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#4a7a49';
  roundRect(ctx, -13, -44, 26, 20, 6);
  ctx.fill();
  // Head + straw hat
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(0, -60, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(0, -68, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -80, 16, 11);
  // Arm holding the watering can when the water tool is active
  if (tool === 'water') {
    ctx.strokeStyle = '#f2c89b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(10, -46);
    ctx.lineTo(24, -34);
    ctx.stroke();
    drawWateringCan(ctx, 30, -30, 0.9, -0.25);
  } else if (tool === 'plant') {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(16, -48, 4, 22);
    ctx.fillStyle = '#3f9e4d';
    ctx.beginPath();
    ctx.ellipse(18, -50, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (tool === 'harvest') {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(22, -36, 10, 0.3, Math.PI - 0.3);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCalendar(ctx, state) {
  const x0 = 24;
  const y0 = 76;
  const cellW = 30;
  const cellH = 30;
  for (const season of SEASONS) {
    const firstDay = SEASONS.indexOf(season) * 7 + 1;
    const groupCentre = x0 + (firstDay - 1 + 3) * (cellW + 2) + cellW / 2;
    text(ctx, SEASON_NAMES[season], groupCentre, y0 - 8, 12, SEASON_COLORS[season], 'bold', 'center');
  }
  for (let day = 1; day <= TOTAL_DAYS; day++) {
    const x = x0 + (day - 1) * (cellW + 2);
    const season = seasonOfDay(day);
    const isToday = day === state.day;
    ctx.fillStyle = isToday ? '#fff3c4' : '#ffffff';
    ctx.strokeStyle = isToday ? '#d48806' : SEASON_COLORS[season];
    ctx.lineWidth = isToday ? 3 : 1.5;
    roundRect(ctx, x, y0, cellW, cellH, 6);
    ctx.fill();
    ctx.stroke();
    text(ctx, String(dayInSeason(day)), x + cellW / 2, y0 + 20, 13, '#3a2f22', isToday ? 'bold' : 'normal', 'center');
    if (state.forecast[day] === 'rain') {
      ctx.fillStyle = '#4a90d9';
      ctx.beginPath();
      ctx.arc(x + cellW - 6, y0 + 6, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const season = seasonOfDay(state.day);
  text(ctx, `${SEASON_NAMES[season]} · Day ${dayInSeason(state.day)} of ${TOTAL_DAYS} · ${state.weather === 'rain' ? 'Rain today' : 'Sunny today'}`, x0 + 28 * (cellW + 2) + 16, y0 + 20, 14, '#5b4632', 'bold');
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#3e6b34';
  ctx.fillRect(0, 0, STAGE_W, 56);
  text(ctx, '🌻 Sproutvale Garden', 24, 38, 26, '#fff8e1', 'bold');
  text(ctx, `🪙 ${state.inventory.coins} coins`, 330, 37, 20, '#ffe08a', 'bold');
  text(ctx, `Day ${state.day} / ${TOTAL_DAYS} · ${SEASON_NAMES[seasonOfDay(state.day)]}`, 500, 37, 18, '#eaf6df');
  text(ctx, state.weather === 'rain' ? '🌧 Rain' : '☀️ Sunny', 700, 37, 18, '#eaf6df');
  // End Day button
  regions.push({ x: 1060, y: 10, w: 120, h: 36, id: 'end-day' });
  ctx.fillStyle = '#f2b705';
  roundRect(ctx, 1060, 10, 120, 36, 8);
  ctx.fill();
  text(ctx, 'End Day ⏎', 1120, 34, 16, '#3a2f22', 'bold', 'center');
  // Mute button
  regions.push({ x: 1192, y: 10, w: 64, h: 36, id: 'mute' });
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, 1192, 10, 64, 36, 8);
  ctx.fill();
  text(ctx, state.muted ? '🔇' : '🔊', 1224, 34, 16, '#3a2f22', 'bold', 'center');
}

function drawBeds(ctx, state) {
  // Field backdrop
  ctx.fillStyle = '#8fbf6f';
  roundRect(ctx, 16, 116, 864, 684, 14);
  ctx.fill();
  ctx.fillStyle = '#7fb35f';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(140 + i * 170, 760, 90, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const bedNames = ['Bed A', 'Bed B', 'Bed C', 'Bed D'];
  for (let bed = 0; bed < BED_COUNT; bed++) {
    const y = BED_Y + bed * (PLOT_H + PLOT_GAP_Y);
    text(ctx, bedNames[bed], 24, y + 22, 13, '#2f4a22', 'bold');
    text(ctx, 'tilled', 24, y + 40, 11, '#4a6b3a');
    for (let col = 0; col < PLOTS_PER_BED; col++) {
      const index = bed * PLOTS_PER_BED + col;
      const plot = state.garden[index];
      const r = plotRect(index);
      const hovered = mouse.x >= r.x && mouse.x < r.x + r.w && mouse.y >= r.y && mouse.y < r.y + r.h;
      // Soil: darker when wet, pale when dry.
      ctx.fillStyle = plot.water > 0 ? '#5b3a1e' : '#8a5a33';
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      ctx.strokeStyle = hovered ? '#ffe08a' : '#6b4423';
      ctx.lineWidth = hovered ? 3 : 1.5;
      ctx.stroke();
      // Furrows
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (const fy of [r.y + 34, r.y + 70, r.y + 106]) {
        ctx.beginPath();
        ctx.moveTo(r.x + 10, fy);
        ctx.lineTo(r.x + r.w - 10, fy);
        ctx.stroke();
      }
      const cx = r.x + r.w / 2;
      const baseY = r.y + r.h - 18;
      if (plot.withered) {
        ctx.strokeStyle = '#8a7a5a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - 8, baseY);
        ctx.lineTo(cx - 4, baseY - 22);
        ctx.moveTo(cx + 6, baseY);
        ctx.lineTo(cx + 2, baseY - 18);
        ctx.stroke();
        text(ctx, 'withered', cx, r.y + 18, 11, '#d8c9a8', 'bold', 'center');
      } else if (plot.crop) {
        const stage = stageOf(plot.crop, plot.progress);
        drawPlant(ctx, cx, baseY, plot.crop, stage, 1);
        text(ctx, CROPS[plot.crop].name, cx, r.y + 18, 12, '#fff8e1', 'bold', 'center');
        text(ctx, STAGE_NAMES[stage], cx, r.y + r.h - 4, 11, '#ffe08a', 'bold', 'center');
        if (stage === 4) {
          ctx.fillStyle = '#2f7d32';
          roundRect(ctx, cx - 34, r.y + 26, 68, 18, 9);
          ctx.fill();
          text(ctx, 'READY!', cx, r.y + 39, 11, '#ffffff', 'bold', 'center');
        }
      } else {
        text(ctx, 'empty', cx, r.y + r.h / 2 + 4, 12, 'rgba(255,248,225,0.75)', 'normal', 'center');
      }
      // Moisture droplet
      if (plot.water > 0) {
        ctx.fillStyle = '#4a90d9';
        ctx.beginPath();
        ctx.arc(r.x + r.w - 14, r.y + 14, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // Pond for refilling the can
  ctx.fillStyle = '#7ec8e3';
  roundRect(ctx, 24, 724, 856, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#4a90d9';
  ctx.beginPath();
  ctx.ellipse(120, 756, 90, 16, 0, 0, Math.PI * 2);
  ctx.ellipse(770, 752, 60, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, '💧 Pond — press R (or click) to refill the can', 452, 762, 15, '#123a52', 'bold', 'center');
  regions.push({ x: 24, y: 724, w: 856, h: 64, id: 'pond' });
  // Gardener stands by the hovered plot, can in hand.
  let gx = 60;
  let gy = 700;
  if (mouse.x >= BED_X && mouse.x < BED_X + 6 * (PLOT_W + PLOT_GAP_X) && mouse.y >= BED_Y && mouse.y < BED_Y + 4 * (PLOT_H + PLOT_GAP_Y)) {
    const col = Math.floor((mouse.x - BED_X) / (PLOT_W + PLOT_GAP_X));
    const bed = Math.floor((mouse.y - BED_Y) / (PLOT_H + PLOT_GAP_Y));
    const r = plotRect(bed * PLOTS_PER_BED + col);
    gx = r.x + r.w / 2;
    gy = r.y + r.h - 6;
  }
  drawGardener(ctx, gx, gy, state.tool, 1);
  // Watering can follows the cursor when the water tool is active.
  if (state.tool === 'water' && mouse.x >= 0) {
    drawWateringCan(ctx, mouse.x + 18, mouse.y - 6, 0.8, -0.3);
    if (state.lastWater) {
      const age = Date.now() - state.lastWater.at;
      if (age < 500) {
        ctx.fillStyle = '#4a90d9';
        const r = plotRect(state.lastWater.plot);
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.arc(r.x + 20 + i * 18, r.y + 30 + ((age / 12 + i * 13) % 60), 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
}

function drawSidePanel(ctx, state) {
  ctx.fillStyle = '#fff8e1';
  roundRect(ctx, PANEL_X, 116, PANEL_W, 684, 14);
  ctx.fill();
  ctx.strokeStyle = '#d8c9a8';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  let y = 148;
  // Tools
  text(ctx, '🧰 Tools  (keys 1–4)', PANEL_X + 16, y, 16, '#3a2f22', 'bold');
  y += 12;
  const tools = [
    { id: 'water', label: '💧 Watering Can', key: '1', note: `water ${state.can.water}/${state.can.max}` },
    { id: 'plant', label: '🌱 Plant Seed', key: '2', note: `seed: ${CROPS[state.selectedSeed].name}` },
    { id: 'harvest', label: '🧺 Harvest', key: '3', note: 'pick ripe crops' },
    { id: 'shovel', label: '⛏ Shovel', key: '4', note: 'clear a plot' },
  ];
  for (let i = 0; i < tools.length; i++) {
    const t = tools[i];
    const bx = PANEL_X + 16 + (i % 2) * 176;
    const by = y + Math.floor(i / 2) * 58;
    const active = state.tool === t.id;
    ctx.fillStyle = active ? '#2f7d32' : '#ffffff';
    roundRect(ctx, bx, by, 164, 50, 8);
    ctx.fill();
    ctx.strokeStyle = active ? '#1b5e20' : '#c9b98a';
    ctx.lineWidth = active ? 2.5 : 1.5;
    ctx.stroke();
    text(ctx, `${t.label}`, bx + 10, by + 20, 13, active ? '#ffffff' : '#3a2f22', 'bold');
    text(ctx, `[${t.key}] ${t.note}`, bx + 10, by + 38, 11, active ? '#d8f3dc' : '#7a6a4a');
    regions.push({ x: bx, y: by, w: 164, h: 50, id: `tool:${t.id}` });
  }
  y += 128;
  // Seeds inventory
  text(ctx, '🌰 Seed inventory', PANEL_X + 16, y, 15, '#3a2f22', 'bold');
  text(ctx, 'click a row to pick it · Buy adds one seed', PANEL_X + 16, y + 16, 11, '#7a6a4a');
  y += 24;
  for (const cropId of CROP_ORDER) {
    const crop = CROPS[cropId];
    const rowY = y;
    const selected = state.selectedSeed === cropId;
    if (selected) {
      ctx.fillStyle = '#e8f5e9';
      roundRect(ctx, PANEL_X + 10, rowY, PANEL_W - 20, 30, 6);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(PANEL_X + 26, rowY + 15, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, PANEL_X + 40, rowY + 19, 13, '#3a2f22', selected ? 'bold' : 'normal');
    text(ctx, `×${state.inventory.seeds[cropId] ?? 0}`, PANEL_X + 150, rowY + 19, 13, '#3a2f22', 'bold');
    text(ctx, `${crop.daysToGrow}d · ${crop.seasons.map((s) => SEASON_NAMES[s]).join('/')}`, PANEL_X + 190, rowY + 19, 11, '#7a6a4a');
    ctx.fillStyle = '#f2b705';
    roundRect(ctx, PANEL_X + PANEL_W - 66, rowY + 3, 52, 24, 6);
    ctx.fill();
    text(ctx, `Buy ${crop.seedPrice}🪙`, PANEL_X + PANEL_W - 40, rowY + 19, 11, '#3a2f22', 'bold', 'center');
    regions.push({ x: PANEL_X + 10, y: rowY, w: PANEL_W - 20, h: 30, id: `seed:${cropId}` });
    regions.push({ x: PANEL_X + PANEL_W - 66, y: rowY + 3, w: 52, h: 24, id: `buy:${cropId}` });
    y += 32;
  }
  y += 6;
  // Harvest inventory
  text(ctx, '🧺 Harvest basket', PANEL_X + 16, y, 15, '#3a2f22', 'bold');
  y += 8;
  for (const cropId of CROP_ORDER) {
    const n = state.inventory.harvest[cropId] ?? 0;
    if (n === 0) continue;
    const crop = CROPS[cropId];
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(PANEL_X + 26, y + 10, 6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${crop.name} ×${n}`, PANEL_X + 40, y + 14, 13, '#3a2f22');
    text(ctx, `worth ${n * crop.sellPrice}🪙`, PANEL_X + 220, y + 14, 12, '#7a6a4a');
    y += 24;
  }
  if (basketValue(state.inventory) === 0) {
    text(ctx, 'Nothing harvested yet — ripe crops sparkle ✨', PANEL_X + 16, y + 14, 12, '#7a6a4a');
    y += 24;
  }
  regions.push({ x: PANEL_X + 16, y: y + 4, w: 150, h: 32, id: 'sell' });
  ctx.fillStyle = basketValue(state.inventory) > 0 ? '#2f7d32' : '#bdbdbd';
  roundRect(ctx, PANEL_X + 16, y + 4, 150, 32, 8);
  ctx.fill();
  text(ctx, `Sell all (+${basketValue(state.inventory)}🪙)`, PANEL_X + 91, y + 25, 13, '#ffffff', 'bold', 'center');
  y += 48;
  // Goal
  text(ctx, `🎯 Goal: ${state.inventory.coins} / 500 coins in ${TOTAL_DAYS} days`, PANEL_X + 16, y + 8, 14, '#3a2f22', 'bold');
  const frac = Math.min(1, state.inventory.coins / 500);
  ctx.fillStyle = '#e0d5b8';
  roundRect(ctx, PANEL_X + 16, y + 18, PANEL_W - 32, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#2f7d32';
  roundRect(ctx, PANEL_X + 16, y + 18, (PANEL_W - 32) * frac, 14, 7);
  ctx.fill();
  y += 44;
  text(ctx, 'Tip: plant in-season crops — they grow', PANEL_X + 16, y, 12, '#7a6a4a');
  text(ctx, 'twice as fast. Rain waters for free!', PANEL_X + 16, y + 16, 12, '#7a6a4a');
}

function drawBottomBar(ctx, state) {
  ctx.fillStyle = '#2f4a22';
  ctx.fillRect(0, 812, STAGE_W, 48);
  text(ctx, state.message || 'Click a plot to use the selected tool.', 24, 842, 15, '#fff8e1');
  const hints = '1–4 tools · Tab cycle seed · R refill can · N end day · M mute';
  text(ctx, hints, STAGE_W - 24, 842, 13, '#b8d8a8', 'normal', 'right');
}

function drawEndScreen(ctx, state) {
  ctx.fillStyle = 'rgba(20, 30, 15, 0.82)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = '#fff8e1';
  roundRect(ctx, 340, 230, 600, 380, 16);
  ctx.fill();
  if (state.won) {
    text(ctx, '🏆 Harvest Master!', 640, 320, 36, '#2f7d32', 'bold', 'center');
    text(ctx, 'You reached 500 coins — Sproutvale blooms', 640, 360, 18, '#3a2f22', 'normal', 'center');
    text(ctx, 'because of you. The garden is yours!', 640, 384, 18, '#3a2f22', 'normal', 'center');
  } else {
    text(ctx, '🌙 The season ends', 640, 320, 36, '#5b4632', 'bold', 'center');
    text(ctx, `You finished with ${state.inventory.coins} coins and`, 640, 360, 18, '#3a2f22', 'normal', 'center');
    text(ctx, `${state.totalHarvested} crops harvested over ${TOTAL_DAYS} days.`, 640, 384, 18, '#3a2f22', 'normal', 'center');
  }
  text(ctx, 'Press Enter to play again', 640, 460, 18, '#2f7d32', 'bold', 'center');
  regions.push({ x: 340, y: 230, w: 600, h: 380, id: 'restart' });
}

/** Draw one frame of the game. */
export function drawGame(ctx, state) {
  regions = [];
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);
  // Sky-to-grass backdrop
  const sky = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  const season = seasonOfDay(state.day);
  if (season === 'autumn') { sky.addColorStop(0, '#f7e3c2'); sky.addColorStop(1, '#e8c890'); }
  else if (season === 'winter') { sky.addColorStop(0, '#dfeef5'); sky.addColorStop(1, '#b8d4e0'); }
  else if (season === 'summer') { sky.addColorStop(0, '#cfeef7'); sky.addColorStop(1, '#a8dba8'); }
  else { sky.addColorStop(0, '#e6f5d8'); sky.addColorStop(1, '#b5dd9a'); }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  drawBeds(ctx, state);
  drawSidePanel(ctx, state);
  drawBottomBar(ctx, state);
  if (state.over) drawEndScreen(ctx, state);
}
