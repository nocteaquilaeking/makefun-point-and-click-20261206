// main.js — one job: boot the game, run the frame loop, own the restart.
// Everything else lives in its own file: config, random, audio, dialogue,
// inventory, puzzles, scenes, render, input, shots.

import { VIEW } from './config.js';
import { createGame } from './puzzles.js';
import { createInventory } from './inventory.js';
import { createDialogue, advanceDialogue } from './dialogue.js';
import { drawFrame } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW.w;
  canvas.height = VIEW.h;

  const state = {
    game: createGame(),
    inv: createInventory(),
    dialogue: createDialogue(),
    hoverId: null,
    cursor: { x: -1, y: -1 },
    restart,
  };

  function restart() {
    state.game = createGame();
    state.inv = createInventory();
    state.dialogue = createDialogue();
    state.hoverId = null;
    state.cursor = { x: -1, y: -1 };
  }

  attachInput(canvas, state);

  const params = new URLSearchParams(window.location.search);
  const staged = applyShot(state.game, state.inv, state.dialogue, params);
  const fixedTime = staged ? staged.fixedTime : null;

  // Read-only probe for automated play-testing (headless clicks use the
  // real mouse path; this only exposes state to read back).
  window.__lastLight = {
    game: () => state.game,
    inventory: () => state.inv.items.map((i) => i.id),
    dialogue: () => state.dialogue.shown,
    scene: () => state.game.scene,
  };

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = fixedTime !== null ? fixedTime : now / 1000;
    advanceDialogue(state.dialogue, fixedTime !== null ? 10 : dt);
    drawFrame(ctx, state, t);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  document.getElementById('title').textContent = 'THE LAST LIGHT — a lighthouse keeper’s final night';
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
