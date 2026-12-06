// config.js — one job: every fixed number and colour of THE LAST LIGHT.
// A storm-lashed lighthouse at night: deep indigo sea and sky, warm amber
// lamp-light, teal foam, brass fittings. One palette through everything.

export const VIEW = { w: 1280, h: 720 };
export const SCENE = { x: 0, y: 0, w: 1280, h: 560 };
export const DIALOGUE = { x: 0, y: 560, w: 1280, h: 88 };
export const INVENTORY = { x: 0, y: 648, w: 1280, h: 72 };

export const PALETTE = {
  skyTop: '#0a0e2a',
  skyMid: '#141b3d',
  skyLow: '#1d2a52',
  seaDeep: '#0a1f33',
  sea: '#0e2a3f',
  foam: '#3fd2c0',
  foamDim: '#2a8f84',
  amber: '#ffb347',
  amberHot: '#ffd27a',
  amberDim: '#b97a1e',
  brass: '#c9a227',
  brassDark: '#7d6414',
  wood: '#4a3220',
  woodDark: '#2e1f13',
  stone: '#3a3f58',
  stoneDark: '#232742',
  ink: '#0b0e1e',
  paper: '#f2e6c9',
  paperDim: '#cbbd97',
  maraCloak: '#8e2f23',
  maraCloakDark: '#5e1d15',
  maraSkin: '#e8b98d',
  maraHair: '#2a1a12',
  finnGhost: '#bfe8e0',
  finnGhostDim: '#7fb8ad',
  glow: 'rgba(255, 179, 71, 0.85)',
};

export const SCENES = ['cottage', 'cliff', 'lamp'];
export const SCENE_TITLES = {
  cottage: "The Keeper's Cottage — Gull Rock",
  cliff: 'The Cliff Path — the storm is coming',
  lamp: 'The Lamp Room — the great lamp',
};

export const WIN_TEXT = {
  title: 'THE LIGHT HOLDS',
  body: 'The beam sweeps the black sea — and far out in the storm, the ship answers with three flashes. Dawn will find Gull Rock still standing.',
};
