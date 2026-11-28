// turkey.js — the player: a turkey drawn from canvas shapes, with run, jump,
// duck and stumble states. Physics are simple and forgiving: a generous jump,
// a fast fall, and a duck that shrinks the hitbox so knives pass overhead.
export const TURKEY_X = 170;
export const GROUND_Y = 460;

const GRAVITY = 0.55;
const JUMP_SPEED = -13.2;
const STAND_HEIGHT = 58;
const DUCK_HEIGHT = 34;
const WIDTH = 62;

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.y = GROUND_Y; // Feet position.
    this.vy = 0;
    this.jumping = false;
    this.ducking = false;
    this.stumbleTimer = 0;
    this.invulnerableTimer = 0;
    this.runCycle = 0;
    this.wingFlap = 0;
  }

  get height() {
    return this.ducking ? DUCK_HEIGHT : STAND_HEIGHT;
  }

  get width() {
    return WIDTH;
  }

  // Hitbox, slightly forgiving: shaved in from the drawn shape.
  get box() {
    return {
      x: TURKEY_X + 8,
      y: this.y - this.height + 6,
      w: WIDTH - 16,
      h: this.height - 8,
    };
  }

  get onGround() {
    return this.y >= GROUND_Y;
  }

  jump() {
    if (!this.onGround) return false;
    this.vy = JUMP_SPEED;
    this.jumping = true;
    this.ducking = false;
    this.wingFlap = 1;
    return true;
  }

  setDuck(held) {
    this.ducking = held && this.onGround;
  }

  stumble() {
    this.stumbleTimer = 18;
    this.invulnerableTimer = 90;
  }

  get invulnerable() {
    return this.invulnerableTimer > 0;
  }

  update(speed) {
    if (this.stumbleTimer > 0) this.stumbleTimer -= 1;
    if (this.invulnerableTimer > 0) this.invulnerableTimer -= 1;
    if (this.wingFlap > 0) this.wingFlap -= 0.08;
    this.runCycle += speed * 0.045;

    if (this.jumping || !this.onGround) {
      this.vy += GRAVITY;
      this.y += this.vy;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.jumping = false;
      }
    }
  }

  draw(ctx) {
    const x = TURKEY_X;
    const top = this.y - this.height;
    const blink = this.invulnerable && Math.floor(this.invulnerableTimer / 6) % 2 === 0;
    ctx.save();
    if (blink) ctx.globalAlpha = 0.45;
    const stumbleLean = this.stumbleTimer > 0 ? -0.18 : 0;
    ctx.translate(x + WIDTH / 2, this.y);
    ctx.rotate(stumbleLean);

    // Tail feathers: a fan of autumn colours.
    const featherColours = ['#c2571b', '#e07b39', '#f2a541', '#8a5a2b', '#d96c2c'];
    ctx.save();
    ctx.translate(-14, -this.height + 26);
    for (let i = 0; i < 5; i++) {
      const angle = -0.9 + i * 0.45;
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = featherColours[i];
      ctx.beginPath();
      ctx.ellipse(0, -20, 7, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Body: a plump brown oval.
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(0, -this.height / 2 - 2, 26, this.height / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    // Belly patch.
    ctx.fillStyle = '#a4713a';
    ctx.beginPath();
    ctx.ellipse(2, -this.height / 2 + 8, 16, this.height / 2 - 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wing: flaps while jumping, tucks while running.
    const flap = this.jumping ? -0.9 + this.wingFlap * 0.5 : Math.sin(this.runCycle * 2) * 0.12 - 0.15;
    ctx.save();
    ctx.translate(-4, -this.height + 18);
    ctx.rotate(flap);
    ctx.fillStyle = '#5e3a17';
    ctx.beginPath();
    ctx.ellipse(-8, 6, 16, 9, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Head and neck.
    const headX = 20;
    const headY = -this.height + 2;
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(8, -this.height + 16);
    ctx.quadraticCurveTo(18, -this.height - 2, headX, headY + 2);
    ctx.stroke();
    // Head.
    ctx.fillStyle = '#8c5a2e';
    ctx.beginPath();
    ctx.arc(headX, headY, 11, 0, Math.PI * 2);
    ctx.fill();
    // Wattle.
    ctx.fillStyle = '#d23b2e';
    ctx.beginPath();
    ctx.ellipse(headX + 6, headY + 10, 4, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#f2a541';
    ctx.beginPath();
    ctx.moveTo(headX + 8, headY - 2);
    ctx.lineTo(headX + 20, headY + 2);
    ctx.lineTo(headX + 8, headY + 6);
    ctx.closePath();
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#1c1210';
    ctx.beginPath();
    ctx.arc(headX + 4, headY - 3, 2.6, 0, Math.PI * 2);
    ctx.fill();
    // Snood.
    ctx.strokeStyle = '#d23b2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(headX + 10, headY - 8);
    ctx.quadraticCurveTo(headX + 14, headY - 2, headX + 11, headY + 2);
    ctx.stroke();

    // Legs: two scrawny orange legs, running when on the ground.
    ctx.strokeStyle = '#e07b39';
    ctx.lineWidth = 4;
    const legSwing = this.onGround ? Math.sin(this.runCycle) * 10 : 6;
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(8, -4);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();
    // Feet.
    ctx.fillStyle = '#e07b39';
    ctx.beginPath();
    ctx.ellipse(-6 + legSwing, 1, 7, 2.5, 0, 0, Math.PI * 2);
    ctx.ellipse(8 - legSwing, 1, 7, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
