// Spanwright — the dusk gorge scene on canvas: sky, cliffs, river, the plank
// bridge with its carved words, the lighthouse, particles, and gust weather.

import { CHASM_SPANS, strengthTier } from './config.js';

const W = 960;
const H = 340;
const CLIFF_L = 120; // left cliff edge x
const CLIFF_R = 820; // right cliff edge x
const DECK_Y = 172; // bridge deck height

export function sceneSize() {
  return { W, H };
}

function spanX(span) {
  return CLIFF_L + (span / CHASM_SPANS) * (CLIFF_R - CLIFF_L);
}

function drawSky(ctx, t, storm) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, storm ? '#3d3654' : '#5b4a7a');
  grad.addColorStop(0.45, storm ? '#6b5570' : '#b06a7e');
  grad.addColorStop(0.72, storm ? '#8a6a72' : '#e8975f');
  grad.addColorStop(1, '#f2b879');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // sun low over the gorge
  ctx.fillStyle = storm ? 'rgba(240,200,150,0.35)' : 'rgba(255,214,150,0.9)';
  ctx.beginPath();
  ctx.arc(700, 118, 30, 0, Math.PI * 2);
  ctx.fill();
  // clouds drifting
  ctx.fillStyle = storm ? 'rgba(60,50,80,0.55)' : 'rgba(255,220,200,0.35)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 230 + t * (storm ? 26 : 7)) % (W + 240)) - 120;
    const cy = 40 + i * 22;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 40, cy + 6, 50, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // birds
  ctx.strokeStyle = 'rgba(40,30,50,0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 260 + t * 18) % (W + 120)) - 60;
    const by = 70 + i * 18 + Math.sin(t * 2 + i) * 4;
    const flap = Math.sin(t * 8 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 9, by + flap);
    ctx.quadraticCurveTo(bx - 3, by - 3, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 3, bx + 9, by + flap);
    ctx.stroke();
  }
}

function drawCliff(ctx, x0, x1, flip) {
  const grad = ctx.createLinearGradient(x0, DECK_Y, x0, H);
  grad.addColorStop(0, '#b4633f');
  grad.addColorStop(0.5, '#8a4a34');
  grad.addColorStop(1, '#5d3a3a');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x0, DECK_Y - 6);
  ctx.lineTo(x1, DECK_Y - 6);
  ctx.lineTo(x1 + (flip ? 26 : -26), H);
  ctx.lineTo(x0, H);
  ctx.closePath();
  ctx.fill();
  // slate strata
  ctx.strokeStyle = 'rgba(50,35,45,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const y = DECK_Y + 34 + i * 42;
    ctx.beginPath();
    ctx.moveTo(Math.min(x0, x1), y);
    ctx.lineTo(Math.max(x0, x1) + (flip ? 14 : -14), y + 8);
    ctx.stroke();
  }
  // grass lip
  ctx.fillStyle = '#7d8f4f';
  ctx.fillRect(Math.min(x0, x1), DECK_Y - 12, Math.abs(x1 - x0), 8);
}

function drawRiver(ctx, t, storm) {
  const grad = ctx.createLinearGradient(0, H - 56, 0, H);
  grad.addColorStop(0, storm ? '#2e6b72' : '#3d8b8f');
  grad.addColorStop(1, '#1f4d5c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, H - 52, W, 52);
  ctx.strokeStyle = 'rgba(255,240,210,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = H - 42 + i * 9;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 24) {
      const yy = y + Math.sin(x / 40 + t * (storm ? 5 : 2) + i) * 2;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function drawLighthouse(ctx, lit, t) {
  const x = 862;
  const baseY = DECK_Y - 4;
  // tower
  ctx.fillStyle = '#e8ddc8';
  ctx.beginPath();
  ctx.moveTo(x - 16, baseY);
  ctx.lineTo(x - 10, baseY - 86);
  ctx.lineTo(x + 10, baseY - 86);
  ctx.lineTo(x + 16, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b4452f';
  ctx.fillRect(x - 13, baseY - 62, 26, 14);
  ctx.fillRect(x - 15, baseY - 30, 30, 14);
  // lamp room
  ctx.fillStyle = '#3a3348';
  ctx.fillRect(x - 11, baseY - 100, 22, 14);
  ctx.beginPath();
  ctx.moveTo(x - 13, baseY - 100);
  ctx.lineTo(x, baseY - 112);
  ctx.lineTo(x + 13, baseY - 100);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    const glow = ctx.createRadialGradient(x, baseY - 93, 2, x, baseY - 93, 130);
    glow.addColorStop(0, 'rgba(255,230,160,0.95)');
    glow.addColorStop(0.25, 'rgba(255,210,120,0.45)');
    glow.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 140, baseY - 220, 280, 260);
    // rotating beam
    const ang = Math.sin(t * 0.7) * 0.5 - 0.15;
    ctx.fillStyle = 'rgba(255,225,150,0.35)';
    ctx.beginPath();
    ctx.moveTo(x, baseY - 93);
    ctx.lineTo(x - 330, baseY - 93 + Math.tan(ang) * 330 - 26);
    ctx.lineTo(x - 330, baseY - 93 + Math.tan(ang) * 330 + 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(x, baseY - 93, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#8b93a5';
    ctx.beginPath();
    ctx.arc(x, baseY - 93, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

const PLANK_H = 19; // plank height: tall enough for a legible carved word

function drawPlanks(ctx, game, t, highlightIndex) {
  let span = 0;
  game.planks.forEach((plank, i) => {
    const x0 = spanX(span);
    const x1 = spanX(span + plank.length);
    const sag = Math.sin((i + 1) * 1.7) * 1.5;
    const y = DECK_Y + sag;
    const tier = strengthTier(plank.strength);
    const wood = tier === 'strong' ? '#a9713d' : tier === 'sturdy' ? '#b98448' : '#c49a5e';
    ctx.fillStyle = plank.cracked ? '#8d6a42' : wood;
    ctx.fillRect(x0 + 1, y, x1 - x0 - 2, PLANK_H);
    ctx.strokeStyle = 'rgba(70,45,20,0.6)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x0 + 1, y, x1 - x0 - 2, PLANK_H);
    // grain, kept clear of the carved letters
    ctx.strokeStyle = 'rgba(90,60,30,0.3)';
    ctx.beginPath();
    ctx.moveTo(x0 + 5, y + 3);
    ctx.lineTo(x1 - 8, y + 4);
    ctx.moveTo(x0 + 5, y + PLANK_H - 3);
    ctx.lineTo(x1 - 8, y + PLANK_H - 4);
    ctx.stroke();
    // carved word — large enough to read at a glance
    ctx.fillStyle = '#3d2410';
    ctx.font = `bold ${Math.max(11, Math.min(16, (x1 - x0 - 14) / plank.word.length - 1))}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(plank.word, (x0 + x1) / 2, y + PLANK_H / 2 + 0.5);
    // strength band at the right end
    ctx.fillStyle = tier === 'strong' ? '#2f7d4f' : tier === 'sturdy' ? '#c9932c' : '#b4452f';
    ctx.fillRect(x1 - 6, y, 4, PLANK_H);
    // crack glyph at the plank's left edge, so every letter stays readable
    if (plank.cracked) {
      ctx.strokeStyle = '#2c1c0e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0 + 4, y + 1);
      ctx.lineTo(x0 + 7, y + 6);
      ctx.lineTo(x0 + 4, y + 11);
      ctx.lineTo(x0 + 7, y + PLANK_H - 1);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x0 + 7, y + 6);
      ctx.lineTo(x0 + 11, y + 8);
      ctx.stroke();
    }
    // weakest-plank warning before a gust: pulsing ring + a "weakest" tag
    if (i === highlightIndex) {
      ctx.strokeStyle = `rgba(255,80,50,${0.78 + Math.sin(t * 6) * 0.2})`;
      ctx.lineWidth = 3.5;
      ctx.strokeRect(x0 - 1, y - 4, x1 - x0 + 2, PLANK_H + 8);
      const label = 'weakest';
      ctx.font = 'bold 11px Georgia, serif';
      const tw = ctx.measureText(label).width + 12;
      const tx = Math.max(4, Math.min(W - tw - 4, (x0 + x1) / 2 - tw / 2));
      const ty = y - 24;
      ctx.fillStyle = '#b4452f';
      ctx.beginPath();
      ctx.roundRect(tx, ty, tw, 16, 4);
      ctx.fill();
      ctx.fillStyle = '#ffe9d6';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, tx + tw / 2, ty + 8.5);
    }
    span += plank.length;
  });
  // ghost of the remaining gap
  if (game.status === 'playing') {
    ctx.strokeStyle = 'rgba(255,240,210,0.45)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(spanX(span), DECK_Y + PLANK_H / 2);
    ctx.lineTo(CLIFF_R, DECK_Y + PLANK_H / 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillRect(p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

export function spawnParticles(particles, x, y, color, count = 14) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 160,
      vy: -Math.random() * 120 - 20,
      size: 2 + Math.random() * 3,
      life: 1,
      color,
    });
  }
}

export function stepParticles(particles, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.life -= dt * 1.4;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

export function plankCenterX(game, index) {
  let span = 0;
  for (let i = 0; i < index; i++) span += game.planks[i].length;
  return spanX(span + game.planks[index].length / 2);
}

export function drawScene(ctx, game, view) {
  const t = view.time;
  const storm = view.storm;
  drawSky(ctx, t, storm);
  drawCliff(ctx, 0, CLIFF_L, false);
  drawCliff(ctx, CLIFF_R, W, true);
  drawRiver(ctx, t, storm);
  drawLighthouse(ctx, game.status === 'won', t);
  const highlight = view.warnWeakest ? game.weakestPlankIndex() : -1;
  drawPlanks(ctx, game, t, highlight);
  if (storm) {
    ctx.strokeStyle = 'rgba(220,225,255,0.5)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) {
      const x = ((i * 97 + t * 420) % (W + 80)) - 40;
      const y = (i * 53 + t * 260) % 300;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 14, y + 22);
      ctx.stroke();
    }
  }
  drawParticles(ctx, view.particles);
}
