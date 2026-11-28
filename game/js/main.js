// main.js — Gobble Getaway: a turkey escape game. The turkey auto-runs from the
// farmyard to the kitchen while the farmer chases from behind; jump the fences
// and ovens, duck under the carving knives, grab the corn, and reach 1000m to
// escape. One file owns the loop and the state machine; the turkey, the farmer,
// the obstacles, the world, the sounds, the input and the screens each live in
// their own module.
import { Turkey, TURKEY_X, GROUND_Y } from './turkey.js';
import { Farmer } from './farmer.js';
import { ObstacleField, boxesOverlap } from './obstacles.js';
import { World, stageFor } from './world.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { makeRng } from './rng.js';
import { drawHud, drawTitle, drawPaused, drawCaught, drawEscaped } from './ui.js';

const ESCAPE_DISTANCE_M = 1000;
const PX_PER_METRE = 28;
const BASE_SPEED = 5.2;
const MAX_SPEED = 11.5;

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.rng = makeRng(this.seedFromUrl());
    this.sounds = new SoundBank();
    this.input = new Input(canvas);
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.field = new ObstacleField(this.rng);
    this.world = new World(this.rng);
    this.state = 'title';
    this.score = 0;
    this.cornPoints = 0;
    this.distancePx = 0;
    this.hearts = 3;
    this.shield = false;
    this.best = this.loadBest();
    this.isRecord = false;
    this.time = 0;
    this.lastTick = 0;
    this.shot = this.shotFromUrl();
    this.setupShot();
  }

  seedFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const seed = Number.parseInt(params.get('seed') || '', 10);
    return Number.isFinite(seed) ? seed : (Date.now() % 2147483647);
  }

  shotFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get('shot') || null;
  }

  loadBest() {
    try {
      return Number.parseInt(window.localStorage.getItem('gobble-getaway-best') || '0', 10) || 0;
    } catch {
      return 0;
    }
  }

  saveBest() {
    try {
      window.localStorage.setItem('gobble-getaway-best', String(this.best));
    } catch {
      // Private mode or no storage: the best score just lives for the session.
    }
  }

  get distanceM() {
    return Math.floor(this.distancePx / PX_PER_METRE);
  }

  get speed() {
    return Math.min(MAX_SPEED, BASE_SPEED + this.distanceM * 0.006);
  }

  get stage() {
    return stageFor(this.distanceM);
  }

  // Screenshot mode: put the game into a fixed, readable scene before the
  // first frame, so headless renders show the title, a run, the kitchen, or
  // the end screen without any input.
  setupShot() {
    if (!this.shot) return;
    if (this.shot === 'run') {
      this.state = 'playing';
      this.distancePx = 120 * PX_PER_METRE;
      this.score = 340;
      this.cornPoints = 120;
      this.turkey.y = GROUND_Y - 70;
      this.turkey.jumping = true;
      this.turkey.vy = -4;
      this.field.place('fence', 430);
      this.field.place('haybale', 640);
      this.field.place('corn', 540, GROUND_Y - 130);
      this.field.place('corn', 590, GROUND_Y - 130);
      this.field.place('goldenCorn', 760, GROUND_Y - 110);
    } else if (this.shot === 'kitchen') {
      this.state = 'playing';
      this.distancePx = 720 * PX_PER_METRE;
      this.score = 1250;
      this.cornPoints = 530;
      this.hearts = 1;
      this.farmer.gap = 70;
      this.field.place('oven', 420);
      this.field.place('knifeRack', 620);
      this.field.place('corn', 540, GROUND_Y - 100);
    } else if (this.shot === 'caught') {
      this.state = 'caught';
      this.distancePx = 410 * PX_PER_METRE;
      this.score = 980;
      this.cornPoints = 570;
      this.hearts = 0;
      this.best = Math.max(this.best, 1240);
      this.isRecord = false;
    }
    // 'title' needs nothing: the game already opens on the title screen.
  }

  start() {
    this.sounds.unlock();
    this.sounds.click();
    this.resetRun();
    this.state = 'playing';
  }

  resetRun() {
    this.turkey.reset();
    this.farmer.reset();
    this.field.reset();
    this.score = 0;
    this.cornPoints = 0;
    this.distancePx = 0;
    this.hearts = 3;
    this.shield = false;
    this.isRecord = false;
  }

  endRun(escaped) {
    if (this.score > this.best) {
      this.best = this.score;
      this.isRecord = true;
      this.saveBest();
    }
    this.state = escaped ? 'escaped' : 'caught';
    if (escaped) this.sounds.escaped();
    else this.sounds.caught();
  }

  hitObstacle(item) {
    if (this.shield) {
      this.shield = false;
      this.sounds.shield();
      return;
    }
    this.hearts -= 1;
    this.turkey.stumble();
    this.farmer.surge(70);
    this.sounds.hit();
    if (this.hearts <= 0) this.endRun(false);
  }

  collect(item) {
    if (item.kind === 'corn') {
      this.cornPoints += 10;
      this.sounds.corn();
    } else if (item.kind === 'goldenCorn') {
      this.cornPoints += 50;
      this.sounds.golden();
    } else if (item.kind === 'feather') {
      this.shield = true;
      this.sounds.shield();
    }
  }

  update() {
    if (this.state !== 'playing') return;
    this.time += 1;
    const speed = this.speed;
    this.distancePx += speed;
    this.score = this.distanceM + this.cornPoints;

    // Input edges.
    if (this.input.jumpQueued && this.turkey.jump()) this.sounds.jump();
    this.turkey.setDuck(this.input.duckHeld);
    if (this.input.pauseQueued) {
      this.state = 'paused';
      this.input.consumeEdges();
      return;
    }

    this.turkey.update(speed);
    this.farmer.update(speed);
    this.farmer.recover();
    this.world.update(speed);
    this.field.update(this.stage.name.toLowerCase(), speed, this.distanceM);

    // Collisions.
    const turkeyBox = this.turkey.box;
    for (const item of this.field.items) {
      if (item.passed) continue;
      const box = this.field.box(item);
      if (item.type === 'pickup') {
        if (boxesOverlap(turkeyBox, box)) {
          this.collect(item);
          item.passed = true;
        }
      } else if (boxesOverlap(turkeyBox, box)) {
        if (!this.turkey.invulnerable) {
          this.hitObstacle(item);
          item.passed = true;
          if (this.state !== 'playing') return;
        }
      } else if (item.x + item.w < TURKEY_X && !item.passed) {
        // Cleared cleanly: a small dodge bonus.
        this.cornPoints += 5;
        item.passed = true;
      }
    }
    this.field.items = this.field.items.filter((item) => !item.passed || item.type === 'obstacle');

    // The farmer catches up: game over.
    if (this.farmer.caught) {
      this.endRun(false);
      return;
    }

    // 1000 metres: the woods. Escaped!
    if (this.distanceM >= ESCAPE_DISTANCE_M) {
      this.endRun(true);
      return;
    }

    this.input.consumeEdges();
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, 960, 540);
    this.world.draw(ctx, this.stage, this.time);
    this.field.draw(ctx, this.time);
    this.farmer.draw(ctx);
    this.turkey.draw(ctx);
    if (this.state === 'playing' || this.state === 'paused') {
      drawHud(ctx, {
        score: this.score,
        distanceM: this.distanceM,
        hearts: this.hearts,
        stage: this.stage,
        best: this.best,
        shield: this.shield,
      });
    }
    if (this.state === 'title') drawTitle(ctx, this.best);
    if (this.state === 'paused') drawPaused(ctx);
    if (this.state === 'caught') drawCaught(ctx, this.score, this.distanceM, this.best, this.isRecord);
    if (this.state === 'escaped') drawEscaped(ctx, this.score, this.best, this.isRecord);
  }

  tick(timestamp) {
    const dt = this.lastTick ? Math.min(50, timestamp - this.lastTick) : 16;
    this.lastTick = timestamp;
    // Keep the loop at a fixed 60Hz step so physics feel the same everywhere.
    const steps = Math.max(1, Math.round(dt / 16.7));
    for (let i = 0; i < steps && i < 3; i++) this.update();

    // Screen-level input: start, restart, pause, mute.
    if (this.input.muteQueued) {
      const muted = this.sounds.toggleMute();
      this.input.consumeEdges();
      void muted;
    }
    if (this.state === 'title' && (this.input.startQueued || this.input.jumpQueued)) {
      this.start();
    } else if ((this.state === 'caught' || this.state === 'escaped') && (this.input.restartQueued || this.input.startQueued || this.input.jumpQueued)) {
      this.start();
    } else if (this.state === 'paused' && (this.input.pauseQueued || this.input.startQueued || this.input.jumpQueued)) {
      this.state = 'playing';
      this.sounds.click();
    }
    if (this.input.restartQueued && this.state === 'playing') {
      this.start();
    }
    this.input.consumeEdges();
    this.render();
    window.requestAnimationFrame((t) => this.tick(t));
  }

  boot() {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.state === 'playing') this.state = 'paused';
    });
    window.requestAnimationFrame((t) => this.tick(t));
  }
}

// Exposed for screenshot tooling and debugging.
window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game');
  const game = new Game(canvas);
  window.__game = game;
  game.boot();
});
