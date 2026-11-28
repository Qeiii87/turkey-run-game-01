// ui.js — everything drawn on top of the game: the HUD (score, distance,
// hearts, stage, best) and the four screens (title, pause, caught, escaped).
// All text is drawn on the canvas so the screenshots show exactly what a
// player sees, with a warm autumn palette and big readable type.
export function drawHud(ctx, state) {
  const { score, distanceM, hearts, stage, best, shield } = state;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Score, top left.
  ctx.fillStyle = 'rgba(28, 18, 16, 0.55)';
  roundRect(ctx, 12, 10, 210, 64, 10);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`SCORE ${score}`, 24, 38);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`${distanceM}m  ·  ${stage.name}`, 24, 62);

  // Hearts, top right.
  const heartX = 940;
  for (let i = 0; i < 3; i++) {
    const x = heartX - i * 34;
    const filled = i < hearts;
    drawHeart(ctx, x, 34, filled);
  }

  // Shield indicator under the hearts.
  if (shield) {
    ctx.fillStyle = '#7ab4ff';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('FEATHER SHIELD', 940, 66);
  }

  // Best score, bottom left.
  ctx.fillStyle = 'rgba(28, 18, 16, 0.45)';
  ctx.font = '14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`BEST ${best}`, 14, 528);
  ctx.textAlign = 'right';
  ctx.fillText('P pause · M mute · R restart', 946, 528);
  ctx.restore();
}

function drawHeart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? '#d23b2e' : 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-12, -4, -6, -12, 0, -5);
  ctx.bezierCurveTo(6, -12, 12, -4, 0, 8);
  ctx.fill();
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, title, lines, accent) {
  ctx.save();
  ctx.fillStyle = 'rgba(28, 18, 16, 0.62)';
  ctx.fillRect(0, 0, 960, 540);
  ctx.fillStyle = '#fff6e0';
  roundRect(ctx, 180, 92, 600, 356, 18);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  roundRect(ctx, 180, 92, 600, 356, 18);
  ctx.stroke();
  ctx.fillStyle = '#7a3b12';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 480, 168);
  ctx.fillStyle = '#3a2415';
  ctx.font = '19px system-ui, sans-serif';
  let y = 208;
  for (const line of lines) {
    ctx.fillText(line, 480, y);
    y += 27;
  }
  ctx.restore();
}

export function drawTitle(ctx, best) {
  panel(
    ctx,
    'GOBBLE GETAWAY',
    [
      'Thanksgiving is coming — and you are the dinner.',
      'Outrun the farmer, dodge the oven and the carving knife,',
      'grab the corn, and make it 1000m to the woods.',
      '',
      'SPACE / ↑ / tap — jump      S / ↓ — duck under knives',
      'P — pause      M — mute      R — restart',
      '',
      best > 0 ? `Best escape so far: ${best} points` : 'No escape yet. The farmer is hungry.',
      '',
      'Press ENTER or click to run!',
    ],
    '#c2571b',
  );
}

export function drawPaused(ctx) {
  panel(ctx, 'PAUSED', ['The turkey catches its breath.', '', 'Press P or click to keep running.'], '#8a5a2b');
}

export function drawCaught(ctx, score, distanceM, best, isRecord) {
  panel(
    ctx,
    'CAUGHT!',
    [
      'The farmer got you. The oven was already warm.',
      '',
      `You ran ${distanceM}m and scored ${score} points.`,
      isRecord ? 'New best escape!' : `Best escape: ${best} points.`,
      '',
      'Press R or click to run again.',
    ],
    '#d23b2e',
  );
}

export function drawEscaped(ctx, score, best, isRecord) {
  panel(
    ctx,
    'ESCAPED!',
    [
      '1000 metres — you made it to the woods!',
      'The farmer is still looking under the hay bales.',
      '',
      `Final score: ${score} points.`,
      isRecord ? 'New best escape!' : `Best escape: ${best} points.`,
      '',
      'Press R or click to run again.',
    ],
    '#4e8a3a',
  );
}
