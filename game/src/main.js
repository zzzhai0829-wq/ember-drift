// Ember Drift — the frame loop, the screens, and the test hook.
// ?shot=start|play|dash|end&seed=1 stages a frozen scene for screenshots:
// the world is drawn but never stepped, so the staged frame is the frame
// captured. Otherwise the game runs live: title, play, pause, game over.

import { CONFIG } from './config.js';
import { createWorld, startGame, updateWorld, hurtPlayer, readState } from './world.js';
import { drawWorld } from './render.js';
import { createInput, bindInput } from './input.js';
import { createAudio, ensureAudio, sfxCatch, sfxNova, sfxHeart, sfxHurt, sfxDash, sfxSmash, sfxWave, sfxOver } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

const world = shotName ? stageShot(shotName, seed) : createWorld(seed);
const input = createInput();
const audio = createAudio();

bindInput(input, canvas, audio, () => ensureAudio(audio));

function playEvent(event) {
  switch (event.type) {
    case 'catch': sfxCatch(audio, event.combo); break;
    case 'nova': sfxNova(audio); break;
    case 'heart': sfxHeart(audio); break;
    case 'hurt': sfxHurt(audio); break;
    case 'dash': sfxDash(audio); break;
    case 'smash': sfxSmash(audio); break;
    case 'wave': sfxWave(audio, event.wave); break;
    case 'over': sfxOver(audio); break;
    default: break;
  }
}

function drainEvents() {
  while (world.events.length > 0) playEvent(world.events.shift());
}

function handleQueues() {
  if (input.muteQueued) {
    input.muteQueued = false;
    audio.muted = !audio.muted;
  }
  if (input.startQueued) {
    input.startQueued = false;
    ensureAudio(audio);
    if (world.screen === 'title' || world.screen === 'over') startGame(world);
    else if (world.screen === 'pause') world.screen = 'play';
  }
  if (input.restartQueued) {
    input.restartQueued = false;
    ensureAudio(audio);
    if (world.screen === 'over' || world.screen === 'pause' || world.screen === 'play') startGame(world);
  }
  if (input.pauseQueued) {
    input.pauseQueued = false;
    if (world.screen === 'play') world.screen = 'pause';
    else if (world.screen === 'pause') world.screen = 'play';
  }
}

let last = performance.now();
let frames = 0;

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  frames++;
  if (shotName) {
    // Frozen scene: only the sky's twinkle advances.
    world.time += dt;
    drawWorld(ctx, world);
  } else {
    handleQueues();
    const dash = input.dashQueued;
    input.dashQueued = false;
    if (world.screen === 'play') {
      updateWorld(world, dt, { left: input.left, right: input.right, pointerX: input.pointerX, dash });
    } else if (world.screen === 'title' || world.screen === 'over') {
      updateWorld(world, dt, { left: false, right: false, pointerX: null, dash: false });
    }
    drainEvents();
    drawWorld(ctx, world);
  }
  if (frames === 2) window.__emberDriftReady = true;
  requestAnimationFrame(frame);
}

// A small hook for the automated play test: read the state, start a run,
// hurt the lantern on purpose, or queue a dash. It never changes the game
// for a human player.
window.__emberDrift = {
  state: () => readState(world),
  start: () => startGame(world),
  hurt: (cause) => hurtPlayer(world, cause),
  dash: () => { input.dashQueued = true; },
  setMuted: (muted) => { audio.muted = muted; },
  isMuted: () => audio.muted,
};

requestAnimationFrame(frame);
