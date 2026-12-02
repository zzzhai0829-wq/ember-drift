// Ember Drift — the rules, and nothing else. No DOM, no canvas, no sound:
// a world is plain data, updateWorld steps it forward, and every bit of
// randomness comes from the world's seeded source, so the same seed and the
// same inputs always play out the same way. Tests and screenshots both
// build on this file.

import { CONFIG } from './config.js';
import { mulberry32, range } from './random.js';

// One falling thing. `kind` is ember | shard | nova | heart.
function makeFaller(rng, kind, wave) {
  const speed = (CONFIG.FALL_BASE + CONFIG.FALL_PER_WAVE * (wave - 1)) * range(rng, 0.85, 1.25);
  return {
    kind,
    x: range(rng, 50, CONFIG.FIELD_W - 50),
    y: -24,
    vy: speed,
    sway: range(rng, 8, 26),
    phase: range(rng, 0, Math.PI * 2),
    rot: range(rng, 0, Math.PI * 2),
    vr: range(rng, -1.2, 1.2),
  };
}

// A fresh world. `best` survives across runs in the same page session.
export function createWorld(seed = 1, best = 0) {
  const rng = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < 90; i++) {
    stars.push({
      x: rng() * CONFIG.FIELD_W,
      y: rng() * CONFIG.FIELD_H * 0.62,
      r: range(rng, 0.6, 2.1),
      twinkle: range(rng, 0.4, 2.4),
      phase: range(rng, 0, Math.PI * 2),
    });
  }
  return {
    seed,
    rng,
    screen: 'title',
    time: 0,
    elapsed: 0,
    wave: 1,
    score: 0,
    best,
    combo: 0,
    comboTimer: 0,
    lives: CONFIG.LIVES_START,
    embersCaught: 0,
    shardsSmashed: 0,
    novasCaught: 0,
    player: {
      x: CONFIG.FIELD_W / 2,
      y: CONFIG.PLAYER_Y,
      dashTime: 0,
      dashCooldown: 0,
      invincible: 0,
    },
    embers: [],
    shards: [],
    novas: [],
    hearts: [],
    particles: [],
    floaters: [],
    spawnTimer: 0,
    shake: 0,
    flash: 0,
    cause: '',
    over: false,
    events: [],
    stars,
  };
}

// Begin (or begin again) a run. Keeps the best score, resets everything else.
export function startGame(world) {
  const best = world.best;
  const fresh = createWorld(world.seed, best);
  // Keep the same star field so the sky does not jump between runs.
  fresh.stars = world.stars;
  Object.assign(world, fresh);
  world.screen = 'play';
}

export function toTitle(world) {
  world.screen = 'title';
  world.over = false;
}

function addFloater(world, x, y, text, color) {
  world.floaters.push({ x, y, text, color, life: CONFIG.FLOATER_LIFE, max: CONFIG.FLOATER_LIFE });
}

function burst(world, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const angle = world.rng() * Math.PI * 2;
    const v = range(world.rng, speed * 0.3, speed);
    world.particles.push({
      x, y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v - 40,
      life: range(world.rng, 0.35, 0.8),
      max: 0.8,
      r: range(world.rng, 2, 5),
      color,
    });
  }
}

function raiseCombo(world) {
  world.combo = Math.min(CONFIG.COMBO_MAX, world.combo + 1);
  world.comboTimer = CONFIG.COMBO_WINDOW;
}

function catchEmber(world, ember) {
  raiseCombo(world);
  const gained = CONFIG.EMBER_POINTS * world.combo;
  world.score += gained;
  world.embersCaught++;
  addFloater(world, ember.x, ember.y, `+${gained}`, '#ffb347');
  burst(world, ember.x, ember.y, '#ff9d2e', 8, 160);
  world.events.push({ type: 'catch', combo: world.combo });
}

function catchNova(world, nova) {
  raiseCombo(world);
  const gained = CONFIG.NOVA_POINTS * world.combo;
  world.score += gained;
  world.novasCaught++;
  addFloater(world, nova.x, nova.y, `+${gained}`, '#ffd94d');
  burst(world, nova.x, nova.y, '#ffd94d', 14, 220);
  world.events.push({ type: 'nova' });
}

function catchHeart(world, heart) {
  world.lives = Math.min(CONFIG.LIVES_MAX, world.lives + 1);
  addFloater(world, heart.x, heart.y, '+1 ♥', '#ff6b81');
  burst(world, heart.x, heart.y, '#ff6b81', 10, 140);
  world.events.push({ type: 'heart' });
}

function smashShard(world, shard) {
  world.score += CONFIG.SMASH_POINTS;
  world.shardsSmashed++;
  addFloater(world, shard.x, shard.y, `+${CONFIG.SMASH_POINTS}`, '#c77dff');
  burst(world, shard.x, shard.y, '#b26bff', 12, 240);
  world.events.push({ type: 'smash' });
}

function endRun(world, cause) {
  world.screen = 'over';
  world.over = true;
  world.cause = cause;
  world.best = Math.max(world.best, world.score);
  world.events.push({ type: 'over' });
}

export function hurtPlayer(world, cause = 'A gloom shard struck Luma.') {
  if (world.screen !== 'play' || world.player.invincible > 0) return false;
  world.lives -= 1;
  world.combo = 0;
  world.comboTimer = 0;
  world.player.invincible = CONFIG.INVINCIBLE_TIME;
  world.shake = CONFIG.SHAKE_TIME;
  world.flash = CONFIG.FLASH_TIME;
  world.cause = cause;
  burst(world, world.player.x, world.player.y, '#ff5d73', 16, 260);
  world.events.push({ type: 'hurt' });
  if (world.lives <= 0) endRun(world, cause);
  return true;
}

function spawnOne(world) {
  const roll = world.rng();
  const shardChance = Math.min(
    CONFIG.SHARD_CHANCE_MAX,
    CONFIG.SHARD_CHANCE_BASE + CONFIG.SHARD_CHANCE_PER_WAVE * (world.wave - 1),
  );
  let kind = 'ember';
  if (roll < shardChance) kind = 'shard';
  else if (roll < shardChance + CONFIG.NOVA_CHANCE) kind = 'nova';
  else if (roll < shardChance + CONFIG.NOVA_CHANCE + CONFIG.HEART_CHANCE && world.lives < CONFIG.LIVES_MAX) kind = 'heart';
  const faller = makeFaller(world.rng, kind, world.wave);
  if (kind === 'ember') world.embers.push(faller);
  else if (kind === 'shard') world.shards.push(faller);
  else if (kind === 'nova') world.novas.push(faller);
  else world.hearts.push(faller);
}

function fallSpeed(wave) {
  return CONFIG.FALL_BASE + CONFIG.FALL_PER_WAVE * (wave - 1);
}

function spawnRate(wave) {
  return Math.min(CONFIG.SPAWN_MAX, CONFIG.SPAWN_BASE + CONFIG.SPAWN_PER_WAVE * (wave - 1));
}

function drift(faller, dt, time) {
  faller.y += faller.vy * dt;
  faller.x += Math.sin(time * 1.7 + faller.phase) * faller.sway * dt;
  faller.rot += faller.vr * dt;
}

function near(player, thing, radius) {
  const dx = player.x - thing.x;
  const dy = player.y - thing.y;
  return dx * dx + dy * dy < radius * radius;
}

// One step. `input` is { left, right, pointerX, dash } — dash is an edge
// trigger the caller clears. Returns nothing; the world is the record.
export function updateWorld(world, dt, input) {
  world.time += dt;
  if (world.screen !== 'play') {
    // The sky still breathes behind the title and game-over screens.
    updateFx(world, dt);
    return;
  }

  world.elapsed += dt;
  const wave = Math.floor(world.elapsed / CONFIG.WAVE_SECONDS) + 1;
  if (wave !== world.wave) {
    world.wave = wave;
    addFloater(world, CONFIG.FIELD_W / 2, 240, `WAVE ${wave}`, '#9be7ff');
    world.events.push({ type: 'wave', wave });
  }

  const player = world.player;
  if (player.dashCooldown > 0) player.dashCooldown -= dt;
  if (player.dashTime > 0) player.dashTime -= dt;
  if (player.invincible > 0) player.invincible -= dt;
  if (world.shake > 0) world.shake -= dt;
  if (world.flash > 0) world.flash -= dt;

  // Combo fades if nothing is caught for a while.
  if (world.combo > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) {
      world.combo = 0;
      world.comboTimer = 0;
    }
  }

  // Move: keys first, then the pointer gliding after the mouse.
  let dir = 0;
  if (input.left) dir -= 1;
  if (input.right) dir += 1;
  const dashing = player.dashTime > 0;
  const speed = CONFIG.PLAYER_SPEED * (dashing ? CONFIG.DASH_MULT : 1);
  if (dir !== 0) {
    player.x += dir * speed * dt;
    input.pointerX = null;
  } else if (input.pointerX !== null && input.pointerX !== undefined) {
    const dx = input.pointerX - player.x;
    const step = speed * 1.25 * dt;
    player.x += Math.abs(dx) <= step ? dx : Math.sign(dx) * step;
  }
  player.x = Math.max(CONFIG.PLAYER_EDGE, Math.min(CONFIG.FIELD_W - CONFIG.PLAYER_EDGE, player.x));

  // Dash: a short burst that shatters every shard it touches.
  if (input.dash && player.dashCooldown <= 0) {
    player.dashTime = CONFIG.DASH_TIME;
    player.dashCooldown = CONFIG.DASH_COOLDOWN;
    world.events.push({ type: 'dash' });
  }

  // Spawn pressure rises with the wave.
  world.spawnTimer += dt;
  const interval = 1 / spawnRate(world.wave);
  while (world.spawnTimer >= interval) {
    world.spawnTimer -= interval;
    spawnOne(world);
  }

  // Fall, sway, and meet the lantern.
  const all = [
    ...world.embers.map((f) => ({ f, list: world.embers, kind: 'ember' })),
    ...world.shards.map((f) => ({ f, list: world.shards, kind: 'shard' })),
    ...world.novas.map((f) => ({ f, list: world.novas, kind: 'nova' })),
    ...world.hearts.map((f) => ({ f, list: world.hearts, kind: 'heart' })),
  ];
  for (const { f, list, kind } of all) {
    drift(f, dt, world.time);
    const radius = CONFIG.PLAYER_R + (kind === 'ember' ? CONFIG.EMBER_R : kind === 'shard' ? CONFIG.SHARD_R : kind === 'nova' ? CONFIG.NOVA_R : CONFIG.HEART_R);
    if (f.y > CONFIG.FIELD_H + 30) {
      const i = list.indexOf(f);
      if (i >= 0) list.splice(i, 1);
      if (kind === 'ember') {
        world.combo = 0;
        world.comboTimer = 0;
      }
      continue;
    }
    if (!near(player, f, radius)) continue;
    const i = list.indexOf(f);
    if (i >= 0) list.splice(i, 1);
    if (kind === 'ember') catchEmber(world, f);
    else if (kind === 'nova') catchNova(world, f);
    else if (kind === 'heart') catchHeart(world, f);
    else if (kind === 'shard') {
      // A dashing lantern shatters shards; a calm one is hurt by them.
      if (player.dashTime > 0) smashShard(world, f);
      else hurtPlayer(world);
    }
  }

  // A dash also clears shards that drift into its ring mid-burst.
  if (player.dashTime > 0) {
    for (let i = world.shards.length - 1; i >= 0; i--) {
      const shard = world.shards[i];
      if (near(player, shard, CONFIG.DASH_SMASH_R)) {
        world.shards.splice(i, 1);
        smashShard(world, shard);
      }
    }
  }

  updateFx(world, dt);
}

function updateFx(world, dt) {
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const p = world.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.life -= dt;
    if (p.life <= 0) world.particles.splice(i, 1);
  }
  for (let i = world.floaters.length - 1; i >= 0; i--) {
    const f = world.floaters[i];
    f.y -= 46 * dt;
    f.life -= dt;
    if (f.life <= 0) world.floaters.splice(i, 1);
  }
}

// Read-only snapshot for the HUD and the test hook.
export function readState(world) {
  return {
    screen: world.screen,
    score: world.score,
    best: world.best,
    combo: world.combo,
    wave: world.wave,
    lives: world.lives,
    elapsed: Math.floor(world.elapsed),
    embersCaught: world.embersCaught,
    shardsSmashed: world.shardsSmashed,
    playerX: Math.round(world.player.x),
    dashCooldown: Math.max(0, world.player.dashCooldown),
    dashing: world.player.dashTime > 0,
    invincible: world.player.invincible > 0,
    over: world.over,
    cause: world.cause,
  };
}

// Exposed for tests and screenshots: the wave's fall speed and spawn rate.
export function waveStats(wave) {
  return { fallSpeed: fallSpeed(wave), spawnRate: spawnRate(wave) };
}
