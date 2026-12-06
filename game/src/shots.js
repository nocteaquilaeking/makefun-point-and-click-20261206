// shots.js — one job: staged states for deterministic screenshots.
// ?shot=start|play|hidden|end&seed=1 jumps the game to a fixed moment so
// screenshots are reproducible renders of the game's own code.

import { LINES, say } from './dialogue.js';
import { addItem } from './inventory.js';

export function applyShot(game, inv, dialogue, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed') || '1');

  if (shot === 'start') {
    // Cover: cottage, lantern lit, brass key already found, cabinet still
    // locked, three glowing hotspots, dialogue on screen, two inventory items.
    game.scene = 0;
    game.lanternTaken = true;
    game.lanternLit = true;
    game.rugLifted = true;
    game.keyTaken = true;
    addItem(inv, 'lantern');
    addItem(inv, 'key');
    say(dialogue, LINES.intro);
  } else if (shot === 'hidden') {
    // Signature mechanic: the lit lantern reveals the key under the rug.
    game.scene = 0;
    game.lanternTaken = true;
    game.lanternLit = true;
    game.rugLifted = true;
    addItem(inv, 'lantern');
    say(dialogue, LINES.rugKey);
  } else if (shot === 'play') {
    // Mid-puzzle: cliff path, Finn talking, can full, hidden compass glinting.
    game.scene = 1;
    game.lanternTaken = true;
    game.lanternLit = true;
    game.rugLifted = true;
    game.keyTaken = true;
    game.cabinetOpen = true;
    game.oilCanTaken = true;
    game.oilCanFilled = true;
    game.finnMet = true;
    addItem(inv, 'lantern');
    addItem(inv, 'key');
    addItem(inv, 'oilcan');
    say(dialogue, LINES.finnOil);
  } else if (shot === 'end') {
    // The win: lamp lit, beam sweeping, ship answering.
    game.scene = 2;
    game.lanternTaken = true;
    game.lanternLit = true;
    game.keyTaken = true;
    game.cabinetOpen = true;
    game.oilCanTaken = true;
    game.oilCanFilled = false;
    game.oilPoured = true;
    game.wound = true;
    game.lampLit = true;
    game.won = true;
    addItem(inv, 'lantern');
    addItem(inv, 'crank');
    addItem(inv, 'oilcan');
    say(dialogue, LINES.lampLit);
  } else {
    return false;
  }
  // Staged states render instantly: no typewriter, fixed clock.
  dialogue.shown = dialogue.full;
  dialogue.typing = false;
  return { seed, fixedTime: 1.0 };
}
