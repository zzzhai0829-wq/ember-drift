// Ember Drift — all tuning numbers in one place.
// The lantern sprite Luma catches falling embers, dodges gloomy shards,
// and dashes through them. Every number below is part of the game's feel:
// one rule to learn in ten seconds, then waves that keep pressing harder.

export const CONFIG = Object.freeze({
  // Playfield (the canvas is 1280x800, screenshots are taken at this size).
  FIELD_W: 1280,
  FIELD_H: 800,
  GROUND_Y: 760,

  // Luma, the paper lantern.
  PLAYER_Y: 700,
  PLAYER_R: 26,
  PLAYER_SPEED: 430,
  PLAYER_EDGE: 44,

  // Flare dash: a short burst that smashes nearby shards.
  DASH_TIME: 0.22,
  DASH_MULT: 3.1,
  DASH_COOLDOWN: 1.4,
  DASH_SMASH_R: 52,

  // Falling things.
  EMBER_R: 12,
  SHARD_R: 16,
  NOVA_R: 14,
  HEART_R: 14,

  // Scoring. A catch raises the combo first, then pays by it.
  EMBER_POINTS: 10,
  NOVA_POINTS: 50,
  SMASH_POINTS: 25,
  COMBO_MAX: 8,
  COMBO_WINDOW: 3,

  // Lives.
  LIVES_START: 3,
  LIVES_MAX: 5,
  INVINCIBLE_TIME: 1.5,

  // Falling speed and spawn pressure grow with the wave.
  FALL_BASE: 95,
  FALL_PER_WAVE: 14,
  SPAWN_BASE: 0.9,
  SPAWN_PER_WAVE: 0.16,
  SPAWN_MAX: 3.4,
  WAVE_SECONDS: 25,

  // Spawn mix. Shards get more common as waves rise; novas and hearts stay rare.
  SHARD_CHANCE_BASE: 0.18,
  SHARD_CHANCE_PER_WAVE: 0.04,
  SHARD_CHANCE_MAX: 0.45,
  NOVA_CHANCE: 0.03,
  HEART_CHANCE: 0.02,

  // Feel: hit shake, red flash, and how long floating score text lives.
  SHAKE_TIME: 0.35,
  FLASH_TIME: 0.45,
  FLOATER_LIFE: 0.9,
});
