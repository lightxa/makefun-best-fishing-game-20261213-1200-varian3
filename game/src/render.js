// Canvas renderer: dawn estuary, mangroves, the fisher on her dock, fish
// drawn per species, and a HUD that keeps the ledger in frame at all times.
import { BAITS, GOAL_COINS, SPOTS, TIDES, UPGRADES, VIEW, WATER_Y } from './config.js';

const W = VIEW.width;
const H = VIEW.height;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function panel(ctx, x, y, w, h, fill = 'rgba(10,32,38,0.82)') {
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}
function text(ctx, s, x, y, size, color = '#fff7e8', align = 'left', weight = 700, font = 'system-ui, sans-serif') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

export function drawFish(ctx, x, y, len, dir, sp, opts = {}) {
  const wag = Math.sin(opts.tail || 0) * 0.16;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate((opts.tilt || 0) + wag * 0.35);
  const h = len * (sp.id === 'ray' ? 0.16 : 0.34);
  const body = opts.shadow ? 'rgba(6,26,30,0.55)' : sp.body;
  const fin = opts.shadow ? 'rgba(6,26,30,0.55)' : sp.fin;
  // tail
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.68, -h * (0.9 + wag));
  ctx.lineTo(-len * 0.62, 0);
  ctx.lineTo(-len * 0.68, h * (0.9 - wag));
  ctx.closePath();
  ctx.fill();
  // body
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-len * 0.48, 0);
  ctx.quadraticCurveTo(-len * 0.1, -h, len * 0.34, -h * 0.52);
  ctx.quadraticCurveTo(len * 0.56, -h * 0.1, len * 0.56, 0);
  ctx.quadraticCurveTo(len * 0.56, h * 0.24, len * 0.3, h * 0.62);
  ctx.quadraticCurveTo(-len * 0.12, h, -len * 0.48, 0);
  ctx.fill();
  if (!opts.shadow) {
    // flank stripe and scale arcs
    ctx.strokeStyle = sp.stripe;
    ctx.lineWidth = Math.max(2, len * 0.045);
    ctx.beginPath();
    ctx.moveTo(-len * 0.4, h * 0.08);
    ctx.quadraticCurveTo(0, -h * 0.12, len * 0.5, h * 0.02);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.22 + i * len * 0.17, 0, h * 0.52, -1.1, 1.1);
      ctx.stroke();
    }
    // dorsal fin, gill, eye, mouth
    ctx.fillStyle = fin;
    ctx.beginPath();
    ctx.moveTo(-len * 0.18, -h * 0.78);
    ctx.lineTo(len * 0.08, -h * 1.35);
    ctx.lineTo(len * 0.2, -h * 0.66);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,30,30,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(len * 0.3, 0, h * 0.55, -1.2, 1.2);
    ctx.stroke();
    ctx.fillStyle = '#14201e';
    ctx.beginPath();
    ctx.arc(len * 0.42, -h * 0.22, Math.max(2.4, len * 0.035), 0, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,30,30,0.6)';
    ctx.beginPath();
    ctx.moveTo(len * 0.56, h * 0.12);
    ctx.quadraticCurveTo(len * 0.46, h * 0.3, len * 0.36, h * 0.28);
    ctx.stroke();
    if (sp.id === 'catfish') {
      ctx.strokeStyle = fin;
      ctx.lineWidth = 2.4;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(len * 0.54, h * 0.1 * s);
        ctx.quadraticCurveTo(len * 0.78, h * 0.5 * s, len * 0.95, h * 0.25 * s);
        ctx.stroke();
      }
    }
    if (sp.id === 'tarpon') {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.moveTo(len * 0.3, h * 0.5);
      ctx.lineTo(len * 0.52, h * 0.95);
      ctx.lineTo(len * 0.52, h * 0.4);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawSkyAndWater(ctx, world) {
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, '#2e6f7e');
  sky.addColorStop(0.55, '#e8a06a');
  sky.addColorStop(1, '#ffd9a0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, WATER_Y);
  // low sun and clouds
  const sun = ctx.createRadialGradient(880, 292, 8, 880, 292, 150);
  sun.addColorStop(0, 'rgba(255,246,200,0.95)');
  sun.addColorStop(0.25, 'rgba(255,205,120,0.75)');
  sun.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(700, 120, 380, 220);
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(880, 292, 34, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,230,205,0.5)';
  for (let i = 0; i < 7; i++) {
    const cx = 90 + i * 175 + Math.sin(world.time * 0.05 + i) * 8;
    const cy = 66 + (i % 3) * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74, 15, 0, 0, 7);
    ctx.ellipse(cx + 44, cy + 6, 52, 12, 0, 0, 7);
    ctx.fill();
  }
  // distant mangrove line
  ctx.fillStyle = '#274b43';
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 32) {
    const hgt = 34 + 26 * Math.abs(Math.sin(x * 0.021)) + 14 * Math.sin(x * 0.11);
    ctx.lineTo(x, WATER_Y - hgt);
  }
  ctx.lineTo(W, WATER_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(20,52,46,0.85)';
  for (let x = 24; x < W; x += 64) {
    ctx.beginPath();
    ctx.ellipse(x, WATER_Y - 40 - 18 * Math.abs(Math.sin(x * 0.03)), 46, 26, 0, 0, 7);
    ctx.fill();
  }
  // water
  const water = ctx.createLinearGradient(0, WATER_Y, 0, H);
  water.addColorStop(0, '#3d8b8a');
  water.addColorStop(0.25, '#22686e');
  water.addColorStop(1, '#0d3038');
  ctx.fillStyle = water;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  for (let i = 0; i < 46; i++) {
    const yy = WATER_Y + 8 + i * 8;
    const spread = 26 + i * 3.4;
    const xx = 880 + Math.sin(i * 12.9898 + Math.floor(world.time * 2.4)) * spread;
    ctx.fillStyle = `rgba(255,214,140,${0.5 - i * 0.008})`;
    ctx.fillRect(xx - 10 - i * 0.35, yy, 20 + i * 0.7, 2.2);
  }
  // surface ripples and underwater weed
  ctx.strokeStyle = 'rgba(220,255,244,0.28)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + ((world.time * 22) % 173)) % (W + 60) - 30;
    const y = WATER_Y + 14 + (i % 6) * 17;
    ctx.beginPath();
    ctx.ellipse(x, y, 26 + (i % 4) * 9, 3.4, 0, 0, 7);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(46,120,86,0.65)';
  ctx.lineWidth = 4;
  for (let x = 452; x < 1130; x += 46) {
    const sway = Math.sin(world.time * 1.3 + x) * 7;
    ctx.beginPath();
    ctx.moveTo(x, H);
    ctx.quadraticCurveTo(x + sway, H - 70, x + sway * 1.8, H - 118 - (x % 53));
    ctx.stroke();
  }
  // foreground mangrove roots, right edge and behind the dock
  ctx.strokeStyle = '#3a2c20';
  ctx.lineCap = 'round';
  for (const [x, flip] of [[1186, 1], [1236, 1], [60, -1]]) {
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y - 130);
    ctx.quadraticCurveTo(x + 16 * flip, WATER_Y - 30, x + 34 * flip, WATER_Y + 96);
    ctx.stroke();
    ctx.lineWidth = 7;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x + 8 * flip, WATER_Y - 46 + i * 26);
      ctx.quadraticCurveTo(x + (44 + i * 9) * flip, WATER_Y + 6 + i * 24, x + (58 + i * 12) * flip, WATER_Y + 108);
      ctx.stroke();
    }
    ctx.fillStyle = '#2c5c40';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(x + (i - 2) * 30 * flip, WATER_Y - 138 - (i % 2) * 22, 44, 24, 0, 0, 7);
      ctx.fill();
    }
  }
}

function drawDockAndFisher(ctx, world) {
  // dock
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(0, 306, 392, 16);
  ctx.fillStyle = '#54381f';
  for (let x = 8; x < 392; x += 44) ctx.fillRect(x, 306, 4, 16);
  ctx.fillStyle = '#46301c';
  for (const x of [36, 168, 300, 372]) ctx.fillRect(x, 322, 15, 150);
  // crate, bucket, coiled rope
  ctx.fillStyle = '#8a6136';
  ctx.fillRect(66, 262, 58, 44);
  ctx.strokeStyle = '#5f3f1e';
  ctx.lineWidth = 3;
  ctx.strokeRect(66, 262, 58, 44);
  ctx.beginPath(); ctx.moveTo(66, 284); ctx.lineTo(124, 284); ctx.stroke();
  ctx.fillStyle = '#b8452e';
  ctx.beginPath();
  ctx.moveTo(150, 306); ctx.lineTo(158, 272); ctx.lineTo(192, 272); ctx.lineTo(200, 306);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#d9c49a';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(238, 300, 26, 8, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(238, 296, 19, 6, 0, 0, 7); ctx.stroke();

  // fisher: hat, coat, arms to the rod grip; lean follows the fight
  const lean = world.phase === 'reel' ? world.lean * 7 : 0;
  const hipX = 282 + lean;
  ctx.strokeStyle = '#23343a';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(hipX, 262); ctx.lineTo(268, 306); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hipX, 262); ctx.lineTo(300, 306); ctx.stroke();
  ctx.strokeStyle = '#c8542e';
  ctx.lineWidth = 21;
  ctx.beginPath(); ctx.moveTo(hipX, 264); ctx.lineTo(292 + lean, 206); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(296 + lean, 188, 15, 0, 7); ctx.fill();
  ctx.fillStyle = '#e3c46a';
  ctx.beginPath(); ctx.ellipse(296 + lean, 180, 27, 7, -0.08, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(296 + lean, 172, 15, 9, 0, Math.PI, 7); ctx.fill();
  const gripX = 322 + lean;
  const gripY = 232;
  ctx.strokeStyle = '#a8431f';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(292 + lean, 214); ctx.lineTo(gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(292 + lean, 224); ctx.lineTo(gripX - 16, gripY + 16); ctx.stroke();

  // rod, bending with tension; tip is the line anchor
  const bend = world.phase === 'reel' ? Math.min(46, world.tension * 0.42) : world.phase === 'charge' ? world.power * 0.22 : 6;
  const tipX = 452 - bend * 0.7;
  const tipY = 128 + bend;
  ctx.strokeStyle = '#3d2c1c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(gripX - 26, gripY + 26);
  ctx.quadraticCurveTo(gripX + 66, gripY - 58, tipX, tipY);
  ctx.stroke();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 14, 9, 0, 7); ctx.fill();
  return { tipX, tipY };
}

function drawLineAndBobber(ctx, world, tip) {
  const inWater = ['wait', 'bite', 'reel'].includes(world.phase);
  if (world.phase === 'cast') {
    const t = Math.min(1, world.castT);
    const x = tip.tipX + (world.bobber.x - tip.tipX) * t;
    const y = tip.tipY + (world.bobber.y - tip.tipY) * t - Math.sin(t * Math.PI) * 120;
    ctx.strokeStyle = 'rgba(255,250,230,0.9)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo((tip.tipX + x) / 2, Math.min(tip.tipY, y) - 26, x, y);
    ctx.stroke();
    ctx.fillStyle = '#e23b2e';
    ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
    return;
  }
  if (!inWater && world.phase !== 'caught') return;
  const target = world.phase === 'reel' && world.fish
    ? { x: world.fish.x + world.fish.dir * 40, y: world.fish.y - 6 }
    : { x: world.bobber.x, y: world.bobber.y + world.bobber.dip };
  const strain = world.phase === 'reel' ? world.tension / 100 : 0;
  ctx.strokeStyle = strain > 0.75 ? '#ff5a3c' : strain > 0.45 ? '#ffd166' : 'rgba(255,250,230,0.92)';
  ctx.lineWidth = 1.8 + strain * 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  const sag = world.phase === 'reel' ? 6 : 44;
  ctx.quadraticCurveTo((tip.tipX + target.x) / 2, Math.max(tip.tipY, target.y) + sag - strain * 30, target.x, target.y);
  ctx.stroke();
  if (world.phase !== 'reel') {
    // bobber: red top, white belly, ripple rings
    const by = world.bobber.y + world.bobber.dip + Math.sin(world.time * 2.6) * 2;
    ctx.strokeStyle = 'rgba(230,255,248,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const r = 14 + i * 13 + ((world.time * 16) % 13);
      ctx.beginPath(); ctx.ellipse(world.bobber.x, WATER_Y + 8, r, r * 0.24, 0, 0, 7); ctx.stroke();
    }
    ctx.fillStyle = '#f4f1e6';
    ctx.beginPath(); ctx.arc(world.bobber.x, by, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#e23b2e';
    ctx.beginPath(); ctx.arc(world.bobber.x, by, 8, Math.PI, 7); ctx.fill();
    ctx.fillRect(world.bobber.x - 1.6, by - 17, 3.2, 10);
  }
}

function drawSpotsAndAim(ctx, world) {
  const hot = world.tide().hot;
  for (const sp of SPOTS) {
    const cx = (sp.x0 + sp.x1) / 2;
    const isHot = sp.id === hot;
    panel(ctx, cx - 86, WATER_Y - 44, 172, 30, isHot ? 'rgba(120,64,10,0.88)' : 'rgba(10,32,38,0.66)');
    text(ctx, `${sp.key} ${sp.name}${isHot ? '  TIDE HOT' : ''}`, cx, WATER_Y - 28, 14.5,
      isHot ? '#ffe1a8' : '#cfe8e2', 'center');
  }
  if (world.phase === 'aim' || world.phase === 'charge') {
    const x = world.aimX;
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 3; i++) {
      const r = 16 + i * 15 + Math.sin(world.time * 4 - i) * 3;
      ctx.beginPath(); ctx.ellipse(x, WATER_Y + 10, r, r * 0.26, 0, 0, 7); ctx.stroke();
    }
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(x - 9, WATER_Y - 26); ctx.lineTo(x + 9, WATER_Y - 26); ctx.lineTo(x, WATER_Y - 10);
    ctx.closePath(); ctx.fill();
  }
}

function drawHud(ctx, world) {
  panel(ctx, 14, 12, 820, 52);
  text(ctx, 'SLACKWATER LEDGER', 30, 38, 23, '#ffd9a0', 'left', 800, 'Georgia, serif');
  text(ctx, `Coins ${world.coins} / ${GOAL_COINS}`, 330, 38, 19, '#fff7e8');
  text(ctx, `Caught ${world.caughtCount}`, 512, 38, 19, '#bfe8d8');
  const tide = world.tide();
  text(ctx, tide.name, 642, 38, 17, '#ffd9a0');
  // day bar
  rr(ctx, 30, 70, 300, 9, 4);
  ctx.fillStyle = 'rgba(10,32,38,0.7)'; ctx.fill();
  rr(ctx, 30, 70, 300 * Math.max(0, world.dayLeft / 240), 9, 4);
  ctx.fillStyle = '#ffb35c'; ctx.fill();
  text(ctx, 'dawn watch', 340, 75, 13, '#ffe9c9');
  // bait card
  panel(ctx, 14, 92, 252, 58);
  text(ctx, `Bait (Q): ${BAITS[world.bait].name}`, 28, 110, 16.5, '#ffe9a8');
  text(ctx, BAITS[world.bait].note, 28, 133, 13, '#cfe8e2', 'left', 500);
  // message strip
  panel(ctx, 300, H - 46, 560, 36);
  text(ctx, world.message, 580, H - 27, 15.5, '#fff7e8', 'center', 600);
}

function drawLedger(ctx, world) {
  panel(ctx, 1144, 12, 124, 430);
  text(ctx, 'LEDGER', 1206, 36, 17, '#ffd9a0', 'center', 800, 'Georgia, serif');
  text(ctx, `${world.caughtCount} caught`, 1206, 60, 13.5, '#bfe8d8', 'center');
  text(ctx, `${world.coins} coins`, 1206, 80, 15, '#fff7e8', 'center');
  ctx.strokeStyle = 'rgba(255,214,150,0.5)';
  ctx.beginPath(); ctx.moveTo(1158, 96); ctx.lineTo(1254, 96); ctx.stroke();
  let y = 118;
  if (world.ledger.length === 0) {
    text(ctx, 'no catch yet', 1206, y, 13, '#9fc4bc', 'center', 500);
    text(ctx, 'the day is', 1206, y + 20, 13, '#9fc4bc', 'center', 500);
    text(ctx, 'still young', 1206, y + 40, 13, '#9fc4bc', 'center', 500);
  }
  for (const entry of world.ledger.slice(0, 6)) {
    const words = entry.name.split(' ');
    text(ctx, words.slice(0, -1).join(' ') || entry.name, 1206, y, 12.5, '#fff7e8', 'center');
    text(ctx, `${words[words.length - 1]} ${entry.kg.toFixed(1)}kg`, 1206, y + 17, 12.5, '#cfe8e2', 'center', 600);
    text(ctx, `+${entry.coins} coins`, 1206, y + 34, 13, '#ffd166', 'center');
    y += 52;
  }
  if (world.best) {
    text(ctx, 'best of day', 1206, 392, 12, '#9fc4bc', 'center', 600);
    text(ctx, `${world.best.kg.toFixed(1)} kg`, 1206, 410, 15, '#ffe9a8', 'center');
  }
  panel(ctx, 1144, 454, 124, 64);
  text(ctx, 'SHOP  B', 1206, 474, 16, '#ffd9a0', 'center', 800);
  text(ctx, 'rod line lure', 1206, 498, 12.5, '#cfe8e2', 'center', 600);
}

function drawBars(ctx, world) {
  if (world.phase === 'charge') {
    panel(ctx, 430, H - 108, 420, 48);
    text(ctx, 'CAST POWER', 640, H - 96, 14, '#ffe9a8', 'center', 800);
    rr(ctx, 452, H - 84, 376, 16, 8);
    ctx.fillStyle = '#12333a'; ctx.fill();
    rr(ctx, 452 + 376 * 0.62, H - 84, 376 * 0.24, 16, 6);
    ctx.fillStyle = 'rgba(120,220,150,0.75)'; ctx.fill();
    rr(ctx, 452 + 376 * Math.min(1, world.power / 100) - 4, H - 88, 8, 24, 3);
    ctx.fillStyle = '#fff7e8'; ctx.fill();
    text(ctx, 'release in the green', 640, H - 58 + 14, 12.5, '#cfe8e2', 'center', 600);
  }
  if (world.phase === 'reel' && world.fish) {
    panel(ctx, 400, H - 122, 480, 66);
    const f = world.fish;
    text(ctx, `${f.species.name}  ${f.kg.toFixed(1)} kg`, 640, H - 106, 17, '#ffe9a8', 'center', 800);
    // tension
    rr(ctx, 424, H - 90, 432, 14, 7);
    ctx.fillStyle = '#12333a'; ctx.fill();
    const cap = world.owned.line ? 140 : 100;
    const frac = Math.min(1, world.tension / cap);
    rr(ctx, 424, H - 90, 432 * frac, 14, 7);
    ctx.fillStyle = frac > 0.78 ? '#ff5a3c' : frac > 0.5 ? '#ffb35c' : '#7fd08a';
    ctx.fill();
    text(ctx, 'LINE TENSION', 424, H - 64, 12, '#cfe8e2', 'left', 700);
    // distance
    rr(ctx, 600, H - 70, 256, 9, 4);
    ctx.fillStyle = '#12333a'; ctx.fill();
    rr(ctx, 600, H - 70, 256 * (1 - world.distance / 100), 9, 4);
    ctx.fillStyle = '#7fc8d8'; ctx.fill();
    text(ctx, 'to the dock', 856, H - 64, 12, '#cfe8e2', 'right', 700);
    if (f.runDir !== 0) {
      const arrow = f.runDir < 0 ? '◀ RUNNING LEFT: lean D' : 'RUNNING RIGHT: lean A ▶';
      text(ctx, arrow, 640, 112, 24, '#ffdf8a', 'center', 900);
    } else {
      text(ctx, 'it tires... REEL!', 640, 112, 22, '#b8f0c0', 'center', 900);
    }
  }
}

function drawOverlays(ctx, world) {
  if (world.flashT > 0 && world.flash) {
    const big = world.flash === 'STRIKE!';
    text(ctx, world.flash, 640, big ? 190 : 150, big ? 64 : 30,
      big ? '#ffe14d' : '#fff3d6', 'center', 900, 'Georgia, serif');
  }
  if (world.phase === 'title') {
    panel(ctx, 330, 120, 620, 330, 'rgba(8,30,36,0.88)');
    text(ctx, 'SLACKWATER LEDGER', 640, 182, 46, '#ffd9a0', 'center', 800, 'Georgia, serif');
    text(ctx, 'one dawn watch in the mangrove estuary', 640, 226, 19, '#cfe8e2', 'center', 600);
    const lines = [
      'Aim at a spot, hold SPACE, release in the green to cast.',
      'Nibbles lie. Strike only when the bobber plunges.',
      'Reel with SPACE, ease off on runs, lean A/D against them.',
      'Tides move the hot spot. Bait chooses your crowd.',
      `Sell the catch, buy gear (B), reach ${GOAL_COINS} coins by dusk.`,
    ];
    lines.forEach((line, i) => text(ctx, line, 640, 272 + i * 30, 17.5, '#fff7e8', 'center', 600));
    text(ctx, 'press SPACE or click to fish', 640, 436, 20, '#ffe14d', 'center', 800);
  }
  if (world.phase === 'caught' && world.lastCatch && !world.shopOpen) {
    const c = world.lastCatch;
    panel(ctx, 380, 128, 520, 240, 'rgba(8,30,36,0.9)');
    text(ctx, 'CAUGHT AND COUNTED', 640, 162, 20, '#ffd9a0', 'center', 800);
    drawFish(ctx, 640, 234, 182, 1, c.species, { tail: world.time * 6 });
    text(ctx, `${c.name}  ·  ${c.kg.toFixed(1)} kg`, 640, 292, 25, '#fff7e8', 'center', 800);
    text(ctx, `sold for ${c.coins} coins   ·   day total ${world.coins}   ·   ${world.caughtCount} caught`,
      640, 328, 17, '#ffd166', 'center', 700);
  }
  if (world.shopOpen) {
    panel(ctx, 360, 110, 560, 360, 'rgba(8,30,36,0.94)');
    text(ctx, 'THE TACKLE SHOP', 640, 152, 32, '#ffd9a0', 'center', 800, 'Georgia, serif');
    text(ctx, `you have ${world.coins} coins · press 1 2 3 to buy · B to leave`, 640, 188, 16, '#cfe8e2', 'center', 600);
    UPGRADES.forEach((up, i) => {
      const y = 238 + i * 74;
      const owned = world.owned[up.id];
      panel(ctx, 396, y - 30, 488, 62, owned ? 'rgba(30,70,50,0.9)' : 'rgba(18,52,60,0.9)');
      text(ctx, `${i + 1}. ${up.name}`, 420, y - 8, 20, '#fff7e8', 'left', 800);
      text(ctx, up.note, 420, y + 17, 14.5, '#cfe8e2', 'left', 500);
      text(ctx, owned ? 'OWNED' : `${up.cost} coins`, 860, y, 19,
        owned ? '#8fe0a8' : world.coins >= up.cost ? '#ffd166' : '#8aa39c', 'right', 800);
    });
  }
  if (world.phase === 'over') {
    panel(ctx, 340, 130, 600, 320, 'rgba(8,30,36,0.92)');
    text(ctx, 'THE DAY IS WRITTEN', 640, 186, 38, '#ffd9a0', 'center', 800, 'Georgia, serif');
    text(ctx, `${world.caughtCount} fish caught · ${world.lostCount} lost · ${world.coins} coins`,
      640, 240, 21, '#fff7e8', 'center', 700);
    if (world.best) {
      drawFish(ctx, 640, 312, 200, 1, world.best.species, { tail: world.time * 5 });
      text(ctx, `best: ${world.best.name}, ${world.best.kg.toFixed(1)} kg`, 640, 368, 19, '#ffd166', 'center', 700);
    }
    text(ctx, world.coins >= GOAL_COINS ? 'goal met: best day on this water' : `goal was ${GOAL_COINS} coins`,
      640, 404, 18, '#cfe8e2', 'center', 600);
    text(ctx, 'press SPACE to fish another dawn', 640, 436, 17, '#ffe14d', 'center', 800);
  }
}

export function draw(ctx, world) {
  ctx.clearRect(0, 0, W, H);
  drawSkyAndWater(ctx, world);
  drawSpotsAndAim(ctx, world);
  // the fish: a shadow while it circles, in colour once hooked
  if (world.fish && ['wait', 'bite'].includes(world.phase)) {
    const f = world.fish;
    drawFish(ctx, f.x, f.y, 90 + f.kg * 9, f.dir, f.species, { shadow: true, tail: f.tail });
  }
  if (world.fish && world.phase === 'reel') {
    const f = world.fish;
    const nearSurface = world.distance < 45;
    drawFish(ctx, f.x, nearSurface ? Math.max(WATER_Y + 44, f.y - 46) : f.y,
      110 + f.kg * 11, f.dir, f.species, { tail: f.tail, tilt: f.runDir * 0.12 });
    if (nearSurface) {
      ctx.strokeStyle = 'rgba(240,255,250,0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(f.x, WATER_Y + 8, 74, 13, 0, 0, 7); ctx.stroke();
    }
  }
  const tip = drawDockAndFisher(ctx, world);
  drawLineAndBobber(ctx, world, tip);
  // splash particles
  ctx.fillStyle = 'rgba(235,255,250,0.9)';
  for (const p of world.splashes) {
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, 7); ctx.fill();
  }
  drawHud(ctx, world);
  drawLedger(ctx, world);
  drawBars(ctx, world);
  drawOverlays(ctx, world);
}
