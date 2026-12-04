// All drawing: the chart, the star, the sites, the ship, the HUD panel,
// the discovery log, and the title / end overlays. Text stays large and
// high-contrast so a screenshot stays readable when it is shrunk.
import {
  HOME_POS,
  PANEL_X,
  PLAY_H,
  PLAY_W,
  SLINGSHOT_RING,
  STAR_POS,
  STAR_RADIUS,
  VIEW_H,
  VIEW_W,
} from "./survey-config.js";
import { drawStarfield } from "./starfield.js";
import { drawVessel } from "./vessel.js";
import { creditsOf, foundCount, timeLeft } from "./chart.js";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSite(ctx, site, ship, timeSeconds) {
  const pulse = 1 + Math.sin(timeSeconds * 2 + site.x) * 0.04;
  ctx.save();
  ctx.translate(site.x, site.y);
  if (!site.found) {
    ctx.globalAlpha = 0.35 + Math.sin(timeSeconds * 2.4 + site.y) * 0.12;
    ctx.strokeStyle = "#ffd977";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, site.radius + 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }
  const grad = ctx.createRadialGradient(-8, -8, 2, 0, 0, site.radius * pulse);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(0.25, site.colour);
  grad.addColorStop(1, "#1a1430");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, site.radius * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Craters and a ring, so each place reads as a place, not a dot.
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  ctx.arc(-site.radius * 0.35, site.radius * 0.2, site.radius * 0.22, 0, Math.PI * 2);
  ctx.arc(site.radius * 0.3, -site.radius * 0.3, site.radius * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = site.colour;
  ctx.globalAlpha = 0.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, site.radius * 1.7, site.radius * 0.55, -0.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.restore();

  const d = Math.hypot(site.x - ship.x, site.y - ship.y);
  ctx.save();
  ctx.font = "bold 17px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  const labelY = site.y - site.radius - 14;
  ctx.fillText(site.name, site.x + 1, labelY + 1);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(site.name, site.x, labelY);
  ctx.font = "15px system-ui, sans-serif";
  ctx.fillStyle = site.found ? "#7ee7a8" : "#ffd977";
  ctx.fillText(
    site.found ? `CHARTED  +${site.samples}` : `${Math.round(d)} km  •  ${site.samples} samples`,
    site.x,
    site.y + site.radius + 24,
  );
  ctx.restore();
}

function drawHome(ctx, timeSeconds) {
  ctx.save();
  ctx.translate(HOME_POS.x, HOME_POS.y);
  ctx.strokeStyle = "#7ee7ff";
  ctx.lineWidth = 3;
  ctx.strokeRect(-26, -20, 52, 40);
  ctx.strokeRect(-16, -30, 32, 12);
  ctx.fillStyle = "#0d2a44";
  ctx.fillRect(-26, -20, 52, 40);
  ctx.fillStyle = "#7ee7ff";
  ctx.font = "bold 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("HAVEN DOCK", 0, -38);
  ctx.fillStyle = "#ffd977";
  ctx.font = "14px system-ui, sans-serif";
  ctx.fillText("FUEL HERE", 0, 52);
  ctx.restore();
}

function drawStar(ctx, timeSeconds) {
  ctx.save();
  ctx.translate(STAR_POS.x, STAR_POS.y);
  ctx.strokeStyle = "rgba(255, 200, 87, 0.5)";
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.arc(0, 0, SLINGSHOT_RING, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = "bold 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffc857";
  ctx.fillText("SLINGSHOT RING", 0, -SLINGSHOT_RING - 8);
  const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, STAR_RADIUS + 14);
  grad.addColorStop(0, "#fff3c4");
  grad.addColorStop(0.55, "#ffb347");
  grad.addColorStop(1, "#e85d3f");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, STAR_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff8e0";
  ctx.font = "bold 16px system-ui, sans-serif";
  ctx.fillText("SOLACE STAR", 0, 5);
  ctx.restore();
}

function bar(ctx, x, y, w, h, frac, fill, label, valueText) {
  ctx.save();
  ctx.fillStyle = "#101a33";
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.fillStyle = fill;
  const inner = Math.max(0, Math.min(1, frac)) * (w - 8);
  if (inner > 0) {
    roundRect(ctx, x + 4, y + 4, inner, h - 8, 4);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, w, h, 6);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 19px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(label, x, y - 8);
  ctx.textAlign = "right";
  ctx.fillText(valueText, x + w, y - 8);
  ctx.restore();
}

function wrapLines(ctx, text, maxWidth, maxLines) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
      if (lines.length >= maxLines) return lines;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
}

export function drawButton(ctx, button, hover) {
  ctx.save();
  ctx.fillStyle = hover ? "#ffd977" : "#1c2c55";
  roundRect(ctx, button.x, button.y, button.w, button.h, 8);
  ctx.fill();
  ctx.strokeStyle = hover ? "#ffffff" : "#7ee7ff";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = hover ? "#101a33" : "#ffffff";
  ctx.font = "bold 20px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(button.label, button.x + button.w / 2, button.y + 29);
  ctx.restore();
}

export function paintGame(ctx, mission, field, timeSeconds, buttons, hoverButton) {
  drawStarfield(ctx, field, timeSeconds);

  // Course marker: a dashed line from the ship to the chosen site.
  if (mission.marker) {
    const target = mission.sites.find((s) => s.id === mission.marker);
    if (target) {
      ctx.save();
      ctx.strokeStyle = "#7ee7ff";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(mission.ship.x, mission.ship.y);
      ctx.lineTo(target.x, target.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "#ffd977";
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.radius + 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawStar(ctx, timeSeconds);
  drawHome(ctx, timeSeconds);
  for (const site of mission.sites) drawSite(ctx, site, mission.ship, timeSeconds);

  // Scan pulse: an expanding ring that answers the scan.
  if (mission.scanPulse > 0) {
    const r = (1 - mission.scanPulse) * 150 + 18;
    ctx.save();
    ctx.globalAlpha = mission.scanPulse;
    ctx.strokeStyle = "#7ee7ff";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(mission.scanPulseX, mission.scanPulseY, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawVessel(ctx, mission.ship);

  // Banner: the discovery / slingshot moment, large in the play field.
  if (mission.bannerTime > 0 && mission.banner) {
    ctx.save();
    ctx.font = "bold 26px system-ui, sans-serif";
    ctx.textAlign = "center";
    const bw = ctx.measureText(mission.banner).width + 44;
    ctx.fillStyle = "rgba(6, 12, 30, 0.88)";
    roundRect(ctx, PLAY_W / 2 - bw / 2, 26, bw, 46, 10);
    ctx.fill();
    ctx.strokeStyle = "#ffd977";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#ffe9a8";
    ctx.fillText(mission.banner, PLAY_W / 2, 57);
    ctx.restore();
  }

  // ---- Right panel: HUD, twist, log, controls ----
  ctx.save();
  ctx.fillStyle = "#0b1226";
  ctx.fillRect(PANEL_X, 0, VIEW_W - PANEL_X, VIEW_H);
  ctx.fillStyle = "#22355e";
  ctx.fillRect(PANEL_X, 0, 3, VIEW_H);
  const px = PANEL_X + 24;
  const pw = VIEW_W - PANEL_X - 48;
  ctx.textAlign = "left";
  ctx.fillStyle = "#7ee7ff";
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.fillText("STAR SURVEY", px, 40);
  ctx.fillStyle = "#ffffff";
  ctx.font = "16px system-ui, sans-serif";
  ctx.fillText("Survey ship  •  Solace system", px, 64);

  bar(ctx, px, 96, pw, 22, mission.fuel / 100, mission.fuel < 25 ? "#e85d3f" : "#35d0f0", "FUEL", `${Math.round(mission.fuel)}`);
  bar(ctx, px, 152, pw, 22, mission.ship.heat / 100, "#ff9a3d", "HEAT", `${Math.round(mission.ship.heat)}°`);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.fillText(`SAMPLES  ${mission.samples}`, px, 216);
  ctx.fillStyle = "#ffd977";
  ctx.font = "bold 20px system-ui, sans-serif";
  ctx.fillText(`CREDITS  ${creditsOf(mission)}`, px, 244);
  ctx.fillStyle = "#ffffff";
  ctx.font = "19px system-ui, sans-serif";
  ctx.fillText(`FOUND  ${foundCount(mission)} / 6 sites`, px, 274);
  ctx.fillText(`TIME LEFT  ${timeLeft(mission)}s`, px, 300);
  if (mission.docked) {
    ctx.fillStyle = "#7ee7a8";
    ctx.font = "bold 17px system-ui, sans-serif";
    ctx.fillText("● DOCKED — refuelling", px, 326);
  }

  ctx.fillStyle = "#7ee7ff";
  ctx.font = "bold 18px system-ui, sans-serif";
  ctx.fillText("TWIST: SLINGSHOT", px, 356);
  ctx.fillStyle = "#cdd8ee";
  ctx.font = "15px system-ui, sans-serif";
  ctx.fillText("Dive inside the ring round", px, 378);
  ctx.fillText("Solace Star for a speed burst.", px, 398);
  ctx.fillText("Heat climbs — cool off clear.", px, 418);

  ctx.fillStyle = "#7ee7ff";
  ctx.font = "bold 19px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("DISCOVERY LOG", px, 452);
  ctx.fillStyle = "#22355e";
  ctx.fillRect(px, 460, pw, 2);
  let ly = 486;
  ctx.font = "16px system-ui, sans-serif";
  for (const entry of mission.log.slice(0, 4)) {
    ctx.fillStyle = entry.fresh ? "#ffe9a8" : "#cdd8ee";
    ctx.textAlign = "left";
    const lines = wrapLines(ctx, entry.text, pw, 2);
    for (const line of lines) {
      ctx.fillText(line, px, ly);
      ly += 21;
    }
    ly += 5;
    if (ly > 636) break;
  }

  for (const b of buttons) drawButton(ctx, b, hoverButton === b.id);
  ctx.restore();

  if (mission.phase === "title") paintTitle(ctx, timeSeconds);
  if (mission.phase === "won" || mission.phase === "lost") paintEnd(ctx, mission);
}

function paintTitle(ctx, timeSeconds) {
  ctx.save();
  ctx.fillStyle = "rgba(4, 7, 20, 0.94)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = "center";
  ctx.fillStyle = "#7ee7ff";
  ctx.font = "bold 62px system-ui, sans-serif";
  ctx.fillText("STAR SURVEY", VIEW_W / 2, 128);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 26px system-ui, sans-serif";
  ctx.fillText("Chart six worlds. Bring the samples home.", VIEW_W / 2, 176);
  ctx.font = "21px system-ui, sans-serif";
  const rules = [
    "GOAL: scan all 6 sites, then dock at Haven Dock before the clock runs out.",
    "FLY:  W / ↑ thrust  •  A D / ← → turn  •  S / ↓ brake  •  SPACE scan (4 fuel)",
    "MOUSE: click a planet to set a course marker. Click SCAN or START.",
    "TWIST: dive through the SLINGSHOT RING round Solace Star for a speed burst —",
    "heat climbs, so cool off in open space. Fuel refills only at Haven Dock.",
    "Far sites pay more. The Silent Archive pays 50 samples.",
  ];
  let y = 236;
  for (const line of rules) {
    ctx.fillText(line, VIEW_W / 2, y);
    y += 38;
  }
  ctx.fillStyle = "#ffd977";
  ctx.font = "bold 26px system-ui, sans-serif";
  ctx.fillText("Press ENTER or click START SURVEY", VIEW_W / 2, 500);
  ctx.restore();
}

function paintEnd(ctx, mission) {
  ctx.save();
  ctx.fillStyle = "rgba(4, 7, 20, 0.94)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = "center";
  ctx.fillStyle = mission.phase === "won" ? "#7ee7a8" : "#ff8a6b";
  ctx.font = "bold 58px system-ui, sans-serif";
  ctx.fillText(mission.result, VIEW_W / 2, 220);
  ctx.fillStyle = "#ffffff";
  ctx.font = "24px system-ui, sans-serif";
  ctx.fillText(mission.resultDetail, VIEW_W / 2, 276);
  ctx.font = "22px system-ui, sans-serif";
  ctx.fillText(
    `Samples ${mission.samples}  •  Credits ${creditsOf(mission)}  •  Found ${foundCount(mission)}/6  •  Time ${Math.round(mission.endTime)}s`,
    VIEW_W / 2,
    322,
  );
  ctx.fillStyle = "#ffd977";
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.fillText("Press R or click FLY AGAIN to restart", VIEW_W / 2, 380);
  ctx.restore();
}

export function hitButton(buttons, x, y) {
  for (const b of buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  }
  return null;
}
