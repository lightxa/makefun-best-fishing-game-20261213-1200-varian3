// Screenshot scenes behind ?shot=cover|bite|caught|shop. Each one plays the
// real rules forward with a patient autopilot (cast in the green, never
// strike a nibble, ease off when the line sings, lean against the run), so
// every frame is a moment a player really reaches, same seed, same frame.
const STEP = 1 / 60;

function autopilot(world) {
  switch (world.phase) {
    case 'title':
    case 'over':
      return { press: true };
    case 'aim':
      if (world.bait !== 2) return { baitKey: true, aimX: 765 };
      return { press: true, aimX: 765 };
    case 'charge':
      return world.power >= 72 ? { release: true, held: false } : { held: true, aimX: 765 };
    case 'bite':
      return { press: true };
    case 'reel':
      return {
        held: world.tension < 66,
        lean: world.fish && world.fish.runDir ? -world.fish.runDir : 0,
      };
    case 'caught':
      return { press: true };
    default:
      return {};
  }
}

/** Play `world` forward until the named scene is on screen. */
export function stageShot(name, world) {
  const done = () => {
    if (name === 'cover') {
      return world.phase === 'reel' && world.caughtCount >= 3
        && world.distance < 40 && world.distance > 12 && world.fish.kg >= 2.4;
    }
    if (name === 'bite') return world.phase === 'bite' && world.caughtCount >= 1;
    if (name === 'caught') return world.phase === 'caught' && world.caughtCount >= 2;
    if (name === 'shop') return world.shopOpen;
    return world.phase === 'aim';
  };
  for (let i = 0; i < 60 * 300 && !done(); i++) {
    if (name === 'shop' && world.phase === 'caught' && world.coins >= 45) {
      world.step(STEP, { shopKey: true });
      break;
    }
    world.step(STEP, autopilot(world));
    world.events.length = 0;
  }
  // A few quiet steps so ripples and splashes settle into the frame.
  for (let i = 0; i < 6; i++) world.step(STEP, name === 'cover' ? { held: true, lean: 0 } : {});
  world.events.length = 0;
  return world;
}
