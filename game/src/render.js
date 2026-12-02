// Ember Drift — everything the eye sees, drawn on one canvas. Night sky,
// moon and hills, the paper lantern Luma, glowing embers, jagged purple
// shards, golden novas, hearts, particles, floating score text, the HUD and
// the title / pause / game-over screens. All art is drawn by hand here:
// no images, no fonts from the network.

import { CONFIG } from './config.js';

function padScore(score) {
  return String(Math.max(0, Math.floor(score))).padStart(6, '0');
}

function drawHeart(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-11, -4, -6, -12, 0, -6);
  ctx.bezierCurveTo(6, -12, 11, -4, 0, 5);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawLantern(ctx, x, y, r, time, invincible) {
  const blink = invincible > 0 && Math.floor(time * 12) % 2 === 0;
  ctx.save();
  ctx.translate(x, y);
  if (blink) ctx.globalAlpha = 0.35;

  // Warm glow around the paper.
  const glow = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 2.6);
  glow.addColorStop(0, 'rgba(255, 190, 90, 0.55)');
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Paper body: a soft rounded lantern with ribs.
  const body = ctx.createLinearGradient(-r, 0, r, 0);
  body.addColorStop(0, '#ffb347');
  body.addColorStop(0.5, '#ffe6a8');
  body.addColorStop(1, '#ff9d2e');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.92, r * 1.05, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(180, 90, 20, 0.55)';
  ctx.lineWidth = 2;
  for (const off of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(off * r * 0.55, 0, r * 0.32, r * 1.0, 0, -Math.PI * 0.62, Math.PI * 0.62);
    ctx.stroke();
  }
  // Caps and tassel.
  ctx.fillStyle = '#b3541e';
  ctx.fillRect(-r * 0.42, -r * 1.18, r * 0.84, r * 0.2);
  ctx.fillRect(-r * 0.34, r * 1.0, r * 0.68, r * 0.16);
  ctx.strokeStyle = '#e2583e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, r * 1.16);
  ctx.lineTo(Math.sin(time * 3) * 4, r * 1.55);
  ctx.stroke();
  // A small calm face.
  ctx.fillStyle = '#5a2d0c';
  ctx.beginPath();
  ctx.arc(-r * 0.32, -r * 0.08, r * 0.09, 0, Math.PI * 2);
  ctx.arc(r * 0.32, -r * 0.08, r * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a2d0c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, r * 0.22, r * 0.3, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.restore();
}

function drawEmber(ctx, thing, time) {
  const flicker = 0.75 + 0.25 * Math.sin(time * 9 + thing.phase);
  ctx.save();
  ctx.translate(thing.x, thing.y);
  const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, CONFIG.EMBER_R * 2.4);
  glow.addColorStop(0, `rgba(255, 170, 60, ${0.6 * flicker})`);
  glow.addColorStop(1, 'rgba(255, 170, 60, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, CONFIG.EMBER_R * 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(0, 0, CONFIG.EMBER_R * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(-3, -3, CONFIG.EMBER_R * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShard(ctx, thing) {
  ctx.save();
  ctx.translate(thing.x, thing.y);
  ctx.rotate(thing.rot);
  const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, CONFIG.SHARD_R * 2.2);
  glow.addColorStop(0, 'rgba(150, 80, 255, 0.5)');
  glow.addColorStop(1, 'rgba(150, 80, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, CONFIG.SHARD_R * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8b3dff';
  ctx.strokeStyle = '#d9b3ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const r = CONFIG.SHARD_R;
  ctx.moveTo(0, -r * 1.25);
  ctx.lineTo(r * 0.75, -r * 0.35);
  ctx.lineTo(r * 1.15, r * 0.55);
  ctx.lineTo(r * 0.3, r * 1.05);
  ctx.lineTo(-r * 0.55, r * 0.9);
  ctx.lineTo(-r * 1.05, r * 0.1);
  ctx.lineTo(-r * 0.6, -r * 0.85);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawNova(ctx, thing, time) {
  ctx.save();
  ctx.translate(thing.x, thing.y);
  ctx.rotate(Math.sin(time * 2 + thing.phase) * 0.35);
  const pulse = 1 + 0.14 * Math.sin(time * 5 + thing.phase);
  const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, CONFIG.NOVA_R * 2.6);
  glow.addColorStop(0, 'rgba(255, 220, 90, 0.65)');
  glow.addColorStop(1, 'rgba(255, 220, 90, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, CONFIG.NOVA_R * 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  const r = CONFIG.NOVA_R * pulse;
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r * 1.5 : r * 0.55;
    const x = Math.cos(angle) * rad;
    const y = Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFallingHeart(ctx, thing, time) {
  const bob = Math.sin(time * 4 + thing.phase) * 2;
  drawHeart(ctx, thing.x, thing.y + bob, CONFIG.HEART_R * 1.5, '#ff6b81');
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#ff6b81';
  ctx.beginPath();
  ctx.arc(thing.x, thing.y + bob, CONFIG.HEART_R * 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHud(ctx, world) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff7e0';
  ctx.font = 'bold 44px ui-monospace, Menlo, Consolas, monospace';
  ctx.shadowColor = 'rgba(255, 170, 60, 0.8)';
  ctx.shadowBlur = 18;
  ctx.fillText(`SCORE ${padScore(world.score)}`, CONFIG.FIELD_W / 2, 58);
  ctx.shadowBlur = 0;
  if (world.combo > 1) {
    ctx.fillStyle = world.combo >= 6 ? '#ffd94d' : '#9be7ff';
    ctx.font = 'bold 26px ui-monospace, Menlo, Consolas, monospace';
    ctx.fillText(`COMBO x${world.combo}`, CONFIG.FIELD_W / 2, 96);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#cfe8ff';
  ctx.font = 'bold 28px ui-monospace, Menlo, Consolas, monospace';
  ctx.fillText(`WAVE ${world.wave}`, 28, 58);
  ctx.textAlign = 'right';
  for (let i = 0; i < CONFIG.LIVES_MAX; i++) {
    const x = CONFIG.FIELD_W - 34 - i * 36;
    drawHeart(ctx, x, 48, 22, i < world.lives ? '#ff6b81' : 'rgba(255, 255, 255, 0.18)');
  }
  if (world.player.dashCooldown > 0) {
    const w = 130;
    const frac = 1 - world.player.dashCooldown / CONFIG.DASH_COOLDOWN;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.fillRect(CONFIG.FIELD_W - 34 - w, 72, w, 8);
    ctx.fillStyle = '#9be7ff';
    ctx.fillRect(CONFIG.FIELD_W - 34 - w, 72, w * frac, 8);
  }
  ctx.restore();
}

function drawSky(ctx, world) {
  const sky = ctx.createLinearGradient(0, 0, 0, CONFIG.FIELD_H);
  sky.addColorStop(0, '#0b1030');
  sky.addColorStop(0.55, '#1a2350');
  sky.addColorStop(1, '#3a2a55');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CONFIG.FIELD_W, CONFIG.FIELD_H);
  for (const star of world.stars) {
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(world.time * star.twinkle + star.phase));
    ctx.globalAlpha = tw;
    ctx.fillStyle = '#e8f1ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon.
  const moon = ctx.createRadialGradient(1120, 110, 10, 1120, 110, 90);
  moon.addColorStop(0, 'rgba(255, 248, 220, 0.9)');
  moon.addColorStop(0.5, 'rgba(255, 248, 220, 0.25)');
  moon.addColorStop(1, 'rgba(255, 248, 220, 0)');
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(1120, 110, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fdf6d8';
  ctx.beginPath();
  ctx.arc(1120, 110, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220, 205, 160, 0.7)';
  ctx.beginPath();
  ctx.arc(1108, 100, 8, 0, Math.PI * 2);
  ctx.arc(1132, 122, 6, 0, Math.PI * 2);
  ctx.fill();
  // Hills.
  ctx.fillStyle = '#141b3a';
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.GROUND_Y);
  ctx.quadraticCurveTo(320, 690, 640, CONFIG.GROUND_Y);
  ctx.quadraticCurveTo(960, 820, 1280, 730);
  ctx.lineTo(1280, CONFIG.FIELD_H);
  ctx.lineTo(0, CONFIG.FIELD_H);
  ctx.closePath();
  ctx.fill();
}

function drawFx(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  for (const f of world.floaters) {
    ctx.globalAlpha = Math.max(0, f.life / f.max);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 26px ui-monospace, Menlo, Consolas, monospace';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

function centerText(ctx, text, y, font, color) {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.fillText(text, CONFIG.FIELD_W / 2, y);
}

function drawTitle(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 30, 0.45)';
  ctx.fillRect(0, 0, CONFIG.FIELD_W, CONFIG.FIELD_H);
  centerText(ctx, 'EMBER DRIFT', 250, 'bold 92px ui-monospace, Menlo, Consolas, monospace', '#ffe6a8');
  centerText(ctx, 'a paper lantern adrift in the night', 300, '28px ui-monospace, Menlo, Consolas, monospace', '#cfe8ff');
  centerText(ctx, 'Catch the embers. Dodge the gloomy shards.', 380, '26px ui-monospace, Menlo, Consolas, monospace', '#fff7e0');
  centerText(ctx, 'SPACE or CLICK to flare-dash through shards  ·  dash smashes them for +25', 420, '24px ui-monospace, Menlo, Consolas, monospace', '#9be7ff');
  centerText(ctx, 'Move with ← → or the mouse  ·  combo builds to x8  ·  golden novas pay +50', 458, '24px ui-monospace, Menlo, Consolas, monospace', '#9be7ff');
  const pulse = 0.65 + 0.35 * Math.sin(world.time * 3);
  ctx.globalAlpha = pulse;
  centerText(ctx, 'PRESS ENTER OR CLICK TO BEGIN', 560, 'bold 30px ui-monospace, Menlo, Consolas, monospace', '#ffd94d');
  ctx.globalAlpha = 1;
  if (world.best > 0) {
    centerText(ctx, `BEST  ${padScore(world.best)}`, 620, '26px ui-monospace, Menlo, Consolas, monospace', '#cfe8ff');
  }
  ctx.restore();
}

function drawPause(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 30, 0.6)';
  ctx.fillRect(0, 0, CONFIG.FIELD_W, CONFIG.FIELD_H);
  centerText(ctx, 'PAUSED', 360, 'bold 72px ui-monospace, Menlo, Consolas, monospace', '#fff7e0');
  centerText(ctx, 'Press P to carry on', 430, '26px ui-monospace, Menlo, Consolas, monospace', '#9be7ff');
  ctx.restore();
}

function drawOver(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 30, 0.62)';
  ctx.fillRect(0, 0, CONFIG.FIELD_W, CONFIG.FIELD_H);
  centerText(ctx, 'GAME OVER', 250, 'bold 84px ui-monospace, Menlo, Consolas, monospace', '#ff8fa3');
  centerText(ctx, `FINAL SCORE  ${padScore(world.score)}`, 340, 'bold 44px ui-monospace, Menlo, Consolas, monospace', '#fff7e0');
  centerText(ctx, `BEST  ${padScore(world.best)}    WAVE ${world.wave}    ${world.embersCaught} embers caught`, 400, '26px ui-monospace, Menlo, Consolas, monospace', '#cfe8ff');
  if (world.cause) {
    centerText(ctx, world.cause, 450, '24px ui-monospace, Menlo, Consolas, monospace', '#ffb3c0');
  }
  const pulse = 0.65 + 0.35 * Math.sin(world.time * 3);
  ctx.globalAlpha = pulse;
  centerText(ctx, 'PRESS R TO DRIFT AGAIN', 540, 'bold 30px ui-monospace, Menlo, Consolas, monospace', '#ffd94d');
  ctx.globalAlpha = 1;
  ctx.restore();
}

// The whole frame: sky, things, lantern, effects, HUD, then the screen
// overlay. A hit shake offsets everything but the HUD.
export function drawWorld(ctx, world) {
  ctx.save();
  ctx.clearRect(0, 0, CONFIG.FIELD_W, CONFIG.FIELD_H);
  if (world.shake > 0) {
    const mag = world.shake * 22;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  drawSky(ctx, world);
  for (const ember of world.embers) drawEmber(ctx, ember, world.time);
  for (const nova of world.novas) drawNova(ctx, nova, world.time);
  for (const heart of world.hearts) drawFallingHeart(ctx, heart, world.time);
  for (const shard of world.shards) drawShard(ctx, shard);
  const player = world.player;
  if (world.screen === 'play' || world.screen === 'pause' || world.screen === 'over') {
    drawLantern(ctx, player.x, player.y, CONFIG.PLAYER_R, world.time, player.invincible);
  }
  drawFx(ctx, world);
  ctx.restore();

  // A red flash washes the frame right after a hit.
  if (world.flash > 0) {
    ctx.save();
    ctx.globalAlpha = (world.flash / CONFIG.FLASH_TIME) * 0.28;
    ctx.fillStyle = '#ff2e4d';
    ctx.fillRect(0, 0, CONFIG.FIELD_W, CONFIG.FIELD_H);
    ctx.restore();
  }

  drawHud(ctx, world);
  if (world.screen === 'title') drawTitle(ctx, world);
  else if (world.screen === 'pause') drawPause(ctx);
  else if (world.screen === 'over') drawOver(ctx, world);
}
