// FEED THE WOLF — moonlit table renderer: forest, wolf, swallowed gifts,
// parchment hand, intent cards, HUD, title / win / loss screens.

import { SUITS } from './poisoned-deck.js';
import { WOLVES, currentIntent, incomingBite } from './wolf-appetite-engine.js';

export const W = 1280, H = 720;
const F = (s, w = 700) => `${w} ${s}px Georgia, 'Times New Roman', serif`;
const S = (s, w = 700) => `${w} ${s}px Verdana, Geneva, sans-serif`;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r); c.closePath();
}
function text(c, str, x, y, font, color, align = 'center') {
  c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}
function wrap(c, str, x, y, maxW, lh, font, color) {
  c.font = font; c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
  const words = str.split(' '); let line = '', yy = y;
  for (const word of words) {
    if (c.measureText(line + word).width > maxW && line) { c.fillText(line.trim(), x, yy); yy += lh; line = ''; }
    line += word + ' ';
  }
  if (line.trim()) c.fillText(line.trim(), x, yy);
  return yy;
}

export function drawForest(c, t, dawn = 0) {
  const sky = c.createLinearGradient(0, 0, 0, H);
  if (dawn) { sky.addColorStop(0, '#2c3e5e'); sky.addColorStop(.55, '#c97b4a'); sky.addColorStop(1, '#f2c078'); }
  else { sky.addColorStop(0, '#071410'); sky.addColorStop(.55, '#0e2a1e'); sky.addColorStop(1, '#123524'); }
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  // moon + halo
  const mx = 1090, my = 104;
  const halo = c.createRadialGradient(mx, my, 10, mx, my, 190);
  halo.addColorStop(0, 'rgba(255,240,190,.55)'); halo.addColorStop(1, 'rgba(255,240,190,0)');
  c.fillStyle = halo; c.fillRect(mx - 200, my - 200, 400, 400);
  c.fillStyle = dawn ? '#ffe9bb' : '#f4ead0';
  c.beginPath(); c.arc(mx, my, 52, 0, 7); c.fill();
  c.fillStyle = 'rgba(180,160,110,.35)';
  for (const [dx, dy, r] of [[-18,-8,10],[14,16,8],[20,-20,6],[-6,24,5]]) {
    c.beginPath(); c.arc(mx + dx, my + dy, r, 0, 7); c.fill(); }
  // stars
  c.fillStyle = 'rgba(255,255,230,.8)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % W, y = (i * 97) % 300;
    c.globalAlpha = .25 + .55 * Math.abs(Math.sin(t / 900 + i));
    c.fillRect(x, y, 2, 2);
  }
  c.globalAlpha = 1;
  // pine silhouettes, two ridges
  for (const [base, col, step, tall] of [[330,'#0a2016',64,150],[392,'#06170f',48,190]]) {
    c.fillStyle = col;
    for (let x = -30; x < W + 40; x += step) {
      const h = tall * (0.75 + ((x * 37) % 50) / 100);
      c.beginPath();
      c.moveTo(x, base); c.lineTo(x + step * .5, base - h); c.lineTo(x + step, base);
      c.closePath(); c.fill();
      c.fillRect(x + step * .44, base - 6, step * .12, 22);
    }
    c.fillRect(0, base, W, H - base);
  }
  // felt table
  const felt = c.createRadialGradient(640, 470, 80, 640, 470, 760);
  felt.addColorStop(0, '#1e6b45'); felt.addColorStop(.7, '#14502f'); felt.addColorStop(1, '#0a2e1a');
  c.fillStyle = felt;
  c.beginPath(); c.ellipse(640, 540, 780, 300, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(230,200,130,.5)'; c.lineWidth = 4;
  c.beginPath(); c.ellipse(640, 540, 740, 272, 0, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(230,200,130,.18)'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(640, 540, 560, 196, 0, 0, 7); c.stroke();
  // lanterns
  for (const lx of [70, 1210]) {
    const g = c.createRadialGradient(lx, 430, 4, lx, 430, 130);
    g.addColorStop(0, 'rgba(255,190,90,.75)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    c.fillStyle = g; c.fillRect(lx - 140, 290, 280, 280);
    c.fillStyle = '#2a1c0d'; rr(c, lx - 17, 398, 34, 58, 6); c.fill();
    c.fillStyle = '#ffcf7d'; rr(c, lx - 11, 408, 22, 38, 4); c.fill();
    c.strokeStyle = '#120b04'; c.lineWidth = 3; rr(c, lx - 17, 398, 34, 58, 6); c.stroke();
  }
}

// Stylised geometric wolf: body, head, ears, glowing eyes, teeth.
export function drawWolf(c, cx, cy, scale, opts = {}) {
  const { mood = 'hungry', alpha = 1 } = opts;
  c.save(); c.translate(cx, cy); c.scale(scale, scale); c.globalAlpha = alpha;
  const fur = mood === 'dead' ? '#3d4450' : '#232b36';
  const fur2 = mood === 'dead' ? '#565f6e' : '#39434f';
  // tail
  c.fillStyle = fur;
  c.beginPath(); c.moveTo(150, 30); c.quadraticCurveTo(250, -30, 268, -110);
  c.quadraticCurveTo(205, -40, 128, -6); c.closePath(); c.fill();
  // body
  c.beginPath(); c.ellipse(40, 10, 165, 88, -0.08, 0, 7); c.fillStyle = fur; c.fill();
  c.beginPath(); c.ellipse(20, 42, 130, 58, -0.05, 0, 7); c.fillStyle = fur2; c.fill();
  // legs
  c.fillStyle = fur;
  for (const lx of [-95, -55, 95, 135]) { rr(c, lx, 62, 26, 92, 10); c.fill(); }
  c.fillStyle = '#151a21';
  for (const lx of [-100, -60, 90, 130]) { rr(c, lx, 142, 38, 16, 7); c.fill(); }
  // neck ruff (jagged)
  c.fillStyle = fur2; c.beginPath();
  c.moveTo(-88, -96);
  for (let i = 0; i <= 8; i++) c.lineTo(-88 + (i % 2 ? -34 : 6), -96 + i * 26);
  c.lineTo(-40, 96); c.lineTo(-18, -70); c.closePath(); c.fill();
  // head
  c.fillStyle = fur;
  c.beginPath();
  c.moveTo(-196, -38);           // nose tip
  c.lineTo(-150, -86); c.lineTo(-96, -104);   // brow
  c.lineTo(-84, -168); c.lineTo(-52, -112);   // far ear
  c.lineTo(-14, -124); c.lineTo(6, -182); c.lineTo(26, -110); // near ear
  c.lineTo(34, -30); c.lineTo(-30, 44);       // jaw back
  c.lineTo(-128, 34); c.lineTo(-188, 6);      // mouth line
  c.closePath(); c.fill();
  // muzzle shading
  c.fillStyle = fur2;
  c.beginPath(); c.moveTo(-196, -38); c.lineTo(-140, -70); c.lineTo(-96, -30);
  c.lineTo(-128, 22); c.lineTo(-188, 6); c.closePath(); c.fill();
  // nose
  c.fillStyle = '#0b0e13';
  c.beginPath(); c.ellipse(-190, -34, 15, 11, .4, 0, 7); c.fill();
  // open mouth + teeth + tongue
  const open = mood === 'dead' ? 4 : 26;
  c.fillStyle = '#571c22';
  c.beginPath(); c.moveTo(-186, 2); c.lineTo(-96, 10); c.lineTo(-120, 10 + open);
  c.lineTo(-176, 16 + open); c.closePath(); c.fill();
  c.fillStyle = '#e8e2d0';
  for (let i = 0; i < 5; i++) {
    const tx = -182 + i * 20;
    c.beginPath(); c.moveTo(tx, 4 + i); c.lineTo(tx + 7, 4 + i);
    c.lineTo(tx + 3, 4 + i + (i === 0 ? 22 : 13)); c.closePath(); c.fill();
  }
  c.fillStyle = '#c25b6e';
  c.beginPath(); c.ellipse(-140, 14 + open, 30, 8, .15, 0, 7); c.fill();
  // eye
  if (mood === 'dead') {
    c.strokeStyle = '#cfd6df'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(-112, -66); c.lineTo(-88, -44);
    c.moveTo(-88, -66); c.lineTo(-112, -44); c.stroke();
  } else {
    const eg = c.createRadialGradient(-100, -56, 2, -100, -56, 34);
    eg.addColorStop(0, 'rgba(255,190,60,.9)'); eg.addColorStop(1, 'rgba(255,190,60,0)');
    c.fillStyle = eg; c.fillRect(-140, -96, 80, 80);
    c.fillStyle = '#ffb52e';
    c.beginPath(); c.ellipse(-100, -56, 11, 7, -.3, 0, 7); c.fill();
    c.fillStyle = '#140d02';
    c.beginPath(); c.ellipse(-102, -56, 3.5, 6, -.3, 0, 7); c.fill();
  }
  // scar
  c.strokeStyle = 'rgba(220,200,180,.55)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-72, -92); c.lineTo(-52, -58); c.stroke();
  c.restore();
}

export function drawCard(c, card, x, y, w, h, opts = {}) {
  const { selected = false, affordable = true, faceDown = false, mini = false } = opts;
  c.save();
  c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = selected ? 26 : 12;
  c.shadowOffsetY = selected ? 14 : 6;
  const suit = SUITS[card.suit];
  const grad = c.createLinearGradient(x, y, x, y + h);
  if (faceDown) { grad.addColorStop(0, '#3a2c50'); grad.addColorStop(1, '#221838'); }
  else { grad.addColorStop(0, '#fdf6e0'); grad.addColorStop(1, '#ecd9ac'); }
  c.fillStyle = grad; rr(c, x, y, w, h, 12); c.fill();
  c.shadowBlur = 0; c.shadowOffsetY = 0;
  c.strokeStyle = selected ? '#ffd34d' : (faceDown ? '#8d7bb8' : suit.color);
  c.lineWidth = selected ? 5 : 3; rr(c, x, y, w, h, 12); c.stroke();
  if (faceDown) {
    c.strokeStyle = 'rgba(200,180,255,.5)'; c.lineWidth = 2;
    rr(c, x + 9, y + 9, w - 18, h - 18, 8); c.stroke();
    text(c, '☾', x + w / 2, y + h / 2 - 8, F(h * .34), '#cbb8ff');
    text(c, 'WOLF', x + w / 2, y + h - 20, S(11), '#a68fd6');
    c.restore(); return;
  }
  // header band
  c.fillStyle = suit.color; rr(c, x + 4, y + 4, w - 8, mini ? 26 : 34, 8); c.fill();
  text(c, card.name.toUpperCase(), x + w / 2, y + (mini ? 18 : 22),
       S(mini ? 10.5 : 13), '#fff8e6');
  // cost orb
  c.fillStyle = affordable ? '#1c6fb8' : '#7a7a7a';
  c.beginPath(); c.arc(x + 20, y + (mini ? 46 : 58), mini ? 13 : 16, 0, 7); c.fill();
  c.strokeStyle = '#eaf6ff'; c.lineWidth = 2.5; c.stroke();
  text(c, String(card.cost), x + 20, y + (mini ? 47 : 59), S(mini ? 15 : 19), '#ffffff');
  text(c, 'COST', x + 20, y + (mini ? 66 : 84), S(8), '#6b5a33');
  // big value + suit
  const big = card.dmg ? String(card.dmg)
    : card.poison ? '☠' + card.poison
    : card.block ? '⛨' + card.block
    : card.heal ? '♥' + card.heal : '✦';
  text(c, big, x + w / 2 + 12, y + (mini ? 56 : 72), F(mini ? 30 : 44), suit.color);
  text(c, suit.glyph, x + w - 22, y + (mini ? 48 : 60), F(mini ? 22 : 30), suit.color);
  text(c, suit.name.toUpperCase(), x + w - 22, y + (mini ? 66 : 84), S(8), '#6b5a33');
  // kind ribbon: what the wolf does with it
  const ribbon = card.kind === 'attack' ? '🍖 IT EATS THIS'
    : card.kind === 'poison' ? '☠ POISONED GIFT'
    : card.kind === 'guard' ? '⛨ NOT FOOD'
    : card.kind === 'heal' ? '♥ NOT FOOD' : '✦ NOT FOOD';
  c.fillStyle = card.kind === 'attack' ? '#8c2b1d' : card.kind === 'poison' ? '#2f5d1e' : '#4a4232';
  rr(c, x + 8, y + h - (mini ? 52 : 66), w - 16, mini ? 18 : 22, 6); c.fill();
  text(c, ribbon, x + w / 2, y + h - (mini ? 42 : 54), S(mini ? 10 : 12), '#fff3d6');
  if (!mini) wrap(c, card.rule, x + w / 2, y + h - 34, w - 18, 15, S(11.5, 600), '#43351c');
  if (!affordable) { c.fillStyle = 'rgba(30,30,30,.45)'; rr(c, x, y, w, h, 12); c.fill(); }
  c.restore();
}

function bar(c, x, y, w, h, frac, color, label) {
  c.fillStyle = 'rgba(0,0,0,.55)'; rr(c, x, y, w, h, h / 2); c.fill();
  c.fillStyle = color;
  if (frac > 0) { rr(c, x + 2, y + 2, Math.max(h - 4, (w - 4) * Math.min(1, frac)), h - 4, (h - 4) / 2); c.fill(); }
  c.strokeStyle = 'rgba(255,240,200,.65)'; c.lineWidth = 1.5; rr(c, x, y, w, h, h / 2); c.stroke();
  text(c, label, x + w / 2, y + h / 2 + 1, S(13), '#ffffff');
}
function badge(c, x, y, label, bg) {
  c.font = S(13); const w = c.measureText(label).width + 22;
  c.fillStyle = bg; rr(c, x, y, w, 26, 13); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.2; rr(c, x, y, w, 26, 13); c.stroke();
  text(c, label, x + w / 2, y + 14, S(13), '#ffffff');
  return w + 8;
}

export function cardRects(g) {
  const n = g.hand.length, w = 148, h = 206, gap = 14;
  const total = n * w + (n - 1) * gap, x0 = (W - total) / 2;
  return g.hand.map((_, i) => ({ x: x0 + i * (w + gap), y: H - h - 16 - (i === g.selected ? 22 : 0), w, h }));
}
export const END_TURN = { x: 1072, y: 452, w: 178, h: 56 };

export function drawDuel(c, g, t, selfCheck) {
  drawForest(c, t);
  const p = g.player, wolf = g.wolf;
  const bob = Math.sin(t / 420) * 5;
  drawWolf(c, 640, 252 + bob, 1.06, { mood: wolf.hp <= 0 ? 'dead' : 'hungry' });

  // wolf nameplate + HP
  c.fillStyle = 'rgba(6,16,10,.82)'; rr(c, 430, 34, 420, 86, 14); c.fill();
  c.strokeStyle = 'rgba(230,200,130,.7)'; c.lineWidth = 2; rr(c, 430, 34, 420, 86, 14); c.stroke();
  text(c, `🐺 ${wolf.name.toUpperCase()}  ·  WOLF ${g.wolfIndex + 1} OF 3`, 640, 56, F(23), '#ffe9b0');
  bar(c, 462, 74, 356, 24, wolf.hp / wolf.maxHp, '#c23b2a',
      `WOLF HP ${Math.max(0, wolf.hp)} / ${wolf.maxHp}${wolf.armor ? `   ⛨ ARMOR ${wolf.armor}` : ''}`);
  text(c, wolf.blurb, 640, 110, S(11.5, 600), '#cfe3d2');

  // appetite meter — the heart of the game
  const intent = currentIntent(g);
  c.fillStyle = 'rgba(40,8,4,.88)'; rr(c, 452, 128, 376, 52, 12); c.fill();
  c.strokeStyle = '#ff8a5c'; c.lineWidth = 2; rr(c, 452, 128, 376, 52, 12); c.stroke();
  const intentLabel = intent === 'bite' ? `NEXT: BITE ${incomingBite(g)}`
    : intent === 'howl' ? 'NEXT: HOWL +8 ARMOR' : 'NEXT: DEVOUR A HAND CARD';
  text(c, `🍖 APPETITE ${g.appetite}   →   ${intentLabel}`, 640, 146, S(16), '#ffd9a8');
  text(c, `base bite ${wolf.bite} + appetite ${g.appetite}${g.weaken ? ` − weaken ${g.weaken}` : ''}` +
          (g.poison ? `    ☠ POISON ${g.poison}/turn inside it` : ''),
       640, 168, S(11.5, 600), '#f0c9a8');

  // swallowed gifts beside the wolf's belly
  if (g.swallowed.length) {
    text(c, 'SWALLOWED GIFTS ↓', 1012, 202, S(12), '#ffd9a8');
    g.swallowed.slice(-3).forEach((card, i) => {
      c.save(); c.translate(952 + i * 62, 268 + (i % 2) * 14); c.rotate((i - 1) * .16);
      drawCard(c, card, -34, -48, 68, 96, { mini: true });
      c.restore();
    });
  }

  // wolf's hand (intent cards, top-left)
  c.fillStyle = 'rgba(6,16,10,.78)'; rr(c, 26, 26, 300, 168, 14); c.fill();
  c.strokeStyle = 'rgba(230,200,130,.55)'; c.lineWidth = 2; rr(c, 26, 26, 300, 168, 14); c.stroke();
  text(c, "WOLF'S HAND — INTENT", 176, 48, S(13), '#ffe9b0');
  wolf.pattern.forEach((kind, i) => {
    const x = 48 + i * 54, y = 66, active = i === (g.intentIndex % wolf.pattern.length);
    c.fillStyle = active ? '#7a1f14' : '#243528'; rr(c, x, y, 46, 64, 7); c.fill();
    c.strokeStyle = active ? '#ffd34d' : 'rgba(255,255,255,.35)';
    c.lineWidth = active ? 3.5 : 1.5; rr(c, x, y, 46, 64, 7); c.stroke();
    text(c, kind === 'bite' ? '🦷' : kind === 'howl' ? '🌕' : '🐾', x + 23, y + 24, S(20), '#fff');
    text(c, kind.toUpperCase(), x + 23, y + 50, S(8.5), active ? '#ffe9b0' : '#b9cdbd');
  });
  text(c, 'it telegraphs every move — plan the gift', 176, 156, S(11, 600), '#cfe3d2');
  text(c, `TURN ${g.turn}   ·   SCORE ${g.score}`, 176, 178, S(13), '#ffffff');

  // progression pips (top-right)
  c.fillStyle = 'rgba(6,16,10,.78)'; rr(c, 954, 26, 300, 96, 14); c.fill();
  c.strokeStyle = 'rgba(230,200,130,.55)'; c.lineWidth = 2; rr(c, 954, 26, 300, 96, 14); c.stroke();
  text(c, 'THREE WOLVES TO DAWN', 1104, 48, S(13), '#ffe9b0');
  WOLVES.forEach((w, i) => {
    const x = 990 + i * 82;
    text(c, i < g.wolfIndex ? '☠' : i === g.wolfIndex ? '🐺' : '☾', x + 30, 80, S(24), '#fff');
    text(c, `${w.hp} HP`, x + 30, 106, S(10.5), i === g.wolfIndex ? '#ffd34d' : '#b9cdbd');
  });

  // log line
  c.fillStyle = 'rgba(0,0,0,.62)'; rr(c, 240, 392, 800, 40, 20); c.fill();
  wrap(c, g.log, 640, 413, 770, 18, S(14.5, 600), '#fdf3d8');

  // player panel (left)
  c.fillStyle = 'rgba(6,16,10,.85)'; rr(c, 20, 452, 208, 150, 14); c.fill();
  c.strokeStyle = 'rgba(230,200,130,.6)'; c.lineWidth = 2; rr(c, 20, 452, 208, 150, 14); c.stroke();
  text(c, '🏹 YOU, THE HUNTER', 124, 476, F(17), '#ffe9b0');
  bar(c, 36, 494, 176, 24, p.hp / p.maxHp, '#3f9e4d', `YOUR HP ${p.hp} / ${p.maxHp}`);
  let bx = 36;
  if (p.block) bx += badge(c, bx, 528, `⛨ BLOCK ${p.block}`, '#2b5ea7');
  if (p.reflect) bx += badge(c, bx, 528, '🪞 REFLECT ½', '#5e2b8c');
  if (g.poison) bx += badge(c, bx, 528, `☠ POISON ${g.poison}`, '#2f5d1e');
  for (let i = 0; i < p.maxEnergy; i++) {
    c.fillStyle = i < p.energy ? '#ffd34d' : 'rgba(255,255,255,.18)';
    c.beginPath(); c.arc(54 + i * 34, 580, 13, 0, 7); c.fill();
    text(c, '⚡', 54 + i * 34, 581, S(13), i < p.energy ? '#6b4a00' : '#888');
  }
  text(c, `ENERGY ${p.energy}/${p.maxEnergy}`, 176, 580, S(11.5), '#ffe9b0');

  // deck / discard (right)
  text(c, `🂠 DECK ${g.deck.length}`, 1160, 548, S(14), '#e8f2e4');
  text(c, `DISCARD ${g.discard.length}`, 1160, 574, S(12, 600), '#b9cdbd');
  text(c, `played ${g.stats.played} · swallowed ${g.stats.swallowed}`, 1160, 598, S(11, 600), '#9db8a4');

  // end turn button
  const pulse = 1 + Math.sin(t / 300) * .02;
  c.save(); c.translate(END_TURN.x + END_TURN.w / 2, END_TURN.y + END_TURN.h / 2); c.scale(pulse, pulse);
  c.fillStyle = '#a8321f'; rr(c, -END_TURN.w / 2, -END_TURN.h / 2, END_TURN.w, END_TURN.h, 14); c.fill();
  c.strokeStyle = '#ffd34d'; c.lineWidth = 3; rr(c, -END_TURN.w / 2, -END_TURN.h / 2, END_TURN.w, END_TURN.h, 14); c.stroke();
  text(c, 'END TURN  [E]', 0, 1, S(19), '#fff3d6');
  c.restore();

  // hand
  const rects = cardRects(g);
  g.hand.forEach((card, i) => {
    drawCard(c, card, rects[i].x, rects[i].y, rects[i].w, rects[i].h,
             { selected: i === g.selected, affordable: card.cost <= p.energy });
    c.fillStyle = 'rgba(0,0,0,.7)';
    c.beginPath(); c.arc(rects[i].x + rects[i].w / 2, rects[i].y - 16, 13, 0, 7); c.fill();
    text(c, String(i + 1), rects[i].x + rects[i].w / 2, rects[i].y - 15, S(14), '#ffd34d');
  });
  text(c, 'click a card or press 1–5 to play it · E ends turn · every attack you play, it eats',
       640, 706, S(12, 600), 'rgba(240,248,238,.85)');
}

export function drawTitle(c, g, t, selfCheck) {
  drawForest(c, t);
  drawWolf(c, 880, 300 + Math.sin(t / 420) * 5, 1.25);
  c.fillStyle = 'rgba(4,12,8,.72)'; rr(c, 56, 52, 640, 616, 22); c.fill();
  c.strokeStyle = 'rgba(230,200,130,.75)'; c.lineWidth = 2.5; rr(c, 56, 52, 640, 616, 22); c.stroke();
  text(c, 'FEED THE WOLF', 376, 122, F(66), '#ffe9b0');
  wrap(c, 'Every card you play, the wolf swallows — and bites back harder. ' +
          'Win by poisoning your own gifts.',
       376, 188, 560, 30, F(24, 600), '#fdf3d8');
  const steps = [
    ['1  🍖 ATTACK = FOOD', 'A 12-damage cleaver feeds +6 Appetite onto its next bite.'],
    ['2  ☠ POISON THE GIFT', 'Poisoned steak ticks inside it and starves its Appetite.'],
    ['3  🦷 READ ITS HAND', 'Bite, Howl or Devour is telegraphed — guard the big one.'],
  ];
  steps.forEach(([head, body], i) => {
    const y = 262 + i * 78;
    c.fillStyle = 'rgba(255,240,200,.08)'; rr(c, 96, y - 32, 560, 66, 12); c.fill();
    text(c, head, 376, y - 12, S(17), '#ffd34d');
    text(c, body, 376, y + 14, S(13.5, 600), '#e6f0e2');
  });
  // three wolves strip
  WOLVES.forEach((w, i) => {
    const x = 116 + i * 192;
    c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, x, 500, 176, 74, 12); c.fill();
    c.strokeStyle = 'rgba(230,200,130,.5)'; c.lineWidth = 1.5; rr(c, x, 500, 176, 74, 12); c.stroke();
    text(c, `🐺 ${w.name}`, x + 88, 524, S(13.5), '#ffe9b0');
    text(c, `${w.hp} HP · bite ${w.bite}`, x + 88, 550, S(12.5, 600), '#cfe3d2');
  });
  text(c, `12 card types · 36-card deck · 3 wolves · self-check: ${selfCheck.duels} simulated duels, ` +
          `${selfCheck.winRate}% hunter wins, avg ${selfCheck.avgTurns} turns`,
       376, 604, S(12.5, 600), '#9fd8ae');
  const blink = Math.sin(t / 350) > -0.25;
  if (blink) text(c, '▶  PRESS ENTER OR CLICK TO HUNT', 376, 642, S(19), '#ffd34d');
  text(c, 'keys 1–5 play · E end turn · mouse works too', 880, 560, S(13, 600), '#e6f0e2');
  text(c, 'YOUR HP 32 · ENERGY 3/TURN · HAND 5', 880, 590, S(13), '#ffe9b0');
}

function statsPanel(c, g, title, lines, accent) {
  c.fillStyle = 'rgba(4,12,8,.85)'; rr(c, 340, 150, 600, 430, 22); c.fill();
  c.strokeStyle = accent; c.lineWidth = 3; rr(c, 340, 150, 600, 430, 22); c.stroke();
  text(c, title, 640, 212, F(54), accent);
  lines.forEach((line, i) => text(c, line, 640, 272 + i * 40, S(18, 600), '#fdf3d8'));
  text(c, `FINAL SCORE ${g.score}`, 640, 272 + lines.length * 40 + 14, S(26), '#ffd34d');
  text(c, 'PRESS ENTER TO HUNT AGAIN', 640, 552, S(16), '#ffffff');
}

export function drawWin(c, g, t) {
  drawForest(c, t, 1);
  drawWolf(c, 640, 600, 1.0, { mood: 'dead' });
  text(c, '☀ DAWN BREAKS', 640, 84, F(30), '#fff3d6');
  statsPanel(c, g, '🏆 YOU STARVED IT', [
    'All 3 wolves dead — the last one full of your poison.',
    `Cards played ${g.stats.played} · swallowed by wolves ${g.stats.swallowed}`,
    `Damage dealt ${g.stats.damageDealt} · of it poison ${g.stats.poisonDealt}`,
    `Bites taken ${g.stats.bitesTaken} · HP left ${g.player.hp}/32 · turns ${g.turn}`,
  ], '#ffd34d');
}

export function drawLoss(c, g, t) {
  drawForest(c, t);
  drawWolf(c, 640, 300 + Math.sin(t / 420) * 5, 1.7);
  // swallowed trophy cards
  g.swallowed.slice(-3).forEach((card, i) => {
    c.save(); c.translate(180 + i * 460, 632); c.rotate((i - 1) * .12);
    drawCard(c, card, -52, -72, 104, 144, { mini: true });
    c.restore();
  });
  text(c, 'these fed the bite that killed you', 640, 688, S(13, 600), '#f0c9a8');
  statsPanel(c, g, '🦷 IT ATE WELL', [
    `You fell on turn ${g.turn} to ${g.wolf.name} (${Math.max(0, g.wolf.hp)} HP left).`,
    `Cards played ${g.stats.played} · swallowed ${g.stats.swallowed} · appetite ${g.appetite}`,
    `Damage dealt ${g.stats.damageDealt} · poison only ${g.stats.poisonDealt} — poison more.`,
    `Wolves slain ${g.stats.wolvesSlain} of 3 · bites taken ${g.stats.bitesTaken}`,
  ], '#ff8a5c');
}
