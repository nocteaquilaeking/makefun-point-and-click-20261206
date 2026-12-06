// render.js — one job: draw one frame — scene, characters, hotspot glow,
// dialogue bar, inventory strip, title and win overlays. All procedural.

import { VIEW, SCENE, DIALOGUE, INVENTORY, PALETTE as P, SCENE_TITLES, WIN_TEXT } from './config.js';
import { paintCottage, paintCliff, paintLampRoom, hotspotsFor } from './scenes.js';
import { progress } from './puzzles.js';

const PAINTERS = [paintCottage, paintCliff, paintLampRoom];

// ---- characters: read by silhouette ----

function drawMara(ctx, x, y, t, game) {
  const bob = Math.sin(t * 1.6) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 2, 34, 7, 0, 0, Math.PI * 2); ctx.fill();
  // cloak: deep red, hooded, amber trim
  ctx.fillStyle = P.maraCloak;
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.quadraticCurveTo(26, -88, 24, -40);
  ctx.lineTo(30, 0);
  ctx.lineTo(-30, 0);
  ctx.lineTo(-24, -40);
  ctx.quadraticCurveTo(-26, -88, 0, -96);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.maraCloakDark;
  ctx.beginPath();
  ctx.moveTo(-24, -40); ctx.lineTo(24, -40); ctx.lineTo(30, 0); ctx.lineTo(-30, 0);
  ctx.closePath(); ctx.fill();
  // hood + face
  ctx.fillStyle = P.maraCloak;
  ctx.beginPath(); ctx.arc(0, -92, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.maraSkin;
  ctx.beginPath(); ctx.arc(2, -90, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.maraHair;
  ctx.beginPath(); ctx.arc(-2, -96, 10, Math.PI, Math.PI * 2); ctx.fill();
  // amber trim + clasp
  ctx.strokeStyle = P.amber;
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-22, -52); ctx.lineTo(22, -52); ctx.stroke();
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.arc(0, -58, 4, 0, Math.PI * 2); ctx.fill();
  // lantern in hand when carried (lit = warm glow)
  if (game.lanternTaken) {
    ctx.fillStyle = P.brass;
    ctx.fillRect(26, -46, 16, 26);
    ctx.fillStyle = game.lanternLit ? '#ffd27a' : '#2a2f45';
    ctx.fillRect(29, -41, 10, 16);
    if (game.lanternLit) {
      const g = ctx.createRadialGradient(34, -33, 2, 34, -33, 46);
      g.addColorStop(0, 'rgba(255,210,122,0.55)');
      g.addColorStop(1, 'rgba(255,210,122,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(34, -33, 46, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawFinn(ctx, x, y, t, game) {
  const float = Math.sin(t * 1.1) * 6;
  const alpha = game.lampLit ? 0.95 : 0.75;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y + float);
  // ghostly sailor: pale teal, translucent, trailing wisp
  const g = ctx.createLinearGradient(0, -110, 0, 10);
  g.addColorStop(0, P.finnGhost);
  g.addColorStop(1, 'rgba(127,184,173,0.05)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -108);
  ctx.quadraticCurveTo(30, -100, 28, -44);
  ctx.lineTo(34, 0);
  ctx.quadraticCurveTo(16, -12, 0, 6);
  ctx.quadraticCurveTo(-16, -12, -34, 0);
  ctx.lineTo(-28, -44);
  ctx.quadraticCurveTo(-30, -100, 0, -108);
  ctx.closePath(); ctx.fill();
  // sou'wester hat
  ctx.fillStyle = P.finnGhostDim;
  ctx.beginPath(); ctx.ellipse(0, -102, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -108, 16, Math.PI, 0); ctx.fill();
  // hollow eyes
  ctx.fillStyle = '#0b0e1e';
  ctx.beginPath(); ctx.arc(-7, -92, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8, -92, 3.5, 0, Math.PI * 2); ctx.fill();
  // faint name tag
  ctx.fillStyle = 'rgba(191,232,224,0.85)';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('F I N N', 0, -122);
  ctx.restore();
}

// ---- hotspot glow + label ----

function drawHotspots(ctx, game, t, hoverId) {
  const pulse = 0.55 + 0.35 * Math.sin(t * 2.4);
  for (const h of hotspotsFor(game)) {
    const hovered = h.id === hoverId;
    const r = h.r * (hovered ? 1.12 : 1);
    const g = ctx.createRadialGradient(h.x, h.y, 4, h.x, h.y, r);
    g.addColorStop(0, `rgba(255,210,122,${0.5 * pulse + 0.25})`);
    g.addColorStop(0.6, `rgba(255,179,71,${0.22 * pulse})`);
    g.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(h.x, h.y, r, 0, Math.PI * 2); ctx.fill();
    // ring
    ctx.strokeStyle = hovered ? '#ffd27a' : `rgba(255,210,122,${0.55 + 0.3 * pulse})`;
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.arc(h.x, h.y, h.r * 0.62, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    // centre dot
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath(); ctx.arc(h.x, h.y, 4, 0, Math.PI * 2); ctx.fill();
    if (hovered) {
      ctx.font = 'bold 15px Georgia, serif';
      const label = `${h.verb} — ${h.label}`;
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = 'rgba(11,14,30,0.88)';
      ctx.fillRect(h.x - tw / 2 - 10, h.y - h.r - 34, tw + 20, 26);
      ctx.strokeStyle = P.brass;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(h.x - tw / 2 - 10, h.y - h.r - 34, tw + 20, 26);
      ctx.fillStyle = P.paper;
      ctx.textAlign = 'center';
      ctx.fillText(label, h.x, h.y - h.r - 15);
    }
  }
}

// ---- inventory icons (procedural mini-drawings) ----

function drawItemIcon(ctx, id, x, y, s, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 48, s / 48);
  if (id === 'lantern') {
    ctx.fillStyle = P.brass;
    ctx.fillRect(14, 6, 20, 6);
    ctx.fillRect(10, 12, 28, 26);
    ctx.fillStyle = filled ? '#ffd27a' : '#2a2f45';
    ctx.fillRect(15, 17, 18, 16);
    ctx.fillStyle = P.brassDark;
    ctx.fillRect(10, 38, 28, 4);
  } else if (id === 'key') {
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(16, 16, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, 22); ctx.lineTo(40, 38); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(34, 32); ctx.lineTo(40, 26); ctx.moveTo(38, 36); ctx.lineTo(44, 30); ctx.stroke();
  } else if (id === 'oilcan') {
    ctx.fillStyle = '#8a7a5a';
    ctx.fillRect(8, 16, 26, 22);
    ctx.fillStyle = filled ? '#b97a1e' : '#3a3325';
    ctx.fillRect(11, 20, 20, 6);
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(34, 20); ctx.lineTo(44, 8); ctx.stroke();
    ctx.fillStyle = '#8a7a5a';
    ctx.fillRect(6, 10, 12, 6);
  } else if (id === 'crank') {
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(24, 24, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, 24); ctx.lineTo(42, 10); ctx.stroke();
    ctx.beginPath(); ctx.arc(42, 10, 5, 0, Math.PI * 2); ctx.stroke();
  } else if (id === 'compass') {
    ctx.fillStyle = P.brass;
    ctx.beginPath(); ctx.arc(24, 24, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2e6c9';
    ctx.beginPath(); ctx.arc(24, 24, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8e2f23';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(24, 24); ctx.lineTo(30, 14); ctx.stroke();
    ctx.strokeStyle = '#2a2f45';
    ctx.beginPath(); ctx.moveTo(24, 24); ctx.lineTo(18, 33); ctx.stroke();
  }
  ctx.restore();
}

// ---- the frame ----

export function drawFrame(ctx, state, t) {
  const { game, inv, dialogue, hoverId, cursor } = state;
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);

  // scene
  PAINTERS[game.scene](ctx, game, t);
  if (game.scene === 0) drawMara(ctx, 470, 500, t, game);
  if (game.scene === 1) {
    drawMara(ctx, 500, 500, t, game);
    drawFinn(ctx, 305, 430, t, game);
  }
  if (game.scene === 2) drawMara(ctx, 640, 500, t, game);
  drawHotspots(ctx, game, t, hoverId);

  // scene title + progress lamps
  ctx.fillStyle = 'rgba(11,14,30,0.72)';
  ctx.fillRect(16, 14, 330, 34);
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(16, 14, 330, 34);
  ctx.fillStyle = P.paper;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(SCENE_TITLES[['cottage', 'cliff', 'lamp'][game.scene]], 28, 36);
  for (let i = 0; i < 7; i++) {
    const lx = 1180 - i * 22;
    ctx.fillStyle = i < progress(game) ? '#ffd27a' : 'rgba(255,210,122,0.18)';
    ctx.beginPath(); ctx.arc(lx, 31, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(lx, 31, 7, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = P.paperDim;
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('THE LAST LIGHT', 1264, 66);

  // dialogue bar
  ctx.fillStyle = '#10142e';
  ctx.fillRect(DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h);
  ctx.fillStyle = P.brass;
  ctx.fillRect(DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, 3);
  ctx.fillStyle = P.amber;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(dialogue.speaker.toUpperCase(), 24, DIALOGUE.y + 26);
  ctx.fillStyle = P.paper;
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, dialogue.shown, 24, DIALOGUE.y + 52, 1180, 22);

  // inventory strip
  ctx.fillStyle = '#0b0e1e';
  ctx.fillRect(INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h);
  ctx.fillStyle = P.brass;
  ctx.fillRect(INVENTORY.x, INVENTORY.y, INVENTORY.w, 2);
  ctx.fillStyle = P.paperDim;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 24, INVENTORY.y + 26);
  ctx.font = '12px Georgia, serif';
  ctx.fillText('click an object, then click where to use it', 24, INVENTORY.y + 48);
  let ix = 280;
  for (const item of inv.items) {
    const selected = inv.selected === item.id;
    ctx.fillStyle = selected ? 'rgba(255,179,71,0.28)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(ix, INVENTORY.y + 10, 150, 52);
    ctx.strokeStyle = selected ? '#ffd27a' : P.brass;
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.strokeRect(ix, INVENTORY.y + 10, 150, 52);
    const filled = item.id === 'oilcan' ? game.oilCanFilled : item.id === 'lantern' ? game.lanternLit : false;
    drawItemIcon(ctx, item.id, ix + 6, INVENTORY.y + 14, 40, filled);
    ctx.fillStyle = P.paper;
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(item.name, ix + 50, INVENTORY.y + 32);
    ctx.fillStyle = P.paperDim;
    ctx.font = '11px Georgia, serif';
    const extra = item.id === 'oilcan' ? (game.oilCanFilled ? 'full' : 'empty') : item.id === 'lantern' ? (game.lanternLit ? 'lit' : 'unlit') : item.verb;
    ctx.fillText(extra, ix + 50, INVENTORY.y + 50);
    ix += 162;
  }
  // mute + restart buttons
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(1150, INVENTORY.y + 14, 52, 44);
  ctx.strokeStyle = P.brass;
  ctx.strokeRect(1150, INVENTORY.y + 14, 52, 44);
  ctx.fillStyle = P.paper;
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SOUND', 1176, INVENTORY.y + 40);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(1210, INVENTORY.y + 14, 52, 44);
  ctx.strokeStyle = P.brass;
  ctx.strokeRect(1210, INVENTORY.y + 14, 52, 44);
  ctx.fillStyle = P.paper;
  ctx.fillText('AGAIN', 1236, INVENTORY.y + 40);

  // cursor verb label near the mouse
  if (cursor && cursor.x !== undefined && cursor.y < SCENE.h && hoverId) {
    ctx.font = 'bold 13px Georgia, serif';
    const h = hotspotsFor(game).find((x) => x.id === hoverId);
    if (h) {
      const label = h.verb;
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = 'rgba(11,14,30,0.9)';
      ctx.fillRect(cursor.x + 14, cursor.y - 10, tw + 16, 22);
      ctx.fillStyle = '#ffd27a';
      ctx.textAlign = 'left';
      ctx.fillText(label, cursor.x + 22, cursor.y + 6);
    }
  }

  // win overlay — a low banner, so the lit lamp and its beam stay visible
  if (game.won) {
    ctx.fillStyle = 'rgba(5,8,20,0.45)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.fillStyle = 'rgba(11,14,30,0.92)';
    ctx.fillRect(240, 415, 800, 125);
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 2;
    ctx.strokeRect(240, 415, 800, 125);
    ctx.fillStyle = '#ffd27a';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(WIN_TEXT.title, 640, 458);
    ctx.fillStyle = P.paper;
    ctx.font = '16px Georgia, serif';
    wrapText(ctx, WIN_TEXT.body, 280, 484, 720, 24, true);
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, center = false) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  const drawLine = (str) => {
    if (center) ctx.textAlign = 'center';
    ctx.fillText(str, center ? 640 : x, yy);
    yy += lineHeight;
  };
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      drawLine(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) drawLine(line);
}
