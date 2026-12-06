// puzzles.js — one job: the game's state and the rules of every puzzle.
// The chain is story-shaped, not combine-everything: lantern → key under the
// rug (only in lantern light) → oil cabinet → oil can → fill at the drum →
// pour into the reservoir → wind the clockwork → light the great lamp.
// Finn the ghost sailor remembers each step and his words change.

import { LINES, say } from './dialogue.js';
import { addItem, hasItem } from './inventory.js';
import { sfx } from './audio.js';

export function createGame() {
  return {
    scene: 0, // 0 cottage, 1 cliff path, 2 lamp room
    lanternTaken: false,
    lanternLit: false,
    rugLifted: false,
    keyTaken: false,
    cabinetOpen: false,
    oilCanTaken: false,
    oilCanFilled: false,
    crankTaken: false,
    oilPoured: false,
    wound: false,
    lampLit: false,
    compassTaken: false,
    compassRevealed: false,
    finnMet: false,
    won: false,
    moves: 0,
    startedAt: Date.now(),
  };
}

// The one action every click funnels through. Returns nothing; it mutates
// game + inventory and speaks through the dialogue bar.
export function act(game, inv, dialogue, action, arg) {
  game.moves++;
  switch (action) {
    case 'take-lantern':
      if (game.lanternTaken) return;
      game.lanternTaken = true;
      addItem(inv, 'lantern');
      say(dialogue, LINES.lanternTake);
      sfx.pickup();
      break;

    case 'light-lantern':
      if (!game.lanternTaken || game.lanternLit) return;
      game.lanternLit = true;
      say(dialogue, LINES.lanternLit);
      sfx.lamp();
      break;

    case 'rug':
      if (!game.lanternLit) { say(dialogue, LINES.rugDark); sfx.deny(); return; }
      if (game.keyTaken) { say(dialogue, LINES.rugKey); return; }
      game.rugLifted = true;
      game.keyTaken = true;
      addItem(inv, 'key');
      say(dialogue, LINES.rugKey);
      sfx.pickup();
      break;

    case 'cabinet':
      if (!game.cabinetOpen) {
        if (!hasItem(inv, 'key')) { say(dialogue, LINES.cabinetLocked); sfx.deny(); return; }
        game.cabinetOpen = true;
        say(dialogue, LINES.cabinetOpen);
        sfx.unlock();
        return;
      }
      if (!game.oilCanTaken) {
        game.oilCanTaken = true;
        addItem(inv, 'oilcan');
        say(dialogue, LINES.oilCanTake);
        sfx.pickup();
      }
      break;

    case 'window':
      say(dialogue, LINES.windowLook);
      sfx.click();
      break;

    case 'go-cliff':
      game.scene = 1;
      say(dialogue, LINES.doorCottage);
      sfx.creak();
      break;

    case 'go-cottage':
      game.scene = 0;
      say(dialogue, LINES.stairsDown);
      sfx.creak();
      break;

    case 'go-lamp':
      game.scene = 2;
      say(dialogue, LINES.stairsUp);
      sfx.creak();
      break;

    case 'go-cliff-from-lamp':
      game.scene = 1;
      say(dialogue, LINES.stairsDown);
      sfx.creak();
      break;

    case 'finn': {
      game.finnMet = true;
      if (game.lampLit) say(dialogue, LINES.finnLampLit);
      else if (game.compassTaken) say(dialogue, LINES.finnCompass);
      else if (game.oilCanFilled) say(dialogue, LINES.finnOil);
      else if (game.keyTaken) say(dialogue, LINES.finnKey);
      else if (!game.oilCanTaken) say(dialogue, LINES.finnFirst);
      else say(dialogue, LINES.finnNoOil);
      sfx.bell();
      break;
    }

    case 'drum':
      if (!hasItem(inv, 'oilcan')) { say(dialogue, LINES.drumEmpty); sfx.deny(); return; }
      if (game.oilCanFilled) { say(dialogue, LINES.drumFill); return; }
      game.oilCanFilled = true;
      say(dialogue, LINES.drumFill);
      sfx.pour();
      break;

    case 'compass':
      if (!game.lanternLit) return; // hidden hotspot: only in lantern light
      if (!game.compassTaken) {
        game.compassTaken = true;
        game.compassRevealed = true;
        addItem(inv, 'compass');
        say(dialogue, LINES.compassTake);
        sfx.pickup();
      } else {
        say(dialogue, LINES.compassLook);
        sfx.click();
      }
      break;

    case 'crank':
      if (game.crankTaken) return;
      game.crankTaken = true;
      addItem(inv, 'crank');
      say(dialogue, LINES.crankTake);
      sfx.pickup();
      break;

    case 'reservoir':
      if (game.oilPoured) { say(dialogue, LINES.reservoirPour); return; }
      if (!game.oilCanFilled) { say(dialogue, LINES.reservoirDry); sfx.deny(); return; }
      game.oilPoured = true;
      game.oilCanFilled = false;
      say(dialogue, LINES.reservoirPour);
      sfx.pour();
      break;

    case 'clockwork':
      if (game.wound) { say(dialogue, LINES.clockworkWind); return; }
      if (!hasItem(inv, 'crank')) { say(dialogue, LINES.clockworkNeedCrank); sfx.deny(); return; }
      game.wound = true;
      say(dialogue, LINES.clockworkWind);
      sfx.wind();
      break;

    case 'lamp':
      if (game.lampLit) { say(dialogue, LINES.lampLit); return; }
      if (!game.oilPoured) { say(dialogue, LINES.lampNeedOil); sfx.deny(); return; }
      if (!game.wound) { say(dialogue, LINES.lampNeedWind); sfx.deny(); return; }
      if (!game.lanternLit) { say(dialogue, LINES.lampNeedLantern); sfx.deny(); return; }
      game.lampLit = true;
      game.won = true;
      say(dialogue, LINES.lampLit);
      sfx.win();
      break;

    default:
      say(dialogue, LINES.useWrong);
      break;
  }
}

// Using a selected inventory item on a hotspot.
export function useItemOn(game, inv, dialogue, itemId, hotspotId) {
  game.moves++;
  if (itemId === 'key' && hotspotId === 'cabinet') { act(game, inv, dialogue, 'cabinet'); return; }
  if (itemId === 'oilcan' && hotspotId === 'reservoir') { act(game, inv, dialogue, 'reservoir'); return; }
  if (itemId === 'crank' && hotspotId === 'clockwork') { act(game, inv, dialogue, 'clockwork'); return; }
  if (itemId === 'lantern' && hotspotId === 'lamp') { act(game, inv, dialogue, 'lamp'); return; }
  if (itemId === 'lantern' && hotspotId === 'rug') { act(game, inv, dialogue, 'rug'); return; }
  if (itemId === 'compass' && hotspotId === 'finn') { act(game, inv, dialogue, 'finn'); return; }
  say(dialogue, LINES.useWrong);
  sfx.deny();
}

// How far along the chain the player is (0..7), for the progress lamp icons.
export function progress(game) {
  let n = 0;
  if (game.lanternTaken) n++;
  if (game.keyTaken) n++;
  if (game.cabinetOpen) n++;
  if (game.oilCanFilled) n++;
  if (game.oilPoured) n++;
  if (game.wound) n++;
  if (game.lampLit) n++;
  return n;
}
