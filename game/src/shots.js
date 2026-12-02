// Deterministic screenshot scenes for ?shot=start|play|dash|end&seed=1.
// Each scene stages a world by hand — no simulation runs, so the frame the
// browser paints is exactly the frame staged here, every time. The scenes
// are renders of the game's own drawing code, not pictures: the title, a
// busy mid-game moment, a dash smashing shards, and the game-over panel.

import { CONFIG } from './config.js';
import { createWorld, startGame } from './world.js';

function placeEmber(world, x, y, vy = 120) {
  world.embers.push({ kind: 'ember', x, y, vy, sway: 14, phase: 1.2, rot: 0, vr: 0 });
}

function placeShard(world, x, y, vy = 150, rot = 0.6) {
  world.shards.push({ kind: 'shard', x, y, vy, sway: 18, phase: 2.1, rot, vr: 0.7 });
}

function placeNova(world, x, y) {
  world.novas.push({ kind: 'nova', x, y, vy: 90, sway: 10, phase: 0.5, rot: 0, vr: 0 });
}

function placeHeart(world, x, y) {
  world.hearts.push({ kind: 'heart', x, y, vy: 100, sway: 10, phase: 0.9, rot: 0, vr: 0 });
}

// A drifting ember field behind the title screen: the game is alive even
// before the first keypress.
function stageStart(world) {
  world.screen = 'title';
  world.score = 0;
  world.wave = 1;
  world.lives = 3;
  placeEmber(world, 300, 220);
  placeEmber(world, 520, 130);
  placeEmber(world, 760, 260);
  placeEmber(world, 980, 150);
  placeShard(world, 640, 180);
  placeShard(world, 880, 320);
  placeNova(world, 420, 320);
}

// Mid-game: wave 2, a healthy combo, embers and shards all over the sky.
function stagePlay(world) {
  startGame(world);
  world.elapsed = 30;
  world.wave = 2;
  world.score = 420;
  world.combo = 6;
  world.comboTimer = 2;
  world.lives = 4;
  world.embersCaught = 41;
  world.player.x = 640;
  placeEmber(world, 300, 300);
  placeEmber(world, 480, 180);
  placeEmber(world, 700, 420);
  placeEmber(world, 900, 240);
  placeEmber(world, 1080, 380);
  placeShard(world, 380, 460);
  placeShard(world, 760, 200);
  placeShard(world, 980, 520);
  placeShard(world, 1120, 160);
  placeNova(world, 560, 330);
  placeHeart(world, 240, 500);
}

// The dash at its best: three shards inside the smash ring, the lantern
// mid-burst, +25 floating off each one.
function stageDash(world) {
  startGame(world);
  world.elapsed = 12;
  world.wave = 1;
  world.score = 175;
  world.combo = 4;
  world.comboTimer = 2.5;
  world.lives = 3;
  world.embersCaught = 17;
  world.shardsSmashed = 3;
  world.player.x = 640;
  world.player.y = CONFIG.PLAYER_Y;
  world.player.dashTime = 0.12;
  world.player.dashCooldown = 0.9;
  placeShard(world, 604, 668, 0, 0.4);
  placeShard(world, 676, 676, 0, 1.1);
  placeShard(world, 640, 640, 0, 2.0);
  placeShard(world, 420, 300);
  placeShard(world, 900, 220);
  placeEmber(world, 300, 420);
  placeEmber(world, 980, 480);
  for (const [x, y] of [[604, 640], [676, 648], [640, 612]]) {
    world.floaters.push({ x, y, text: '+25', color: '#c77dff', life: 0.8, max: CONFIG.FLOATER_LIFE });
  }
  for (const [x, y] of [[604, 668], [676, 676], [640, 640]]) {
    for (let i = 0; i < 6; i++) {
      world.particles.push({
        x: x + (i - 2.5) * 8, y: y + (i % 2) * 10 - 5,
        vx: (i - 2.5) * 40, vy: -60 - i * 12,
        life: 0.6, max: 0.8, r: 3.5, color: '#b26bff',
      });
    }
  }
}

// The end of a long drift: game over, final score, wave 9, 126 embers.
function stageEnd(world) {
  startGame(world);
  world.elapsed = 225;
  world.wave = 9;
  world.score = 5200;
  world.best = 5200;
  world.embersCaught = 126;
  world.shardsSmashed = 31;
  world.lives = 0;
  world.screen = 'over';
  world.over = true;
  world.cause = 'A gloom shard struck Luma.';
  world.player.x = 640;
  placeEmber(world, 340, 260);
  placeEmber(world, 940, 200);
  placeShard(world, 640, 640, 0, 0.9);
  placeShard(world, 560, 560, 0, 2.2);
}

export function stageShot(name, seed = 1) {
  const world = createWorld(seed);
  if (name === 'start') stageStart(world);
  else if (name === 'play') stagePlay(world);
  else if (name === 'dash') stageDash(world);
  else if (name === 'end') stageEnd(world);
  else throw new Error(`unknown shot: ${name}`);
  return world;
}
