// Fixed starfield background: deterministic stars and soft nebula glows,
// drawn behind the chart so the same frame paints the same way every run.
import { PLAY_H, PLAY_W } from "./survey-config.js";

function hashSeed(i) {
  let s = (i + 1) * 2654435761;
  s ^= s >>> 15;
  s = (s * 2246822519) >>> 0;
  s ^= s >>> 13;
  return s >>> 0;
}

export function makeStarfield() {
  const stars = [];
  for (let i = 0; i < 190; i++) {
    const h = hashSeed(i);
    stars.push({
      x: (h % 1000) / 1000 * PLAY_W,
      y: ((h >>> 8) % 1000) / 1000 * PLAY_H,
      size: 0.6 + ((h >>> 16) % 10) / 10 * 1.6,
      twinkle: (h >>> 22) % 5,
      warm: (h >>> 4) % 7 === 0,
    });
  }
  return { stars, tick: 0 };
}

export function drawStarfield(ctx, field, timeSeconds) {
  ctx.save();
  ctx.fillStyle = "#05081a";
  ctx.fillRect(0, 0, PLAY_W, PLAY_H);

  const glows = [
    { x: 180, y: 130, r: 210, colour: "rgba(64, 84, 180, 0.20)" },
    { x: 700, y: 560, r: 240, colour: "rgba(150, 60, 140, 0.14)" },
    { x: 618, y: 318, r: 300, colour: "rgba(255, 170, 60, 0.10)" },
  ];
  for (const g of glows) {
    const grad = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r);
    grad.addColorStop(0, g.colour);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(g.x - g.r, g.y - g.r, g.r * 2, g.r * 2);
  }

  for (const s of field.stars) {
    const phase = (timeSeconds * 0.7 + s.twinkle) % 3;
    const alpha = phase < 1 ? 0.55 : phase < 2 ? 1 : 0.75;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = s.warm ? "#ffe6b8" : "#dfeaff";
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
