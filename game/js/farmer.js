// farmer.js — the chaser. The farmer trails behind the turkey; every stumble
// lets him close the gap, and clean running slowly opens it again. If the gap
// closes to nothing, the turkey is caught. He is drawn as a stout farmer with
// a straw hat, overalls and a carving knife glinting at his side.
export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    // Gap in pixels between the farmer's front and the turkey's tail.
    this.gap = 230;
    this.maxGap = 250;
    this.runCycle = 0;
    this.caughtPose = false;
  }

  // Called when the turkey stumbles: the farmer surges forward.
  surge(amount = 70) {
    this.gap = Math.max(0, this.gap - amount);
  }

  // Clean running lets the turkey pull away, slowly.
  recover() {
    if (this.gap < this.maxGap) this.gap = Math.min(this.maxGap, this.gap + 0.14);
  }

  get x() {
    // The turkey's left edge minus the gap, minus the farmer's own width.
    return 170 - this.gap - 70;
  }

  get caught() {
    return this.gap <= 24;
  }

  update(speed) {
    this.runCycle += speed * 0.05;
  }

  draw(ctx) {
    const groundY = 460;
    const x = this.x;
    if (x < -110) return; // Still off the left edge.
    ctx.save();
    ctx.translate(x, groundY);

    const legSwing = Math.sin(this.runCycle) * 12;
    // Legs: blue overalls.
    ctx.strokeStyle = '#2f4d7a';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -52);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(10, -52);
    ctx.lineTo(10 - legSwing, 0);
    ctx.stroke();

    // Body: red plaid shirt.
    ctx.fillStyle = '#b03a2e';
    ctx.beginPath();
    ctx.ellipse(0, -78, 24, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    // Plaid crosses.
    ctx.strokeStyle = '#7d241a';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(-18, -92 + i * 14);
      ctx.lineTo(18, -92 + i * 14);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i * 12, -104);
      ctx.lineTo(i * 12, -52);
      ctx.stroke();
    }
    // Overalls straps.
    ctx.strokeStyle = '#2f4d7a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-12, -102);
    ctx.lineTo(-8, -78);
    ctx.moveTo(12, -102);
    ctx.lineTo(8, -78);
    ctx.stroke();

    // Arms pumping as he runs.
    ctx.strokeStyle = '#b03a2e';
    ctx.lineWidth = 8;
    const armSwing = Math.sin(this.runCycle) * 10;
    ctx.beginPath();
    ctx.moveTo(-20, -92);
    ctx.lineTo(-30, -70 + armSwing);
    ctx.moveTo(20, -92);
    ctx.lineTo(34, -72 - armSwing);
    ctx.stroke();

    // Head.
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(2, -116, 14, 0, Math.PI * 2);
    ctx.fill();
    // Moustache.
    ctx.fillStyle = '#6b4a2a';
    ctx.beginPath();
    ctx.ellipse(4, -110, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    // Eyes, narrowed and fixed on the turkey.
    ctx.fillStyle = '#1c1210';
    ctx.beginPath();
    ctx.arc(8, -120, 2, 0, Math.PI * 2);
    ctx.arc(14, -120, 2, 0, Math.PI * 2);
    ctx.fill();

    // Straw hat.
    ctx.fillStyle = '#e8c96a';
    ctx.beginPath();
    ctx.ellipse(2, -126, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(2, -132, 13, 8, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#b03a2e';
    ctx.fillRect(-11, -134, 26, 4);

    // The carving knife in his right hand, glinting.
    const glint = 0.5 + 0.5 * Math.sin(this.runCycle * 2);
    ctx.save();
    ctx.translate(36, -64);
    ctx.rotate(0.5);
    ctx.fillStyle = '#5a4632';
    ctx.fillRect(-3, 0, 6, 14);
    ctx.fillStyle = `rgba(230, 230, 240, ${0.65 + 0.35 * glint})`;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(4, 0);
    ctx.lineTo(0, -26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }
}
