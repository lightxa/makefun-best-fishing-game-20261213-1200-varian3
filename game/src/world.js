// The whole game as a pure simulation: cast, wait, strike, reel, ledger.
// No DOM, no clock of its own; main.js feeds it fixed steps and intents,
// shots.js feeds it the same steps to stage honest screenshots.
import { BAITS, DAY_SECONDS, GOAL_COINS, SPOTS, SPECIES, TIDE_SECONDS, TIDES, UPGRADES, WATER_Y } from './config.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function spotAt(x) {
  return SPOTS.find((sp) => x >= sp.x0 && x <= sp.x1) || SPOTS[1];
}

export class World {
  constructor(seed = 7) {
    this.rng = makeRng(seed);
    this.reset();
  }

  reset() {
    this.phase = 'title'; // title aim charge cast wait bite reel caught over
    this.time = 0;
    this.dayLeft = DAY_SECONDS;
    this.aimX = 760;
    this.power = 0;
    this.powerDir = 1;
    this.bobber = { x: 760, y: WATER_Y, dip: 0 };
    this.castFrom = null;
    this.castT = 0;
    this.spot = SPOTS[1];
    this.bait = 0;
    this.fish = null; // {species, kg, x, y, dir, stamina, runT, runDir}
    this.waitT = 0;
    this.nibbleT = 0;
    this.biteT = 0;
    this.distance = 0; // 100 far, 0 landed
    this.tension = 0;
    this.lean = 0;
    this.perfect = false;
    this.coins = 0;
    this.caughtCount = 0;
    this.lostCount = 0;
    this.ledger = []; // {name, kg, coins}
    this.best = null;
    this.owned = { rod: 0, line: 0, lure: 0 };
    this.shopOpen = false;
    this.message = 'Press SPACE or click to start the dawn watch.';
    this.flash = '';
    this.flashT = 0;
    this.splashes = [];
    this.events = [];
    this.lastCatch = null;
  }

  tide() {
    const i = Math.floor(this.time / TIDE_SECONDS) % TIDES.length;
    return TIDES[i];
  }

  startDay() {
    const keepSeed = this.rng;
    this.reset();
    this.rng = keepSeed;
    this.phase = 'aim';
    this.message = 'Aim with mouse or arrows. Hold SPACE to charge, release to cast.';
  }

  pickSpecies() {
    const baitId = BAITS[this.bait].id;
    const hot = this.tide().hot === this.spot.id;
    const weights = SPECIES.map((sp) => {
      let w = 1;
      if (sp.spots.includes(this.spot.id)) w += 3;
      if (sp.baits.includes(baitId)) w += 3;
      if (hot && sp.spots.includes(this.spot.id)) w += 2;
      if (this.owned.lure && sp.price >= 16) w += 2;
      if (sp.id === 'tarpon' && baitId !== 'spoon') w = 0.15;
      return w;
    });
    let roll = this.rng() * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < SPECIES.length; i++) {
      roll -= weights[i];
      if (roll <= 0) return SPECIES[i];
    }
    return SPECIES[0];
  }

  beginCharge() {
    if (this.phase !== 'aim' || this.shopOpen) return;
    this.phase = 'charge';
    this.power = 0;
    this.powerDir = 1;
  }

  releaseCast() {
    if (this.phase !== 'charge') return;
    const sweet = this.power >= 62 && this.power <= 86;
    const err = sweet ? (this.rng() - 0.5) * 14 : (this.power - 74) * 2.2;
    const landX = Math.max(425, Math.min(1125, this.aimX + err));
    this.spot = spotAt(landX);
    this.castFrom = { x: 318, y: 252 };
    this.bobber = { x: landX, y: WATER_Y + 6, dip: 0 };
    this.castX = landX;
    this.castT = 0;
    this.phase = 'cast';
    this.perfect = sweet;
    this.message = sweet ? 'Perfect cast, right on the ripple!' : 'Cast away...';
    this.events.push('cast');
  }

  splash(x, y, n = 14, big = false) {
    for (let i = 0; i < n; i++) {
      this.splashes.push({
        x, y, vx: (this.rng() - 0.5) * (big ? 190 : 110),
        vy: -(40 + this.rng() * (big ? 170 : 95)), life: 0.55 + this.rng() * 0.4,
      });
    }
  }

  startWait() {
    const species = this.pickSpecies();
    const kg = species.kg[0] + this.rng() * (species.kg[1] - species.kg[0]);
    const side = this.rng() < 0.5 ? -1 : 1;
    this.fish = {
      species, kg, x: this.bobber.x + side * 260,
      y: WATER_Y + 70 + this.spot.depth * 190, dir: -side,
      stamina: 1, runT: 0, runDir: 0, tail: this.rng() * 6,
    };
    this.phase = 'wait';
    const hot = this.tide().hot === this.spot.id;
    this.waitT = (hot ? 2.2 : 3.6) + this.rng() * 3.4 - (this.owned.lure ? 0.9 : 0);
    this.nibbleT = 1.1 + this.rng() * 1.4;
    this.message = `Watch the shadow. Nibbles lie; strike only when the bobber plunges. (${this.spot.name})`;
  }

  strike() {
    if (this.phase === 'wait') {
      // Struck at a nibble: the shadow bolts, the wait starts over, poorer.
      this.flash = 'Too soon! It was only a nibble.';
      this.flashT = 1.6;
      this.events.push('miss');
      this.startWait();
      this.waitT += 2.5;
      return;
    }
    if (this.phase !== 'bite') return;
    this.perfect = this.biteT > 0.55;
    this.phase = 'reel';
    this.distance = 100;
    this.tension = 26;
    this.fish.stamina = this.perfect ? 0.78 : 1;
    this.fish.runT = 0.8;
    this.flash = this.perfect ? 'PERFECT HOOK!' : 'Hooked!';
    this.flashT = 1.4;
    this.message = 'Hold SPACE to reel. Release when it runs. Lean A/D against its run.';
    this.splash(this.bobber.x, WATER_Y + 4, 22, true);
    this.events.push('hook');
  }

  landFish() {
    const sp = this.fish.species;
    const coins = Math.max(2, Math.round(this.fish.kg * sp.price * (this.perfect ? 1.15 : 1)));
    this.lastCatch = { name: sp.name, kg: this.fish.kg, coins, species: sp };
    this.ledger.unshift(this.lastCatch);
    this.coins += coins;
    this.caughtCount += 1;
    if (!this.best || this.fish.kg > this.best.kg) this.best = this.lastCatch;
    this.phase = 'caught';
    this.tension = 0;
    this.message = `${sp.name}, ${this.fish.kg.toFixed(1)} kg, sold for ${coins} coins. SPACE to cast again, B for the shop.`;
    this.splash(this.bobber.x, WATER_Y + 2, 30, true);
    this.events.push('catch');
  }

  loseFish(why) {
    this.lostCount += 1;
    this.flash = why;
    this.flashT = 1.8;
    this.phase = 'aim';
    this.fish = null;
    this.tension = 0;
    this.message = 'Aim again. The tide is still turning.';
    this.events.push('snap');
  }

  buy(index) {
    const up = UPGRADES[index];
    if (!up || this.owned[up.id] || this.coins < up.cost) {
      this.events.push('deny');
      return;
    }
    this.coins -= up.cost;
    this.owned[up.id] = 1;
    this.flash = `${up.name} bought!`;
    this.flashT = 1.6;
    this.events.push('buy');
  }

  // intent: {press, release, held, lean, aimX, spotKey, baitKey, shopKey, buyKey}
  step(dt, intent = {}) {
    this.time += dt;
    if (this.flashT > 0) this.flashT -= dt;
    for (const p of this.splashes) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt;
    }
    this.splashes = this.splashes.filter((p) => p.life > 0);
    if (this.fish) this.fish.tail += dt * (this.phase === 'reel' ? 14 : 6);

    if (intent.shopKey && this.phase !== 'reel' && this.phase !== 'title') {
      this.shopOpen = !this.shopOpen;
      this.events.push('click');
    }
    if (this.shopOpen) {
      if (intent.buyKey !== undefined) this.buy(intent.buyKey);
      return;
    }
    if (this.phase === 'title' || this.phase === 'over') {
      if (intent.press) this.startDay();
      return;
    }

    this.dayLeft -= dt;
    if (this.dayLeft <= 0) {
      this.phase = 'over';
      this.message = this.coins >= GOAL_COINS
        ? 'Dusk. The ledger sings: goal met, best day on this water.'
        : 'Dusk. The ledger is honest, if a little thin. Fish again tomorrow.';
      this.events.push('over');
      return;
    }

    if (intent.baitKey && (this.phase === 'aim')) {
      this.bait = (this.bait + 1) % BAITS.length;
      this.flash = `Bait: ${BAITS[this.bait].name}`;
      this.flashT = 1.2;
      this.events.push('click');
    }
    if (intent.spotKey !== undefined && this.phase === 'aim') {
      const sp = SPOTS[intent.spotKey];
      if (sp) this.aimX = (sp.x0 + sp.x1) / 2;
    }
    if (intent.aimX !== undefined && (this.phase === 'aim' || this.phase === 'charge')) {
      this.aimX = Math.max(425, Math.min(1125, intent.aimX));
    }
    this.lean = intent.lean || 0;

    switch (this.phase) {
      case 'aim':
        if (intent.press) this.beginCharge();
        break;
      case 'charge':
        this.power += this.powerDir * dt * 95;
        if (this.power >= 100) { this.power = 100; this.powerDir = -1; }
        if (this.power <= 0) { this.power = 0; this.powerDir = 1; }
        if (intent.release) this.releaseCast();
        break;
      case 'cast':
        this.castT += dt * 1.7;
        if (this.castT >= 1) {
          this.splash(this.bobber.x, WATER_Y + 4, 12);
          this.events.push('splash');
          this.startWait();
        }
        break;
      case 'wait': {
        const f = this.fish;
        const dx = this.bobber.x - f.x;
        f.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 62);
        f.dir = dx >= 0 ? 1 : -1;
        f.y += Math.sin(this.time * 2 + f.tail) * dt * 7;
        this.nibbleT -= dt;
        this.bobber.dip = this.nibbleT < 0.28 && this.nibbleT > 0 ? 5 : 0;
        if (this.nibbleT <= 0) {
          this.nibbleT = 1 + this.rng() * 1.6;
          this.events.push('nibble');
        }
        this.waitT -= dt;
        if (intent.press) this.strike();
        else if (this.waitT <= 0 && Math.abs(dx) < 46) {
          this.phase = 'bite';
          this.biteT = 0.95;
          this.bobber.dip = 16;
          this.flash = 'STRIKE!';
          this.flashT = 0.95;
          this.splash(this.bobber.x, WATER_Y + 4, 16, true);
          this.events.push('bite');
        }
        break;
      }
      case 'bite':
        this.biteT -= dt;
        this.fish.x += this.fish.dir * dt * 30;
        if (intent.press) this.strike();
        else if (this.biteT <= 0) this.loseFish('It spat the hook. Gone.');
        break;
      case 'reel': {
        const f = this.fish;
        const str = f.species.strength;
        f.runT -= dt;
        if (f.runT <= 0) {
          f.runDir = this.rng() < 0.42 ? 0 : (this.rng() < 0.5 ? -1 : 1);
          f.runT = 0.9 + this.rng() * 1.3;
        }
        const running = f.runDir !== 0;
        const leanRight = running && this.lean === -f.runDir;
        const leanWrong = running && this.lean === f.runDir;
        const lineCap = this.owned.line ? 140 : 100;
        if (intent.held) {
          const reelRate = (this.owned.rod ? 15 : 12) * (1.25 - str * 0.55) * (leanRight ? 1.3 : 1);
          this.distance -= reelRate * dt * (running ? 0.45 : 1);
          f.stamina -= dt * 0.055;
          this.tension += dt * (running ? 30 + str * 34 : 9 + str * 10)
            * (this.owned.rod ? 0.82 : 1) * (leanRight ? 0.55 : leanWrong ? 1.45 : 1);
        } else {
          this.tension -= dt * 46;
          this.distance += dt * (running ? 3.4 + str * 3 : 0.8);
          f.stamina = Math.min(1, f.stamina + dt * 0.02);
        }
        this.tension = Math.max(0, this.tension);
        this.distance = Math.max(0, Math.min(104, this.distance));
        const t = this.distance / 100;
        f.x = 430 + t * (this.castX - 430) + Math.sin(this.time * 3.1) * 26 * t;
        f.y = WATER_Y + 40 + t * this.spot.depth * 170 + Math.sin(this.time * 5) * 8;
        f.dir = running ? f.runDir : (this.lean || 1);
        if (running && this.rng() < dt * 7) this.splash(f.x, WATER_Y + 6, 5);
        this.bobber.x = f.x;
        this.bobber.dip = 10;
        if (this.tension >= lineCap) this.loseFish('SNAP! The line gave up before the fish did.');
        else if (this.distance <= 0.5) this.landFish();
        break;
      }
      case 'caught':
        if (intent.press) {
          this.phase = 'aim';
          this.fish = null;
          this.message = 'Aim with mouse or arrows. Hold SPACE to charge, release to cast.';
        }
        break;
      default:
        break;
    }
  }
}
