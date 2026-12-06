// input.js — one job: turn mouse movement and clicks into game actions.
// Hotspots answer at once; the cursor says what will answer back.
// Handlers always read the live state object (restart swaps game/inv in
// place, so nothing is captured stale).

import { VIEW, SCENE, INVENTORY } from './config.js';
import { hotspotsFor } from './scenes.js';
import { act, useItemOn } from './puzzles.js';
import { finishDialogue } from './dialogue.js';
import { selectItem } from './inventory.js';
import { sfx, unlockAudio, toggleMute } from './audio.js';

// Canvas pixel coordinates from a mouse event (canvas is scaled by CSS).
function toGameCoords(canvas, ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * VIEW.w,
    y: ((ev.clientY - rect.top) / rect.height) * VIEW.h,
  };
}

function hotspotAt(game, x, y) {
  for (const h of hotspotsFor(game)) {
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

function inventorySlotAt(inv, x, y) {
  if (y < INVENTORY.y + 10 || y > INVENTORY.y + 62) return null;
  let ix = 280;
  for (const item of inv.items) {
    if (x >= ix && x <= ix + 150) return item;
    ix += 162;
  }
  return null;
}

export function attachInput(canvas, state) {
  canvas.addEventListener('mousemove', (ev) => {
    const p = toGameCoords(canvas, ev);
    state.cursor = p;
    const h = p.y < SCENE.h ? hotspotAt(state.game, p.x, p.y) : null;
    const next = h ? h.id : null;
    if (next !== state.hoverId) {
      state.hoverId = next;
      canvas.style.cursor = next ? 'pointer' : 'default';
      if (next) sfx.hover();
    }
  });

  canvas.addEventListener('click', (ev) => {
    unlockAudio();
    const p = toGameCoords(canvas, ev);
    const game = state.game;
    const inv = state.inv;
    const dialogue = state.dialogue;

    // Win overlay: the AGAIN button restarts.
    if (game.won) {
      if (p.x >= 1210 && p.x <= 1262 && p.y >= INVENTORY.y + 14 && p.y <= INVENTORY.y + 58) {
        state.restart();
      }
      return;
    }

    // A click finishes a typing line AND still does what was clicked —
// pacing that never leaves you waiting.
    if (dialogue.typing) finishDialogue(dialogue);

    // Buttons in the inventory strip.
    if (p.y >= INVENTORY.y) {
      if (p.x >= 1150 && p.x <= 1202 && p.y >= INVENTORY.y + 14 && p.y <= INVENTORY.y + 58) {
        toggleMute();
        sfx.click();
        return;
      }
      if (p.x >= 1210 && p.x <= 1262 && p.y >= INVENTORY.y + 14 && p.y <= INVENTORY.y + 58) {
        state.restart();
        return;
      }
      const item = inventorySlotAt(inv, p.x, p.y);
      if (item) {
        selectItem(inv, item.id);
        sfx.click();
        // Clicking the lantern itself lights it.
        if (item.id === 'lantern' && inv.selected === 'lantern') {
          act(game, inv, dialogue, 'light-lantern');
          inv.selected = null;
        }
        return;
      }
      return;
    }

    // Scene hotspots.
    if (p.y < SCENE.h) {
      const h = hotspotAt(game, p.x, p.y);
      if (!h) return;
      if (inv.selected) {
        const used = inv.selected;
        inv.selected = null;
        useItemOn(game, inv, dialogue, used, h.id);
      } else {
        act(game, inv, dialogue, h.action);
      }
    }
  });
}
