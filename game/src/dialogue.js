// dialogue.js — one job: every spoken line in the game, and the dialogue
// bar's typewriter state. Mara speaks plainly; Finn the ghost sailor
// remembers what you have done, so his lines change with your progress.

export const LINES = {
  intro: {
    speaker: 'Mara',
    text: 'Last night of the lamp. The storm is coming, a ship is out there — and the great lamp must burn before dawn.',
  },
  lanternTake: {
    speaker: 'Mara',
    text: 'The storm lantern. Its light is small, but it is mine — and it shows what the dark tries to hide.',
  },
  lanternLit: {
    speaker: 'Mara',
    text: 'There. The lantern burns. Look — the dark gives up its secrets now.',
  },
  rugDark: {
    speaker: 'Mara',
    text: 'Too dark under the rug to see anything. I need light first.',
  },
  rugKey: {
    speaker: 'Mara',
    text: 'Under the rug — the brass key! Old Tomas hid it here years ago. It fits the oil cabinet.',
  },
  cabinetLocked: {
    speaker: 'Mara',
    text: 'The oil cabinet is locked fast. The brass key must be somewhere in this room.',
  },
  cabinetOpen: {
    speaker: 'Mara',
    text: 'The key turns. Inside: the oil can, still half-full of lamp oil. Good — the lamp is thirsty.',
  },
  oilCanTake: {
    speaker: 'Mara',
    text: 'Oil can, taken. But it is near empty — I will need to fill it at the drum on the cliff path.',
  },
  windowLook: {
    speaker: 'Mara',
    text: 'Rain hammers the glass. Out in the black water, a light bobs — the ship, waiting for our beam.',
  },
  doorCottage: {
    speaker: 'Mara',
    text: 'Out to the cliff path. The wind will try to take my lantern — hold it close.',
  },
  drumEmpty: {
    speaker: 'Mara',
    text: 'The oil drum, rain-slick and heavy. I need the oil can to carry any of this.',
  },
  drumFill: {
    speaker: 'Mara',
    text: 'The can fills, slow and amber. Enough for one long night of light.',
  },
  stairsUp: {
    speaker: 'Mara',
    text: 'Up the iron stairs to the lamp room. Ninety-seven steps, and every one of them mine.',
  },
  stairsDown: {
    speaker: 'Mara',
    text: 'Back down to the cottage. The storm can wait a little.',
  },
  crankTake: {
    speaker: 'Mara',
    text: 'The clockwork crank, hanging on its hook. The lamp’s heart is wound by hand, like always.',
  },
  reservoirDry: {
    speaker: 'Mara',
    text: 'The lamp’s reservoir is bone dry. Pour the oil first, then wind, then light.',
  },
  reservoirPour: {
    speaker: 'Mara',
    text: 'Oil glugs into the reservoir. The lamp smells of kerosene and old storms.',
  },
  clockworkNeedCrank: {
    speaker: 'Mara',
    text: 'The clockwork is still. It needs the crank from the wall hook.',
  },
  clockworkWind: {
    speaker: 'Mara',
    text: 'Click — click — click. The gears wake, the prisms turn. The lamp is ready to burn.',
  },
  lampNeedOil: {
    speaker: 'Mara',
    text: 'Not yet. The reservoir is dry — the flame would starve in a minute.',
  },
  lampNeedWind: {
    speaker: 'Mara',
    text: 'Not yet. The prisms are still — wind the clockwork, or the beam will not turn.',
  },
  lampNeedLantern: {
    speaker: 'Mara',
    text: 'I need a living flame to wake it. My lantern — is it lit?',
  },
  lampLit: {
    speaker: 'Mara',
    text: 'It catches! The great lamp roars to life — light pours out over the sea like sunrise.',
  },
  compassTake: {
    speaker: 'Mara',
    text: 'A brass compass, wedged in the rocks. The lantern’s light found it — someone lost it here long ago.',
  },
  compassLook: {
    speaker: 'Mara',
    text: 'The needle spins, then steadies: north, always north. Home is that way.',
  },
  finnFirst: {
    speaker: 'Finn',
    text: 'Evening, Keeper. I drowned off this rock forty years ago, and still I watch the light. You found the key, then? The cottage keeps its secrets from the dark — not from a lit lantern.',
  },
  finnKey: {
    speaker: 'Finn',
    text: 'You carry the brass key — I saw you lift the rug. The cabinet will open for it. The oil can inside is what the lamp is thirsty for.',
  },
  finnOil: {
    speaker: 'Finn',
    text: 'Ah — the can is full. You did that yourself, no shortcuts. The drum remembers every keeper who ever filled a can here. Up the stairs, Mara. Wind it. Light it.',
  },
  finnNoOil: {
    speaker: 'Finn',
    text: 'Your can is empty, Keeper. The drum by the path will fill it. I would carry it for you, but ghosts have no hands — only memories.',
  },
  finnLampLit: {
    speaker: 'Finn',
    text: 'She sees us. Three flashes — that is the ship answering. You did it, Mara. The light holds.',
  },
  finnCompass: {
    speaker: 'Finn',
    text: 'That compass was mine, once. Keep it, Keeper. It always knew the way home — I just forgot to follow it.',
  },
  useWrong: {
    speaker: 'Mara',
    text: 'That will not work here.',
  },
  useKeyCabinet: {
    speaker: 'Mara',
    text: 'The brass key fits. The cabinet sighs open.',
  },
};

// Dialogue bar state: a queue of lines, typed out letter by letter.
export function createDialogue() {
  return {
    speaker: 'Mara',
    full: LINES.intro.text,
    shown: '',
    typing: true,
    done: false,
  };
}

export function say(dialogue, line) {
  dialogue.speaker = line.speaker;
  dialogue.full = line.text;
  dialogue.shown = '';
  dialogue.typing = true;
  dialogue.done = false;
}

export function advanceDialogue(dialogue, dt) {
  if (!dialogue.typing) return;
  const speed = 55; // chars per second
  const target = dialogue.full.length;
  const next = dialogue.shown.length + Math.max(1, Math.round(speed * dt));
  if (next >= target) {
    dialogue.shown = dialogue.full;
    dialogue.typing = false;
  } else {
    dialogue.shown = dialogue.full.slice(0, next);
  }
}

export function finishDialogue(dialogue) {
  dialogue.shown = dialogue.full;
  dialogue.typing = false;
}
