// FEED THE WOLF — appetite engine: turns, swallowing, poison, wolf intents.
// Pure rules, no DOM: the same engine runs the game and the 200-duel self-check.

import { buildDeck, cardById } from './poisoned-deck.js';

export const WOLVES = [
  { name:'Ash Pup',        hp:30, bite:6,  pattern:['bite','bite','devour','bite','howl'],
    blurb:'Small teeth. Bottomless stomach.' },
  { name:'Alpha of Pines', hp:46, bite:8,  pattern:['bite','devour','bite','howl','bite'],
    blurb:'It has eaten hunters who brought only swords.' },
  { name:'The Moon Wolf',  hp:66, bite:10,  pattern:['devour','bite','howl','bite','bite'],
    blurb:'Every gift you ever gave it is still inside.' },
];

export function seededRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function newGame(seed = 7) {
  const rng = seededRng(seed);
  const g = {
    screen:'title', seed, rng, turn:1, wolfIndex:0,
    player:{ hp:32, maxHp:32, block:0, energy:3, maxEnergy:3, reflect:0 },
    wolf:null, deck:buildDeck(rng), hand:[], discard:[], swallowed:[],
    appetite:0, poison:0, weaken:0, intentIndex:0,
    score:0, stats:{ played:0, swallowed:0, poisonDealt:0, damageDealt:0, bitesTaken:0, wolvesSlain:0 },
    log:'The wolf is watching your hands, not your face.',
    selected:0, flash:'', shake:0,
  };
  summonWolf(g, 0);
  drawCards(g, 5);
  return g;
}

export function summonWolf(g, index) {
  const w = WOLVES[index];
  g.wolfIndex = index;
  g.wolf = { ...w, hp:w.hp, maxHp:w.hp, armor:0 };
  g.appetite = 0; g.poison = 0; g.weaken = 0; g.swallowed = []; g.intentIndex = 0;
}

export function drawCards(g, n) {
  for (let i = 0; i < n; i++) {
    if (g.deck.length === 0) { g.deck = g.discard; g.discard = [];
      for (let k = g.deck.length - 1; k > 0; k--) {
        const j = Math.floor(g.rng() * (k + 1)); [g.deck[k], g.deck[j]] = [g.deck[j], g.deck[k]]; } }
    if (g.deck.length) g.hand.push(g.deck.pop());
  }
}

export function currentIntent(g) {
  return g.wolf.pattern[g.intentIndex % g.wolf.pattern.length];
}
export function incomingBite(g) {
  return Math.max(0, g.wolf.bite + g.appetite - g.weaken);
}

function hurtWolf(g, amount, source) {
  const blocked = Math.min(g.wolf.armor, amount);
  g.wolf.armor -= blocked;
  const dealt = amount - blocked;
  g.wolf.hp -= dealt;
  g.stats.damageDealt += dealt;
  if (source === 'poison') g.stats.poisonDealt += dealt;
  g.score += dealt * 10;
  return dealt;
}

// The inversion: attack cards are swallowed and feed Appetite;
// poisoned gifts are swallowed too — and make the wolf sick.
export function playCard(g, handIndex) {
  if (g.screen !== 'duel') return false;
  const card = g.hand[handIndex];
  if (!card || card.cost > g.player.energy) { g.log = 'Not enough energy for that gift.'; return false; }
  g.hand.splice(handIndex, 1);
  g.player.energy -= card.cost;
  g.stats.played++;
  const p = g.player;
  if (card.dmg) hurtWolf(g, card.dmg, 'card');
  if (card.poison) { g.poison += card.poison; }
  if (card.block) p.block += card.block;
  if (card.reflect) p.reflect = card.reflect;
  if (card.heal) p.hp = Math.min(p.maxHp, p.hp + card.heal);
  if (card.draw) drawCards(g, card.draw);
  if (card.weaken) g.weaken += card.weaken;
  if (card.resetAppetite) { g.appetite = 0; g.swallowed = []; }
  if (card.kind === 'attack') {
    const fed = Math.floor((card.dmg || 0) / 2);
    g.appetite += fed; g.swallowed.push(card); g.stats.swallowed++;
    g.log = `${card.name} hits for ${card.dmg} — then the wolf swallows it. Appetite +${fed} → bite ${incomingBite(g)}.`;
  } else if (card.kind === 'poison') {
    const lost = Math.min(g.appetite, card.poison || 0);
    g.appetite -= lost; g.swallowed.push(card); g.stats.swallowed++;
    g.log = `It eats the ${card.name}. Poison ${g.poison} festers; Appetite −${lost}.`;
  } else {
    g.discard.push(card);
    g.log = `${card.name}. The wolf gets nothing to eat.`;
  }
  g.flash = card.id;
  checkWolfDeath(g);
  return true;
}

function checkWolfDeath(g) {
  if (g.wolf.hp > 0 || g.screen !== 'duel') return;
  g.stats.wolvesSlain++;
  g.score += 500;
  if (g.wolfIndex >= WOLVES.length - 1) {
    g.screen = 'win';
    g.score += g.player.hp * 25;
    g.log = 'The Moon Wolf folds around everything it ever ate.';
  } else {
    const next = g.wolfIndex + 1;
    g.player.hp = Math.min(g.player.maxHp, g.player.hp + 6);
    summonWolf(g, next);
    g.player.energy = g.player.maxEnergy;
    g.log = `${WOLVES[next].name} steps over the body. You recover 6 HP.`;
  }
}

export function endTurn(g) {
  if (g.screen !== 'duel') return;
  const p = g.player;
  // Poison ticks first: the gift works from inside.
  if (g.poison > 0) {
    const dealt = hurtWolf(g, g.poison, 'poison');
    g.log = `Poison burns for ${dealt}. `;
    g.poison = Math.max(0, g.poison - 1);
    checkWolfDeath(g);
    if (g.screen !== 'duel') return;
  }
  const intent = currentIntent(g);
  g.intentIndex++;
  if (intent === 'bite') {
    const bite = incomingBite(g);
    const blocked = Math.min(p.block, bite);
    p.block -= blocked;
    let taken = bite - blocked;
    p.hp -= taken; g.stats.bitesTaken += taken;
    let extra = '';
    if (p.reflect > 0 && taken > 0) {
      const back = Math.floor(taken * p.reflect);
      hurtWolf(g, back, 'reflect'); extra = ` Mirror Collar returns ${back}.`;
    }
    g.log += `The wolf bites for ${bite} (${blocked} blocked, ${taken} through).${extra}`;
    g.appetite = 0; g.swallowed = []; g.weaken = 0; p.reflect = 0; g.shake = 1;
  } else if (intent === 'howl') {
    g.wolf.armor += 8;
    g.log += `It howls and its hide hardens: +8 Armor. Appetite keeps growing…`;
  } else if (intent === 'devour') {
    if (g.hand.length) {
      const i = Math.floor(g.rng() * g.hand.length);
      const stolen = g.hand.splice(i, 1)[0];
      if (stolen.kind === 'poison') { g.poison += stolen.poison || 0;
        g.log += `It snatches ${stolen.name} from your hand — and poisons itself.`; }
      else if (stolen.kind === 'attack') { const fed = Math.floor((stolen.dmg||0)/2);
        g.appetite += fed; g.swallowed.push(stolen);
        g.log += `It snatches ${stolen.name} from your hand and eats it: Appetite +${fed}.`; }
      else g.log += `It snatches ${stolen.name} from your hand and spits it out.`;
      g.stats.swallowed++;
    } else g.log += 'It lunges for your hand — empty.';
  }
  checkWolfDeath(g);
  if (p.hp <= 0) { p.hp = 0; g.screen = 'loss';
    g.log = 'You fed it too well. The forest keeps your recipes.'; return; }
  g.turn++;
  p.energy = p.maxEnergy;
  p.block = 0;
  drawCards(g, Math.max(0, 5 - g.hand.length));
  g.selected = 0;
}

// Heuristic hunter used for the self-check: poison first, guard big bites,
// never feed a killing appetite unless it kills the wolf first.
export function autopilotTurn(g) {
  let guard = 0;
  while (g.screen === 'duel' && guard++ < 12) {
    const bite = incomingBite(g);
    const idx = g.hand.findIndex(c => c.cost <= g.player.energy && (
      (c.kind === 'poison') ||
      (c.id === 'bell' && g.appetite >= 6) ||
      (c.kind === 'guard' && bite >= 10 && g.player.block < bite) ||
      (c.kind === 'heal' && g.player.hp <= 14) ||
      (c.kind === 'trick' && c.draw) ||
      (c.kind === 'attack' && (g.wolf.hp <= c.dmg || bite + Math.floor(c.dmg/2) <= 12))
    ));
    if (idx < 0) break;
    if (!playCard(g, idx)) break;
  }
  if (g.screen === 'duel') endTurn(g);
}

export function selfCheck(duels = 200) {
  let wins = 0, turns = 0;
  for (let i = 0; i < duels; i++) {
    const g = newGame(1000 + i * 37);
    g.screen = 'duel';
    let t = 0;
    while (g.screen === 'duel' && t++ < 80) autopilotTurn(g);
    if (g.screen === 'win') wins++;
    turns += g.turn;
  }
  return { duels, wins, winRate: Math.round(100 * wins / duels),
           avgTurns: Math.round(10 * turns / duels) / 10 };
}

// Deterministic staged scenes for screenshots (real engine states).
export function stageShot(name) {
  const g = newGame(42);
  if (name === 'title') { g.screen = 'title'; return g; }
  g.screen = 'duel';
  if (name === 'duel') {
    summonWolf(g, 1);
    g.wolf.hp = 27; g.wolf.armor = 4; g.turn = 6;
    g.player.hp = 23; g.player.block = 6; g.player.energy = 2;
    g.appetite = 7; g.poison = 5; g.score = 1840;
    g.hand = ['poisoned','cleaver','shield','rotten','portion'].map(cardById);
    g.swallowed = ['steak','salted'].map(cardById);
    g.stats = { played:11, swallowed:8, poisonDealt:14, damageDealt:63, bitesTaken:17, wolvesSlain:1 };
    g.log = 'It swallowed your Honest Steak. Bite is now 15 — poison it or guard.';
  } else if (name === 'win') {
    summonWolf(g, 2); g.wolf.hp = 0; g.turn = 17; g.player.hp = 14;
    g.score = 3265; g.screen = 'win';
    g.stats = { played:34, swallowed:26, poisonDealt:71, damageDealt:124, bitesTaken:41, wolvesSlain:3 };
    g.log = 'The Moon Wolf folds around everything it ever ate.';
  } else if (name === 'loss') {
    summonWolf(g, 2); g.wolf.hp = 31; g.turn = 12; g.player.hp = 0;
    g.appetite = 12; g.score = 1490; g.screen = 'loss';
    g.swallowed = ['portion','cleaver','steak'].map(cardById);
    g.stats = { played:22, swallowed:19, poisonDealt:18, damageDealt:88, bitesTaken:52, wolvesSlain:2 };
    g.log = 'You fed it too well. The forest keeps your recipes.';
  }
  return g;
}
