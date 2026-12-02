// Keyboard and mouse input for Sproutvale Garden.
// Mouse clicks hit plots or UI regions (registered by render.js); keys pick
// tools, cycle seeds, refill the can and end the day.
import { hitRegions, plotRect, setMouse } from './render.js';
import { PLOT_COUNT } from './garden.js';

const TOOL_KEYS = { 1: 'water', 2: 'plant', 3: 'harvest', 4: 'shovel' };

/** Attach input listeners to the canvas. Handlers run the game actions. */
export function attachInput(canvas, handlers) {
  canvas.addEventListener('mousemove', (event) => {
    const pos = canvasPosition(canvas, event);
    setMouse(pos.x, pos.y);
  });

  canvas.addEventListener('mouseleave', () => setMouse(-1, -1));

  canvas.addEventListener('click', (event) => {
    const pos = canvasPosition(canvas, event);
    setMouse(pos.x, pos.y);
    // UI regions first (they sit above the beds).
    for (const region of hitRegions()) {
      if (pos.x >= region.x && pos.x < region.x + region.w && pos.y >= region.y && pos.y < region.y + region.h) {
        handlers.onRegion(region.id);
        return;
      }
    }
    // Then the plots.
    for (let i = 0; i < PLOT_COUNT; i++) {
      const r = plotRect(i);
      if (pos.x >= r.x && pos.x < r.x + r.w && pos.y >= r.y && pos.y < r.y + r.h) {
        handlers.onPlot(i);
        return;
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (TOOL_KEYS[key]) {
      handlers.onTool(TOOL_KEYS[key]);
      event.preventDefault();
    } else if (key === 'tab') {
      handlers.onCycleSeed();
      event.preventDefault();
    } else if (key === 'r') {
      handlers.onRefill();
    } else if (key === 'n' || key === 'enter') {
      handlers.onEndDay();
    } else if (key === 'm') {
      handlers.onMute();
    }
  });
}

/** Convert a mouse event to logical stage coordinates (1280x860). */
function canvasPosition(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 860,
  };
}
