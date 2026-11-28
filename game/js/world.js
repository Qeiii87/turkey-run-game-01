// world.js — the scrolling backdrop. Three stages of the escape, each with its
// own palette and props: the farmyard (fences, pumpkins, autumn trees), the barn
// (planks, hayloft, hanging lanterns), and the kitchen (tiles, a window, a
// roast on the table that the turkey must never become). Parallax layers move
// at different rates so the run feels fast.
import { GROUND_Y } from './turkey.js';

export const STAGES = [
  { name: 'Farmyard', from: 0, sky: '#f7c873', far: '#e8a75c', ground: '#b98a4e', accent: '#c2571b' },
  { name: 'Barn', from: 300, sky: '#e8a05c', far: '#b97a3e', ground: '#8a5f36', accent: '#e0aa4e' },
  { name: 'Kitchen', from: 650, sky: '#d98a4a', far: '#a85f33', ground: '#7a4a30', accent: '#ffd94d' },
];

export function stageFor(distanceM) {
  let stage = STAGES[0];
  for (const s of STAGES) if (distanceM >= s.from) stage = s;
  return stage;
}

export class World {
  constructor(rng) {
    this.rng = rng;
    this.scroll = 0;
    this.props = [];
    for (let i = 0; i < 14; i++) this.props.push(this.makeProp(i * 90));
  }

  makeProp(x) {
    const kind = this.rng.pick(['tree', 'pumpkin', 'fencepost', 'bush', 'cloud']);
    return { kind, x, scale: this.rng.range(0.8, 1.3) };
  }

  update(speed) {
    this.scroll += speed;
    for (const prop of this.props) {
      prop.x -= speed * 0.55;
      if (prop.x < -120) {
        prop.x = 960 + this.rng.range(0, 120);
        prop.kind = this.rng.pick(['tree', 'pumpkin', 'fencepost', 'bush', 'cloud']);
        prop.scale = this.rng.range(0.8, 1.3);
      }
    }
  }

  draw(ctx, stage, time) {
    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, 540);
    sky.addColorStop(0, stage.sky);
    sky.addColorStop(0.75, '#fbe3ae');
    sky.addColorStop(1, '#f7c873');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 960, 540);

    // Sun.
    ctx.fillStyle = 'rgba(255, 236, 170, 0.95)';
    ctx.beginPath();
    ctx.arc(830, 84, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 214, 110, 0.55)';
    ctx.beginPath();
    ctx.arc(830, 84, 56, 0, Math.PI * 2);
    ctx.fill();

    // Far hills.
    ctx.fillStyle = stage.far;
    ctx.beginPath();
    ctx.moveTo(0, 380);
    ctx.quadraticCurveTo(220, 300, 480, 372);
    ctx.quadraticCurveTo(720, 310, 960, 368);
    ctx.lineTo(960, 470);
    ctx.lineTo(0, 470);
    ctx.closePath();
    ctx.fill();

    // Props: trees, pumpkins, clouds drift by.
    for (const prop of this.props) this.drawProp(ctx, prop, stage, time);

    // Kitchen stage: a window with a roast on the sill, far in the back.
    if (stage.name === 'Kitchen') {
      ctx.fillStyle = 'rgba(255, 240, 200, 0.85)';
      ctx.fillRect(640, 150, 150, 130);
      ctx.strokeStyle = '#6b4a2a';
      ctx.lineWidth = 6;
      ctx.strokeRect(640, 150, 150, 130);
      ctx.beginPath();
      ctx.moveTo(715, 150);
      ctx.lineTo(715, 280);
      ctx.moveTo(640, 215);
      ctx.lineTo(790, 215);
      ctx.stroke();
      // The roast: a reminder of what is at stake.
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath();
      ctx.ellipse(715, 262, 34, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8c96a';
      ctx.beginPath();
      ctx.ellipse(715, 254, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ground.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, 960, 80);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(0, GROUND_Y, 960, 6);
    // Ground speckles scrolling with the world.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    const offset = this.scroll % 46;
    for (let x = -offset; x < 960; x += 46) {
      ctx.fillRect(x, GROUND_Y + 22, 18, 4);
      ctx.fillRect(x + 24, GROUND_Y + 52, 12, 4);
    }
    // Stage banner on the ground line.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(stage.name.toUpperCase(), 14, GROUND_Y + 18);
  }

  drawProp(ctx, prop, stage, time) {
    const x = prop.x;
    const s = prop.scale;
    if (prop.kind === 'cloud') {
      ctx.fillStyle = 'rgba(255, 250, 235, 0.9)';
      ctx.beginPath();
      ctx.ellipse(x, 90, 42 * s, 16 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 30 * s, 96, 30 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    if (prop.kind === 'tree') {
      ctx.fillStyle = '#6b4a2a';
      ctx.fillRect(x - 3 * s, 380, 7 * s, 70 * s);
      ctx.fillStyle = stage.accent;
      ctx.beginPath();
      ctx.arc(x, 360, 34 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.beginPath();
      ctx.arc(x - 10 * s, 348, 12 * s, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    if (prop.kind === 'pumpkin') {
      ctx.fillStyle = '#d96c2c';
      ctx.beginPath();
      ctx.ellipse(x, 442, 18 * s, 14 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b34d16';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, 442, 9 * s, 14 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#4e8a3a';
      ctx.fillRect(x - 2 * s, 424, 4 * s, 8 * s);
      return;
    }
    if (prop.kind === 'fencepost') {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(x, 420, 5, 40);
      ctx.fillRect(x - 14, 428, 34, 5);
      return;
    }
    // bush
    ctx.fillStyle = '#7a8a3a';
    ctx.beginPath();
    ctx.arc(x, 448, 20 * s, 0, Math.PI * 2);
    ctx.arc(x + 18 * s, 452, 14 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}
