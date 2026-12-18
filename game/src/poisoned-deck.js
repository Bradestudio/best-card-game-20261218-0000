// FEED THE WOLF — the poisoned deck: 12 original card types, 36 cards.
// Every attack card is food. The wolf swallows what you play and its next
// bite grows by half the damage — unless the gift was poisoned.

export const SUITS = {
  fang:  { glyph: '♠', name: 'Fang',  color: '#b33a2b' },
  venom: { glyph: '♣', name: 'Venom', color: '#3f7d2c' },
  guard: { glyph: '♦', name: 'Guard', color: '#2b5ea7' },
  heart: { glyph: '♥', name: 'Heart', color: '#a72b5e' },
};

// kind: attack (swallowed -> appetite), poison (swallowed -> sickness),
// guard / trick / heal (never swallowed).
export const CARD_TYPES = [
  { id:'steak',    name:'Honest Steak',   suit:'fang',  cost:1, kind:'attack', dmg:7,  copies:5,
    rule:'Deal 7. The wolf swallows it: +3 Appetite.' },
  { id:'cleaver',  name:'Iron Cleaver',   suit:'fang',  cost:2, kind:'attack', dmg:12, copies:3,
    rule:'Deal 12. Swallowed whole: +6 Appetite.' },
  { id:'portion',  name:"King's Portion", suit:'fang',  cost:3, kind:'attack', dmg:18, copies:2,
    rule:'Deal 18 — and feed the bite +9. Worth it?' },
  { id:'salted',   name:'Salted Wound',   suit:'fang',  cost:1, kind:'attack', dmg:4, poison:2, copies:3,
    rule:'Deal 4, Poison 2. Swallowed: +2 Appetite.' },
  { id:'poisoned', name:'Poisoned Steak', suit:'venom', cost:1, kind:'poison', dmg:3, poison:4, copies:5,
    rule:'Deal 3, Poison 4. Eating it costs 4 Appetite.' },
  { id:'rotten',   name:'Rotten Feast',   suit:'venom', cost:0, kind:'poison', dmg:0, poison:6, heal:2, copies:3,
    rule:'Free gift: Poison 6, heal 2. It cannot refuse.' },
  { id:'bones',    name:'Glass Bones',    suit:'venom', cost:1, kind:'poison', dmg:5, poison:2, weaken:5, copies:3,
    rule:'Deal 5, Poison 2, next bite −5. Crunch.' },
  { id:'shield',   name:'Oak Shield',     suit:'guard', cost:1, kind:'guard', block:9, copies:4,
    rule:'Gain 9 Block. Shields are not food.' },
  { id:'collar',   name:'Mirror Collar',  suit:'guard', cost:2, kind:'guard', block:4, reflect:0.5, copies:2,
    rule:'Gain 4 Block. Reflect half the next bite.' },
  { id:'feint',    name:'Feint & Snatch', suit:'guard', cost:0, kind:'trick', draw:2, copies:3,
    rule:'Draw 2 cards. Bait with the empty hand.' },
  { id:'bell',     name:'Starving Bell',  suit:'venom', cost:2, kind:'trick', resetAppetite:true, copies:1,
    rule:'Ring it: Appetite falls to 0. Dinner forgotten.' },
  { id:'moonmilk', name:'Moonmilk',       suit:'heart', cost:1, kind:'heal', heal:7, copies:2,
    rule:'Heal 7. You are not on the menu. Yet.' },
];

export const DECK_SIZE = CARD_TYPES.reduce((n, c) => n + c.copies, 0); // 36

export function buildDeck(rng) {
  const deck = [];
  let uid = 0;
  for (const type of CARD_TYPES)
    for (let i = 0; i < type.copies; i++) deck.push({ ...type, uid: uid++ });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function cardById(id) {
  const t = CARD_TYPES.find(c => c.id === id);
  return { ...t, uid: 1000 + Math.floor(Math.random() * 0) + id.length };
}
