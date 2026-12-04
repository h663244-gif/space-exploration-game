// The survey ship: heading, thrust, drift, heat, and the star slingshot.
// Physics lives here and nowhere else, so the painter only draws the result.
import { SLINGSHOT_RING, STAR_POS, STAR_RADIUS } from "./survey-config.js";

export function makeVessel(x, y) {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    heading: -Math.PI / 2,
    thrusting: false,
    heat: 0,
    slingArmed: true,
    slingFlash: 0,
    justSlung: false,
    trail: [],
  };
}

export function steerVessel(ship, input, dt) {
  ship.justSlung = false;
  const turnRate = 3.1;
  if (input.left) ship.heading -= turnRate * dt;
  if (input.right) ship.heading += turnRate * dt;

  ship.thrusting = input.thrust && !input.dead;
  if (ship.thrusting) {
    const accel = 175;
    ship.vx += Math.cos(ship.heading) * accel * dt;
    ship.vy += Math.sin(ship.heading) * accel * dt;
  }
  if (input.brake) {
    ship.vx *= Math.pow(0.12, dt);
    ship.vy *= Math.pow(0.12, dt);
  }

  // Gentle star gravity, felt most when close to Solace Star.
  const dx = STAR_POS.x - ship.x;
  const dy = STAR_POS.y - ship.y;
  const dist = Math.max(60, Math.hypot(dx, dy));
  const pull = 5200 / (dist * dist) * 60;
  ship.vx += (dx / dist) * pull * dt;
  ship.vy += (dy / dist) * pull * dt;

  // Slingshot: crossing the ring fast throws the ship forward and heats it.
  const speed = Math.hypot(ship.vx, ship.vy);
  if (ship.slingArmed && dist < SLINGSHOT_RING && speed > 55) {
    const boost = 1.55;
    ship.vx *= boost;
    ship.vy *= boost;
    ship.heat = Math.min(100, ship.heat + 34);
    ship.slingFlash = 1;
    ship.justSlung = true;
    ship.slingArmed = false;
  }
  if (dist > SLINGSHOT_RING + 26) ship.slingArmed = true;

  // Drift: light drag, a firm speed cap, and the star itself is solid.
  ship.vx *= Math.pow(0.995, dt * 60);
  ship.vy *= Math.pow(0.995, dt * 60);
  const capped = Math.hypot(ship.vx, ship.vy);
  if (capped > 300) {
    ship.vx = (ship.vx / capped) * 300;
    ship.vy = (ship.vy / capped) * 300;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  if (dist < STAR_RADIUS + 12) {
    const push = (STAR_RADIUS + 12 - dist) / Math.max(1, dist);
    ship.x -= dx * push;
    ship.y -= dy * push;
    ship.vx *= -0.35;
    ship.vy *= -0.35;
  }

  // Keep the ship inside the chart; bounce softly off the edges.
  if (ship.x < 16) { ship.x = 16; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > 868) { ship.x = 868; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 16) { ship.y = 16; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > 704) { ship.y = 704; ship.vy = -Math.abs(ship.vy) * 0.5; }

  ship.heat = Math.max(0, ship.heat - 7 * dt);
  ship.slingFlash = Math.max(0, ship.slingFlash - dt * 1.4);
  ship.trail.unshift({ x: ship.x, y: ship.y });
  if (ship.trail.length > 22) ship.trail.pop();
}

export function drawVessel(ctx, ship) {
  ctx.save();
  ctx.translate(ship.x, ship.y);

  // Engine trail, fading behind the ship.
  for (let i = 0; i < ship.trail.length; i++) {
    const t = ship.trail[i];
    ctx.globalAlpha = 0.28 * (1 - i / ship.trail.length);
    ctx.fillStyle = "#7ee7ff";
    ctx.beginPath();
    ctx.arc(t.x - ship.x, t.y - ship.y, 3.2 * (1 - i / 26), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (ship.slingFlash > 0) {
    ctx.globalAlpha = ship.slingFlash * 0.7;
    ctx.strokeStyle = "#ffc857";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 30 + (1 - ship.slingFlash) * 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  ctx.rotate(ship.heading);
  if (ship.thrusting) {
    ctx.fillStyle = "#ffb347";
    ctx.beginPath();
    ctx.moveTo(-14, 5);
    ctx.lineTo(-28, 0);
    ctx.lineTo(-14, -5);
    ctx.closePath();
    ctx.fill();
  }
  // Recognisable survey-ship silhouette: long nose, swept fins, cockpit.
  ctx.fillStyle = "#eef4ff";
  ctx.strokeStyle = "#2b3a5e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(-8, -9);
  ctx.lineTo(-16, -16);
  ctx.lineTo(-12, -4);
  ctx.lineTo(-14, 0);
  ctx.lineTo(-12, 4);
  ctx.lineTo(-16, 16);
  ctx.lineTo(-8, 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#35d0f0";
  ctx.beginPath();
  ctx.arc(8, 0, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
