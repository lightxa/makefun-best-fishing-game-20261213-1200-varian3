// Boot, fixed-step loop, and the ?shot= screenshot scenes. The world is
// simulated at 60 steps a second whatever the display does; events from
// the simulation become sound and screen-reader announcements here.
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { World } from './world.js';

const STEP = 1 / 60;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
const shot = params.get('shot');

const world = new World(seed);

if (shot) {
  stageShot(shot, world);
  draw(ctx, world);
  status.textContent = `Screenshot scene ${shot}: ${world.message}`;
} else {
  const input = new Input(canvas);
  const sound = new SoundBank();
  window.addEventListener('pointerdown', () => sound.wake());
  window.addEventListener('keydown', () => sound.wake());
  let last = performance.now();
  let accumulator = 0;
  let announced = '';

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, 0.12);
    last = now;
    while (accumulator >= STEP) {
      world.step(STEP, input.takeIntent());
      accumulator -= STEP;
      for (const event of world.events) sound.play(event);
      world.events.length = 0;
    }
    draw(ctx, world);
    const line = world.flashT > 0 && world.flash ? world.flash : world.message;
    if (line !== announced) {
      announced = line;
      status.textContent = line;
    }
  }
  status.textContent = 'Slackwater Ledger. Press Space or click to start the dawn watch.';
  requestAnimationFrame(frame);
}
