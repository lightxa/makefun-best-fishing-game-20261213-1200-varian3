// Slackwater Ledger: dawn in a mangrove estuary. Data tables only: the three
// casting spots, the baits, the fish that live here, and the shop shelf.
// Spots and tides matter: each spot favours different species, each bait
// tempts a different crowd, and the turning tide moves the best water.
export const VIEW = { width: 1280, height: 720 };
export const WATER_Y = 330;
export const DAY_SECONDS = 240;
export const TIDE_SECONDS = 60;
export const GOAL_COINS = 320;

// x ranges are where a cast can land; depth is how far the bobber sinks.
export const SPOTS = [
  { id: 'roots', name: 'Mangrove Roots', key: '1', x0: 430, x1: 640, depth: 0.45,
    note: 'shade and snags, snapper country' },
  { id: 'channel', name: 'Old Channel', key: '2', x0: 650, x1: 880, depth: 0.8,
    note: 'deep run, the big travellers pass' },
  { id: 'flat', name: 'Mudflat Edge', key: '3', x0: 890, x1: 1120, depth: 0.3,
    note: 'warm shallows, quick small bites' },
];

export const BAITS = [
  { id: 'shrimp', name: 'Live Shrimp', note: 'everything nibbles, nothing huge' },
  { id: 'crab', name: 'Mud Crab', note: 'snapper and drum cannot resist' },
  { id: 'spoon', name: 'Brass Spoon', note: 'flash for hunters: snook, tarpon' },
];

// weight kg range, coins per kg, strength 0..1 (how hard it runs),
// spots/baits it favours, body colours for the renderer.
export const SPECIES = [
  { id: 'mullet', name: 'Silver Mullet', kg: [0.3, 1.1], price: 7, strength: 0.22,
    spots: ['flat', 'roots'], baits: ['shrimp'], body: '#c8d6d2', fin: '#7d9791', stripe: '#8fb3aa' },
  { id: 'perch', name: 'Glass Perch', kg: [0.2, 0.7], price: 10, strength: 0.18,
    spots: ['roots', 'flat'], baits: ['shrimp', 'spoon'], body: '#e8d98a', fin: '#c2a94e', stripe: '#fff3b0' },
  { id: 'snapper', name: 'Mangrove Snapper', kg: [0.8, 3.4], price: 16, strength: 0.48,
    spots: ['roots', 'channel'], baits: ['crab', 'shrimp'], body: '#c96f4a', fin: '#8f4526', stripe: '#e8a37c' },
  { id: 'drum', name: 'Black Drum', kg: [1.5, 6.0], price: 12, strength: 0.62,
    spots: ['channel', 'roots'], baits: ['crab'], body: '#5d6a72', fin: '#39434a', stripe: '#2e383e' },
  { id: 'snook', name: 'Estuary Snook', kg: [1.2, 5.2], price: 20, strength: 0.7,
    spots: ['channel', 'flat'], baits: ['spoon', 'shrimp'], body: '#a9b86b', fin: '#6d7c3c', stripe: '#22281a' },
  { id: 'tarpon', name: 'Silver Tarpon', kg: [3.0, 9.0], price: 20, strength: 0.92,
    spots: ['channel'], baits: ['spoon'], body: '#dfe9ec', fin: '#93a8ae', stripe: '#ffffff' },
  { id: 'catfish', name: 'Whisker Catfish', kg: [0.9, 4.2], price: 9, strength: 0.55,
    spots: ['flat', 'channel'], baits: ['crab', 'shrimp'], body: '#7a6a58', fin: '#4e4234', stripe: '#a08a6e' },
  { id: 'ray', name: 'Mudflat Ray', kg: [2.0, 8.0], price: 16, strength: 0.8,
    spots: ['flat'], baits: ['crab'], body: '#8a7a5c', fin: '#5f5138', stripe: '#c9b489' },
];

export const UPGRADES = [
  { id: 'rod', name: 'Bamboo Rod +', cost: 45, note: 'reel 25% faster, kinder tension' },
  { id: 'line', name: 'Braided Line', cost: 70, note: 'line holds 40% more strain' },
  { id: 'lure', name: 'Lucky Spoon', cost: 55, note: 'bites come sooner, rarer fish' },
];

// Tide phases in order; `hot` is the spot the tide feeds this phase.
export const TIDES = [
  { name: 'First Light', hot: 'flat' },
  { name: 'Flood Tide', hot: 'roots' },
  { name: 'High Slack', hot: 'channel' },
  { name: 'Ebb Tide', hot: 'flat' },
];
