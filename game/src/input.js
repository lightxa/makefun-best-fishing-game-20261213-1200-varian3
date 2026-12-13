// Keyboard and mouse, translated into one intent object per fixed step.
// SPACE or mouse button is the single verb: charge, cast, strike, reel.
export class Input {
  constructor(canvas) {
    this.held = false;
    this.pressQueued = false;
    this.releaseQueued = false;
    this.keys = new Set();
    this.aimX = undefined;
    this.spotKey = undefined;
    this.baitKey = false;
    this.shopKey = false;
    this.buyKey = undefined;

    const down = () => {
      if (!this.held) this.pressQueued = true;
      this.held = true;
    };
    const up = () => {
      if (this.held) this.releaseQueued = true;
      this.held = false;
    };
    canvas.addEventListener('pointerdown', (e) => { this.setAim(canvas, e); down(); });
    window.addEventListener('pointerup', up);
    canvas.addEventListener('pointermove', (e) => this.setAim(canvas, e));
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      this.keys.add(k);
      if (k === ' ' || k === 'enter') { e.preventDefault(); down(); }
      if (k === '1' || k === '2' || k === '3') {
        this.spotKey = Number(k) - 1;
        this.buyKey = Number(k) - 1;
      }
      if (k === 'q') this.baitKey = true;
      if (k === 'b' || k === 'escape') this.shopKey = true;
    });
    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      this.keys.delete(k);
      if (k === ' ' || k === 'enter') up();
    });
  }

  setAim(canvas, e) {
    const rect = canvas.getBoundingClientRect();
    this.aimX = ((e.clientX - rect.left) / rect.width) * 1280;
  }

  takeIntent() {
    let aimX = this.aimX;
    if (this.keys.has('arrowleft')) aimX = (aimX ?? 760) - 9;
    if (this.keys.has('arrowright')) aimX = (aimX ?? 760) + 9;
    if (aimX !== undefined) this.aimX = aimX;
    const intent = {
      press: this.pressQueued,
      release: this.releaseQueued,
      held: this.held,
      lean: (this.keys.has('a') || this.keys.has('arrowleft') ? -1 : 0)
        + (this.keys.has('d') || this.keys.has('arrowright') ? 1 : 0),
      aimX,
      spotKey: this.spotKey,
      baitKey: this.baitKey,
      shopKey: this.shopKey,
      buyKey: this.buyKey,
    };
    this.pressQueued = false;
    this.releaseQueued = false;
    this.spotKey = undefined;
    this.buyKey = undefined;
    this.baitKey = false;
    this.shopKey = false;
    return intent;
  }
}
