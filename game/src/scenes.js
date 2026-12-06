// scenes.js — one job: what each scene IS — its hotspots (where they are,
// what they do, when they are visible) and its painted background.
// All art is procedural canvas 2D: gradients, layered shapes, vignette.

import { PALETTE as P, SCENE } from './config.js';
import { scatter } from './random.js';

// Hotspot: { id, x, y, r, label, verb, action, when(game) -> visible }
export const HOTSPOTS = {
  cottage: [
    { id: 'window', x: 185, y: 165, r: 72, label: 'Storm window', verb: 'Look', action: 'window', when: () => true },
    { id: 'lantern', x: 625, y: 372, r: 52, label: 'Storm lantern', verb: 'Take', action: 'take-lantern', when: (g) => !g.lanternTaken },
    { id: 'rug', x: 880, y: 478, r: 78, label: 'Worn rug', verb: 'Lift', action: 'rug', when: () => true },
    { id: 'cabinet', x: 1058, y: 305, r: 82, label: 'Oil cabinet', verb: 'Open', action: 'cabinet', when: () => true },
    { id: 'door', x: 1195, y: 415, r: 58, label: 'Door to the cliff', verb: 'Go', action: 'go-cliff', when: () => true },
  ],
  cliff: [
    { id: 'cottage-door', x: 82, y: 430, r: 52, label: 'Cottage door', verb: 'Go', action: 'go-cottage', when: () => true },
    { id: 'finn', x: 305, y: 330, r: 78, label: 'Finn, the ghost sailor', verb: 'Talk', action: 'finn', when: () => true },
    { id: 'drum', x: 645, y: 445, r: 62, label: 'Oil drum', verb: 'Fill', action: 'drum', when: () => true },
    { id: 'compass', x: 892, y: 492, r: 42, label: 'Something glints in the rocks', verb: 'Take', action: 'compass', when: (g) => g.lanternLit && !g.compassTaken },
    { id: 'stairs', x: 1155, y: 385, r: 62, label: 'Iron stairs up', verb: 'Go', action: 'go-lamp', when: () => true },
  ],
  lamp: [
    { id: 'stairs-down', x: 118, y: 440, r: 52, label: 'Stairs down', verb: 'Go', action: 'go-cliff-from-lamp', when: () => true },
    { id: 'reservoir', x: 415, y: 445, r: 58, label: 'Oil reservoir', verb: 'Pour', action: 'reservoir', when: () => true },
    { id: 'lamp', x: 640, y: 225, r: 105, label: 'The great lamp', verb: 'Light', action: 'lamp', when: () => true },
    { id: 'clockwork', x: 862, y: 415, r: 62, label: 'Clockwork', verb: 'Wind', action: 'clockwork', when: () => true },
    { id: 'crank', x: 1052, y: 285, r: 42, label: 'Crank on its hook', verb: 'Take', action: 'crank', when: (g) => !g.crankTaken },
  ],
};

export function hotspotsFor(game) {
  const key = ['cottage', 'cliff', 'lamp'][game.scene];
  return HOTSPOTS[key].filter((h) => h.when(game));
}

// ---- shared paint helpers ----

function vignette(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(4,6,18,0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function stars(ctx, seed, w, h, count) {
  const pts = scatter(seed, count, 0, 0, w, h * 0.55);
  for (const p of pts) {
    ctx.globalAlpha = 0.25 + p.r * 0.6;
    ctx.fillStyle = '#dfe8ff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 0.6 + p.r * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function rain(ctx, t, w, h, count, seed) {
  const pts = scatter(seed, count, -40, -40, w, h);
  ctx.strokeStyle = 'rgba(180,205,235,0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (const p of pts) {
    const y = ((p.y + t * 520 + p.r * 200) % (h + 80)) - 40;
    const x = p.x + ((y * 0.12) % 40);
    ctx.moveTo(x, y);
    ctx.lineTo(x - 7, y + 16);
  }
  ctx.stroke();
}

function sea(ctx, y0, y1, t, seed, glowX) {
  const w = SCENE.w;
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, P.sea);
  g.addColorStop(1, P.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, w, y1 - y0);
  // slow rolling waves
  for (let row = 0; row < 4; row++) {
    const yy = y0 + 14 + row * ((y1 - y0 - 20) / 4);
    ctx.strokeStyle = row % 2 ? 'rgba(63,210,192,0.28)' : 'rgba(63,210,192,0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 16) {
      const y = yy + Math.sin(x * 0.02 + t * 0.9 + row * 1.7) * 3.5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // moon / lamp glint path on the water
  if (glowX !== undefined) {
    const gg = ctx.createLinearGradient(glowX, y0, glowX, y1);
    gg.addColorStop(0, 'rgba(255,179,71,0.35)');
    gg.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.moveTo(glowX - 26, y0);
    ctx.lineTo(glowX + 26, y0);
    ctx.lineTo(glowX + 60, y1);
    ctx.lineTo(glowX - 60, y1);
    ctx.closePath();
    ctx.fill();
  }
  void seed;
}

// ---- scene painters (background only; characters drawn in render.js) ----

export function paintCottage(ctx, game, t) {
  const w = SCENE.w, h = SCENE.h;
  // stone walls
  const wg = ctx.createLinearGradient(0, 0, 0, h);
  wg.addColorStop(0, '#2c3152');
  wg.addColorStop(1, '#1a1e36');
  ctx.fillStyle = wg;
  ctx.fillRect(0, 0, w, h);
  // stone courses
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 60; y < h; y += 56) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
  for (let y = 60; y < h; y += 56) {
    for (let x = ((y / 56) % 2) * 90; x < w; x += 180) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 56); ctx.stroke();
    }
  }
  // wooden floor
  ctx.fillStyle = P.wood;
  ctx.fillRect(0, 470, w, 90);
  ctx.fillStyle = P.woodDark;
  for (let x = 0; x < w; x += 120) ctx.fillRect(x, 470, 3, 90);
  ctx.fillStyle = 'rgba(255,179,71,0.06)';
  ctx.fillRect(0, 470, w, 6);

  // window: storm sea beyond
  ctx.save();
  ctx.beginPath();
  ctx.rect(105, 85, 160, 160);
  ctx.clip();
  const sg = ctx.createLinearGradient(0, 85, 0, 245);
  sg.addColorStop(0, '#101838');
  sg.addColorStop(1, '#0e2a3f');
  ctx.fillStyle = sg;
  ctx.fillRect(105, 85, 160, 160);
  stars(ctx, 7, 160, 160, 22);
  ctx.fillStyle = P.sea;
  ctx.fillRect(105, 185, 160, 60);
  ctx.strokeStyle = 'rgba(63,210,192,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 105; x <= 265; x += 10) {
    const y = 205 + Math.sin(x * 0.09 + t * 1.4) * 3;
    if (x === 105) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // the ship's light, bobbing
  const sx = 185 + Math.sin(t * 0.7) * 14;
  const sy = 172 + Math.sin(t * 1.3) * 3;
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath(); ctx.arc(sx, sy, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,210,122,0.25)';
  ctx.beginPath(); ctx.arc(sx, sy, 12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // window frame + cross
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 10;
  ctx.strokeRect(105, 85, 160, 160);
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(185, 85); ctx.lineTo(185, 245); ctx.moveTo(105, 165); ctx.lineTo(265, 165); ctx.stroke();
  rain(ctx, t, 160, 160, 26, 11);

  // table with the storm lantern
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(545, 420, 170, 14);
  ctx.fillRect(560, 434, 12, 44);
  ctx.fillRect(688, 434, 12, 44);
  if (!game.lanternTaken) {
    ctx.fillStyle = P.brass;
    ctx.fillRect(608, 372, 34, 48);
    ctx.fillStyle = '#2a2f45';
    ctx.fillRect(612, 380, 26, 32);
    if (game.lanternLit) {
      ctx.fillStyle = 'rgba(255,210,122,0.9)';
      ctx.beginPath(); ctx.arc(625, 396, 10, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = P.brassDark;
    ctx.fillRect(604, 366, 42, 8);
    ctx.fillRect(618, 358, 14, 8);
  }

  // rug (lifted corner shows the hiding place)
  ctx.fillStyle = '#6e2f2a';
  ctx.beginPath();
  ctx.moveTo(800, 478); ctx.lineTo(960, 478); ctx.lineTo(940, 528); ctx.lineTo(820, 528);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(812, 488); ctx.lineTo(948, 488); ctx.moveTo(820, 518); ctx.lineTo(940, 518);
  ctx.stroke();
  if (game.rugLifted && !game.keyTaken) {
    ctx.fillStyle = P.woodDark;
    ctx.beginPath();
    ctx.moveTo(800, 478); ctx.lineTo(850, 478); ctx.lineTo(840, 528); ctx.lineTo(820, 528);
    ctx.closePath(); ctx.fill();
  }
  if (game.rugLifted && !game.keyTaken) {
    ctx.fillStyle = P.brass;
    ctx.beginPath(); ctx.arc(872, 502, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,210,122,0.5)';
    ctx.beginPath(); ctx.arc(872, 502, 14, 0, Math.PI * 2); ctx.fill();
  }

  // oil cabinet
  ctx.fillStyle = P.wood;
  ctx.fillRect(990, 190, 136, 230);
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 4;
  ctx.strokeRect(990, 190, 136, 230);
  ctx.beginPath(); ctx.moveTo(1058, 190); ctx.lineTo(1058, 420); ctx.stroke();
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.arc(1046, 305, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1070, 305, 7, 0, Math.PI * 2); ctx.fill();
  if (game.cabinetOpen) {
    ctx.fillStyle = '#14101c';
    ctx.fillRect(996, 196, 58, 218);
    ctx.fillStyle = P.brass;
    ctx.fillRect(1010, 330, 30, 44);
    ctx.fillStyle = '#2a2f45';
    ctx.fillRect(1014, 338, 22, 28);
  }

  // door to the cliff
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(1152, 300, 86, 178);
  ctx.fillStyle = P.wood;
  ctx.fillRect(1160, 308, 70, 162);
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.arc(1172, 392, 6, 0, Math.PI * 2); ctx.fill();

  // warm lamplight pool if the lantern burns
  if (game.lanternLit) {
    const lg = ctx.createRadialGradient(625, 396, 10, 625, 396, 320);
    lg.addColorStop(0, 'rgba(255,179,71,0.20)');
    lg.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, w, h);
  }
  vignette(ctx, w, h);
}

export function paintCliff(ctx, game, t) {
  const w = SCENE.w, h = SCENE.h;
  // night sky + stars
  const sg = ctx.createLinearGradient(0, 0, 0, 300);
  sg.addColorStop(0, P.skyTop);
  sg.addColorStop(0.6, P.skyMid);
  sg.addColorStop(1, P.skyLow);
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, w, 300);
  stars(ctx, 21, w, 300, 90);
  // moon
  ctx.fillStyle = '#e8ecff';
  ctx.beginPath(); ctx.arc(1080, 90, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(232,236,255,0.15)';
  ctx.beginPath(); ctx.arc(1080, 90, 52, 0, Math.PI * 2); ctx.fill();

  // the lighthouse tower, lit windows
  ctx.fillStyle = '#20264a';
  ctx.beginPath();
  ctx.moveTo(560, 300); ctx.lineTo(590, 60); ctx.lineTo(690, 60); ctx.lineTo(720, 300);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c3152';
  ctx.fillRect(576, 40, 128, 26);
  ctx.fillStyle = game.lampLit ? '#ffd27a' : '#3a2f16';
  ctx.fillRect(596, 8, 88, 34);
  ctx.strokeStyle = '#141830';
  ctx.lineWidth = 4;
  ctx.strokeRect(596, 8, 88, 34);

  // sea + ship
  sea(ctx, 300, 420, t, 33, 1080);
  const shipX = 240 + Math.sin(t * 0.4) * 10;
  const shipY = 348 + Math.sin(t * 1.1) * 3;
  ctx.fillStyle = '#0b0e1e';
  ctx.beginPath();
  ctx.moveTo(shipX - 34, shipY); ctx.lineTo(shipX + 34, shipY); ctx.lineTo(shipX + 22, shipY + 12); ctx.lineTo(shipX - 22, shipY + 12);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(shipX - 4, shipY - 26, 6, 26);
  ctx.fillStyle = game.lampLit && Math.sin(t * 3) > 0 ? '#ffd27a' : '#8a6a2a';
  ctx.beginPath(); ctx.arc(shipX, shipY - 30, 4, 0, Math.PI * 2); ctx.fill();

  // cliff + path
  ctx.fillStyle = P.stone;
  ctx.beginPath();
  ctx.moveTo(0, 420); ctx.lineTo(0, 560); ctx.lineTo(w, 560); ctx.lineTo(w, 400);
  ctx.lineTo(980, 420); ctx.lineTo(760, 408); ctx.lineTo(520, 428); ctx.lineTo(300, 412); ctx.lineTo(120, 430);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.stoneDark;
  ctx.beginPath();
  ctx.moveTo(0, 470); ctx.lineTo(0, 560); ctx.lineTo(w, 560); ctx.lineTo(w, 500);
  ctx.lineTo(900, 500); ctx.lineTo(600, 512); ctx.lineTo(300, 500); ctx.lineTo(120, 516);
  ctx.closePath(); ctx.fill();
  // foam at the cliff base
  ctx.strokeStyle = 'rgba(63,210,192,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 18) {
    const y = 424 + Math.sin(x * 0.03 + t * 1.8) * 4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // cottage door (left) + iron stairs (right)
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(40, 340, 84, 130);
  ctx.fillStyle = P.wood;
  ctx.fillRect(48, 348, 68, 122);
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.arc(104, 410, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#565e7a';
  ctx.lineWidth = 6;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(1090, 470 - i * 18); ctx.lineTo(1220, 470 - i * 18); ctx.stroke();
  }
  ctx.strokeStyle = '#3a4058';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(1090, 470); ctx.lineTo(1090, 380); ctx.moveTo(1220, 470); ctx.lineTo(1220, 380); ctx.stroke();

  // oil drum
  ctx.fillStyle = '#4c3a22';
  ctx.beginPath();
  ctx.ellipse(645, 448, 42, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b5636';
  ctx.fillRect(603, 408, 84, 12);
  ctx.fillStyle = '#2c2113';
  ctx.fillRect(603, 444, 84, 8);

  // rocks where the compass hides (glints only in lantern light)
  ctx.fillStyle = '#2a2f45';
  ctx.beginPath();
  ctx.moveTo(850, 520); ctx.lineTo(880, 470); ctx.lineTo(920, 490); ctx.lineTo(940, 520);
  ctx.closePath(); ctx.fill();
  if (game.lanternLit && !game.compassTaken) {
    ctx.fillStyle = 'rgba(255,210,122,0.9)';
    ctx.beginPath(); ctx.arc(892, 492, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,210,122,0.3)';
    ctx.beginPath(); ctx.arc(892, 492, 14, 0, Math.PI * 2); ctx.fill();
  }

  rain(ctx, t, w, h, 90, 55);
  vignette(ctx, w, h);
}

export function paintLampRoom(ctx, game, t) {
  const w = SCENE.w, h = SCENE.h;
  // tower interior
  const wg = ctx.createLinearGradient(0, 0, 0, h);
  wg.addColorStop(0, '#232742');
  wg.addColorStop(1, '#12142a');
  ctx.fillStyle = wg;
  ctx.fillRect(0, 0, w, h);
  // riveted iron bands
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  for (let y = 90; y < h; y += 110) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
  // round windows with the storm outside
  for (const wx of [150, 1130]) {
    ctx.fillStyle = '#0a1030';
    ctx.beginPath(); ctx.arc(wx, 150, 62, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(wx, 150, 62, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(63,210,192,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = wx - 55; x <= wx + 55; x += 8) {
      const y = 168 + Math.sin(x * 0.12 + t * 1.6) * 3;
      if (x === wx - 55) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // floor
  ctx.fillStyle = '#1c1f38';
  ctx.fillRect(0, 500, w, 60);
  ctx.fillStyle = 'rgba(255,179,71,0.08)';
  ctx.fillRect(0, 500, w, 4);

  // the great lamp: brass housing + Fresnel lens
  const lit = game.lampLit;
  ctx.fillStyle = '#3a2f16';
  ctx.fillRect(560, 300, 160, 40);
  ctx.fillStyle = P.brass;
  ctx.fillRect(552, 292, 176, 14);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(560, 340, 160, 12);
  const lg = ctx.createRadialGradient(640, 225, 10, 640, 225, 120);
  if (lit) {
    lg.addColorStop(0, '#fff3c4');
    lg.addColorStop(0.5, '#ffd27a');
    lg.addColorStop(1, 'rgba(255,179,71,0.15)');
  } else {
    lg.addColorStop(0, '#4a4030');
    lg.addColorStop(0.6, '#2c2a20');
    lg.addColorStop(1, 'rgba(0,0,0,0.4)');
  }
  ctx.fillStyle = lg;
  ctx.beginPath(); ctx.arc(640, 225, 105, 0, Math.PI * 2); ctx.fill();
  // lens rings
  ctx.strokeStyle = lit ? 'rgba(255,243,196,0.7)' : 'rgba(120,110,80,0.5)';
  ctx.lineWidth = 3;
  for (const r of [30, 58, 86]) {
    ctx.beginPath(); ctx.arc(640, 225, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = lit ? '#fff3c4' : '#6b5f45';
  ctx.beginPath(); ctx.arc(640, 225, 16, 0, Math.PI * 2); ctx.fill();

  // rotating beam when lit
  if (lit) {
    const ang = (t * 0.5) % (Math.PI * 2);
    ctx.save();
    ctx.translate(640, 225);
    ctx.rotate(ang);
    const bg = ctx.createLinearGradient(0, 0, 700, 0);
    bg.addColorStop(0, 'rgba(255,210,122,0.55)');
    bg.addColorStop(1, 'rgba(255,210,122,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(700, -90); ctx.lineTo(700, 90); ctx.lineTo(0, 14);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    const glow = ctx.createRadialGradient(640, 225, 20, 640, 225, 420);
    glow.addColorStop(0, 'rgba(255,210,122,0.22)');
    glow.addColorStop(1, 'rgba(255,210,122,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  }

  // oil reservoir (left) with level
  ctx.fillStyle = '#2c2113';
  ctx.fillRect(360, 400, 110, 90);
  ctx.fillStyle = P.brass;
  ctx.fillRect(352, 392, 126, 12);
  ctx.fillStyle = game.oilPoured ? '#b97a1e' : '#14101c';
  ctx.fillRect(368, 430, 94, 52);
  ctx.fillStyle = P.brass;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', 415, 512);

  // clockwork (right): brass gears
  ctx.fillStyle = '#2c2113';
  ctx.fillRect(800, 380, 124, 110);
  ctx.fillStyle = P.brass;
  for (const [gx, gy, gr] of [[830, 420, 22], [884, 448, 28], [852, 470, 16]]) {
    ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.brassDark;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx - gr, gy); ctx.lineTo(gx + gr, gy);
    ctx.moveTo(gx, gy - gr); ctx.lineTo(gx, gy + gr);
    ctx.stroke();
  }
  if (game.wound) {
    const a = t * 1.2;
    ctx.save();
    ctx.translate(884, 448);
    ctx.rotate(a);
    ctx.strokeStyle = '#fff3c4';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(28, 0); ctx.stroke();
    ctx.restore();
  }

  // crank on its hook
  if (!game.crankTaken) {
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(1052, 262, 12, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1052, 274); ctx.lineTo(1052, 300); ctx.stroke();
    ctx.beginPath(); ctx.arc(1052, 300, 16, 0, Math.PI * 2); ctx.stroke();
  }

  // stairs down (left edge)
  ctx.strokeStyle = '#565e7a';
  ctx.lineWidth = 6;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(60, 500 - i * 18); ctx.lineTo(170, 500 - i * 18); ctx.stroke();
  }
  vignette(ctx, w, h);
}
