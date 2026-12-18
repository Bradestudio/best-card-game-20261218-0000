// FEED THE WOLF — boot, input (keyboard + mouse), loop, screenshot staging.

import { newGame, playCard, endTurn, selfCheck, stageShot } from './wolf-appetite-engine.js';
import { W, H, drawDuel, drawTitle, drawWin, drawLoss, cardRects, END_TURN }
  from './moonlit-table-renderer.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const CHECK = selfCheck(200); // real proof numbers, shown on the title screen

let game = shot ? stageShot(shot) : newGame(Number(params.get('seed')) || 7);
let mouse = { x: -1, y: -1 };

function fit() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = W; canvas.height = H;
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
  canvas.style.left = `${(innerWidth - W * scale) / 2}px`;
  canvas.style.top = `${(innerHeight - H * scale) / 2}px`;
}
addEventListener('resize', fit); fit();

function announce() {
  status.textContent = `${game.log} Your HP ${game.player.hp}, wolf HP ${Math.max(0, game.wolf.hp)}, ` +
    `appetite ${game.appetite}, poison ${game.poison}, score ${game.score}.`;
}
function startHunt() {
  game = newGame(7 + Math.floor(Math.random() * 100000));
  game.screen = 'duel';
  game.log = 'Ash Pup circles the table. Feed it carefully.';
  announce();
}

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (game.screen === 'title' || game.screen === 'win' || game.screen === 'loss') {
    if (k === 'enter' || k === ' ') { e.preventDefault(); startHunt(); }
    return;
  }
  if (k >= '1' && k <= '9') {
    const i = Number(k) - 1;
    if (i < game.hand.length) { game.selected = i; playCard(game, i); announce(); }
  } else if (k === 'arrowleft') game.selected = Math.max(0, game.selected - 1);
  else if (k === 'arrowright') game.selected = Math.min(game.hand.length - 1, game.selected + 1);
  else if (k === 'enter' || k === ' ') { e.preventDefault(); playCard(game, game.selected); announce(); }
  else if (k === 'e') { endTurn(game); announce(); }
});

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
canvas.addEventListener('mousemove', (e) => {
  mouse = toGame(e);
  if (game.screen !== 'duel') return;
  const rects = cardRects(game);
  const i = rects.findIndex(r => mouse.x >= r.x && mouse.x <= r.x + r.w &&
                                 mouse.y >= r.y - 24 && mouse.y <= r.y + r.h);
  if (i >= 0) game.selected = i;
});
canvas.addEventListener('click', (e) => {
  const m = toGame(e);
  if (game.screen !== 'duel') { startHunt(); return; }
  if (m.x >= END_TURN.x && m.x <= END_TURN.x + END_TURN.w &&
      m.y >= END_TURN.y && m.y <= END_TURN.y + END_TURN.h) {
    endTurn(game); announce(); return;
  }
  const rects = cardRects(game);
  const i = rects.findIndex(r => m.x >= r.x && m.x <= r.x + r.w &&
                                 m.y >= r.y - 24 && m.y <= r.y + r.h);
  if (i >= 0) { game.selected = i; playCard(game, i); announce(); }
});

// Tiny WebAudio growls/chimes, created on first input (no audio files).
let audio = null;
function tone(freq, dur, type = 'sine', gain = 0.05) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is optional */ }
}
addEventListener('pointerdown', () => tone(196, .18, 'triangle'));
addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'e') tone(82, .4, 'sawtooth', .04); });

const t0 = performance.now();
function frame(now) {
  const t = shot ? 900 : now - t0; // staged shots render one fixed frame
  if (game.screen === 'title') drawTitle(ctx, game, t, CHECK);
  else if (game.screen === 'win') drawWin(ctx, game, t);
  else if (game.screen === 'loss') drawLoss(ctx, game, t);
  else drawDuel(ctx, game, t, CHECK);
  requestAnimationFrame(frame);
}
frame(performance.now()); // first paint synchronously, then animate
announce();
