// obstacles.js — everything the turkey must jump over, duck under, or collect.
// Obstacles are spawned ahead of the screen on a timer that tightens as the
// game speeds up; pickups (corn, golden corn, feather shields) ride between them.
// Each obstacle knows whether it is beaten by jumping or by ducking.
import { GROUND_Y } from './turkey.js';

export const OBSTACLE_KINDS = {
  fence: { w: 26, h: 52, beat: 'jump', points: 0 },
  haybale: { w: 54, h: 46, beat: 'jump', points: 0 },
  crate: { w: 48, h: 48, beat: 'jump', points: 0 },
  oven: { w: 58, h: 74, beat: 'jump', points: 0 },
  knifeRack: { w: 44, h: 60, beat: 'duck', points: 0 },
  rollingPin: { w: 40, h: 34, beat: 'duck', points: 0 },
};

const STAGE_TABLES = {
  farmyard: ['fence', 'fence', 'haybale', 'knifeRack'],
  barn: ['crate', 'fence', 'rollingPin', 'haybale', 'knifeRack'],
  kitchen: ['oven', 'knifeRack', 'rollingPin', 'crate', 'oven'],
};

export class ObstacleField {
  constructor(rng) {
    this.rng = rng;
    this.items = [];
    this.spawnIn = 90;
  }

  reset() {
    this.items = [];
    this.spawnIn = 90;
  }

  // stage: 'farmyard' | 'barn' | 'kitchen'. speed: current px/frame.
  update(stage, speed, distanceM) {
    this.spawnIn -= 1;
    if (this.spawnIn <= 0) {
      this.spawn(stage, distanceM);
      // Gaps shrink as speed grows, but never below a fair minimum.
      const gap = this.rng.range(72, 132) - speed * 2.2;
      this.spawnIn = Math.max(52, gap);
    }
    for (const item of this.items) item.x -= speed;
    this.items = this.items.filter((item) => item.x + item.w > -80);
  }

  spawn(stage, distanceM) {
    const table = STAGE_TABLES[stage];
    const kind = this.rng.pick(table);
    const def = OBSTACLE_KINDS[kind];
    const item = { type: 'obstacle', kind, x: 980, w: def.w, h: def.h, beat: def.beat, passed: false };
    this.items.push(item);

    // Sometimes a pickup rides just before or after the obstacle.
    const roll = this.rng.float();
    if (roll < 0.45) {
      const golden = this.rng.float() < 0.16;
      this.items.push({
        type: 'pickup',
        kind: golden ? 'goldenCorn' : 'corn',
        x: 980 + this.rng.range(50, 130),
        y: GROUND_Y - this.rng.pick([70, 110, 150]),
        w: 26,
        h: 26,
        passed: false,
      });
    } else if (roll < 0.55) {
      this.items.push({ type: 'pickup', kind: 'feather', x: 980 + 80, y: GROUND_Y - 120, w: 26, h: 26, passed: false });
    }
  }

  // Used by screenshot mode to lay out a fixed, readable scene.
  place(kind, x, y = null) {
    const def = OBSTACLE_KINDS[kind];
    if (def) {
      this.items.push({ type: 'obstacle', kind, x, w: def.w, h: def.h, beat: def.beat, passed: true });
    } else {
      this.items.push({ type: 'pickup', kind, x, y: y ?? GROUND_Y - 100, w: 26, h: 26, passed: false });
    }
  }

  // Hitbox of an item, shaved in a little so near-misses feel fair.
  // Hanging hazards (knives, rolling pin) are drawn so their lowest point
  // sits between the standing turkey's head (y 408) and the ducking turkey's
  // head (y 432): standing is hit, ducking slides under.
  box(item) {
    if (item.type === 'pickup') return { x: item.x + 4, y: item.y + 4, w: item.w - 8, h: item.h - 8 };
    if (item.kind === 'knifeRack') {
      return { x: item.x + 6, y: GROUND_Y - 64, w: item.w - 12, h: 24 };
    }
    if (item.kind === 'rollingPin') {
      return { x: item.x + 6, y: GROUND_Y - 59, w: item.w - 12, h: 18 };
    }
    return { x: item.x + 5, y: GROUND_Y - item.h + 4, w: item.w - 10, h: item.h - 4 };
  }

  draw(ctx, time) {
    for (const item of this.items) {
      if (item.type === 'pickup') this.drawPickup(ctx, item, time);
      else this.drawObstacle(ctx, item);
    }
  }

  drawPickup(ctx, item, time) {
    const bob = Math.sin(time * 0.09 + item.x * 0.02) * 3;
    const cx = item.x + item.w / 2;
    const cy = item.y + item.h / 2 + bob;
    if (item.kind === 'corn' || item.kind === 'goldenCorn') {
      const gold = item.kind === 'goldenCorn';
      ctx.fillStyle = gold ? '#ffd94d' : '#f2c14e';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 8, 12, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = gold ? '#e0a800' : '#c98f1b';
      ctx.lineWidth = 1.5;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(cx - 4 + i * 4, cy - 8);
        ctx.lineTo(cx - 4 + i * 4, cy + 8);
        ctx.stroke();
      }
      ctx.fillStyle = '#4e8a3a';
      ctx.beginPath();
      ctx.ellipse(cx - 6, cy - 10, 7, 3, -0.6, 0, Math.PI * 2);
      ctx.fill();
      if (gold) {
        ctx.strokeStyle = 'rgba(255, 217, 77, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 16 + Math.sin(time * 0.12) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      // Feather shield.
      ctx.fillStyle = '#f5efe0';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 7, 12, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c2571b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 2, cy - 10);
      ctx.lineTo(cx + 2, cy + 10);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(120, 180, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(cx, cy, 17, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  drawObstacle(ctx, item) {
    const x = item.x;
    const top = GROUND_Y - item.h;
    if (item.kind === 'fence') {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(x, top, 5, item.h);
      ctx.fillRect(x + item.w - 5, top, 5, item.h);
      ctx.fillStyle = '#a4713a';
      ctx.fillRect(x - 2, top + 8, item.w + 4, 7);
      ctx.fillRect(x - 2, top + 26, item.w + 4, 7);
    } else if (item.kind === 'haybale') {
      ctx.fillStyle = '#e0aa4e';
      ctx.beginPath();
      ctx.arc(x + item.w / 2, GROUND_Y - item.h / 2 + 4, item.w / 2 - 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b9832f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + item.w / 2, GROUND_Y - item.h / 2 + 4, item.w / 2 - 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 6, GROUND_Y - item.h + 12);
      ctx.lineTo(x + item.w - 6, GROUND_Y - 10);
      ctx.stroke();
    } else if (item.kind === 'crate') {
      ctx.fillStyle = '#9a6b33';
      ctx.fillRect(x, top, item.w, item.h);
      ctx.strokeStyle = '#6b4a2a';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, top + 2, item.w - 4, item.h - 4);
      ctx.beginPath();
      ctx.moveTo(x + 2, top + 2);
      ctx.lineTo(x + item.w - 2, top + item.h - 2);
      ctx.moveTo(x + item.w - 2, top + 2);
      ctx.lineTo(x + 2, top + item.h - 2);
      ctx.stroke();
    } else if (item.kind === 'oven') {
      ctx.fillStyle = '#4a4a52';
      ctx.fillRect(x, top, item.w, item.h);
      ctx.fillStyle = '#2c2c33';
      ctx.fillRect(x + 6, top + 10, item.w - 12, 30);
      // Glowing hot window.
      const glow = 0.6 + 0.4 * Math.sin(Date.now() / 300);
      ctx.fillStyle = `rgba(255, ${Math.floor(120 + 80 * glow)}, 40, 0.9)`;
      ctx.fillRect(x + 10, top + 14, item.w - 20, 22);
      ctx.fillStyle = '#c8c8d0';
      ctx.fillRect(x + 8, top + 48, item.w - 16, 6);
      ctx.fillStyle = '#8a8a96';
      ctx.beginPath();
      ctx.arc(x + 14, top + 56, 4, 0, Math.PI * 2);
      ctx.arc(x + item.w - 14, top + 56, 4, 0, Math.PI * 2);
      ctx.fill();
      // A wisp of heat.
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + item.w / 2 - 8, top - 4);
      ctx.quadraticCurveTo(x + item.w / 2 + 4, top - 16, x + item.w / 2 - 4, top - 26);
      ctx.stroke();
    } else if (item.kind === 'knifeRack') {
      // A rack of carving knives hanging low: duck under it. The blades end
      // at y 420 — below a standing turkey's head (408) and above a ducking
      // turkey's head (432).
      ctx.fillStyle = '#6b4a2a';
      ctx.fillRect(x, GROUND_Y - 90, item.w, 8);
      ctx.fillRect(x + 4, GROUND_Y - 90, 4, 52);
      ctx.fillRect(x + item.w - 8, GROUND_Y - 90, 4, 52);
      for (let i = 0; i < 3; i++) {
        const kx = x + 8 + i * 13;
        ctx.fillStyle = '#5a4632';
        ctx.fillRect(kx - 2, GROUND_Y - 82, 5, 12);
        ctx.fillStyle = '#e8e8f0';
        ctx.beginPath();
        ctx.moveTo(kx - 3, GROUND_Y - 64);
        ctx.lineTo(kx + 3, GROUND_Y - 64);
        ctx.lineTo(kx, GROUND_Y - 40);
        ctx.closePath();
        ctx.fill();
      }
    } else if (item.kind === 'rollingPin') {
      // A rolling pin on a low stand: duck under it. The pin sits at y 401-419.
      ctx.fillStyle = '#6b4a2a';
      ctx.fillRect(x + 2, GROUND_Y - 50, 5, 50);
      ctx.fillRect(x + item.w - 7, GROUND_Y - 50, 5, 50);
      ctx.fillStyle = '#c98f5a';
      ctx.beginPath();
      ctx.ellipse(x + item.w / 2, GROUND_Y - 50, item.w / 2 - 2, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(x - 4, GROUND_Y - 53, 8, 6);
      ctx.fillRect(x + item.w - 4, GROUND_Y - 53, 8, 6);
    }
  }
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
