// Boot: wires the canvas, input, mission loop and screenshot staging
// together. This is the only file that touches the page or the clock.
import { PANEL_X, VIEW_H, VIEW_W } from "./survey-config.js";
import { makeStarfield } from "./starfield.js";
import { steerVessel } from "./vessel.js";
import { fireScan, foundCount, newMission, updateMission } from "./chart.js";
import { bindInput, makeInput } from "./pilot-input.js";
import { hitButton, paintGame } from "./painter.js";
import { applyShot } from "./staging.js";

const canvas = document.getElementById("chart");
const ctx = canvas.getContext("2d");
const field = makeStarfield();
const input = makeInput();
let mission = newMission();
let paused = false;
let hover = { x: -1, y: -1 };
let frozenTime = null;

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
if (shot) {
  frozenTime = applyShot(mission, shot);
}

function phaseButtons() {
  const bx = PANEL_X + 24;
  const bw = VIEW_W - PANEL_X - 48;
  if (mission.phase === "title") return [{ id: "start", label: "START SURVEY", x: bx, y: 652, w: bw, h: 48 }];
  if (mission.phase === "play") return [{ id: "scan", label: "SCAN  (SPACE)", x: bx, y: 652, w: bw, h: 48 }];
  return [{ id: "again", label: "FLY AGAIN  (R)", x: bx, y: 652, w: bw, h: 48 }];
}

function startRun() {
  mission = newMission();
  mission.phase = "play";
  paused = false;
}

function onClick(x, y) {
  const buttons = phaseButtons();
  const pressed = hitButton(buttons, x, y);
  if (pressed === "start" || pressed === "again") { startRun(); return; }
  if (pressed === "scan") { fireScan(mission); return; }
  if (mission.phase !== "play") return;
  // Clicking a site sets the course marker; clicking open space clears it.
  let picked = null;
  for (const site of mission.sites) {
    if (Math.hypot(site.x - x, site.y - y) < site.radius + 16) picked = site.id;
  }
  mission.marker = picked;
}

bindInput(input, canvas, {
  onScan: () => {
    if (mission.phase === "title") startRun();
    else if (mission.phase === "won" || mission.phase === "lost") startRun();
    else fireScan(mission);
  },
  onConfirm: () => {
    if (mission.phase !== "play") startRun();
  },
  onRestart: () => startRun(),
  onPause: () => {
    if (mission.phase === "play") paused = !paused;
  },
  onClick,
  onHover: (x, y) => { hover = { x, y }; },
});

window.__shotReady = false;
window.__state = () => ({
  phase: mission.phase,
  fuel: Math.round(mission.fuel),
  samples: mission.samples,
  found: foundCount(mission),
  elapsed: Math.round(mission.elapsed),
  ship: { x: Math.round(mission.ship.x), y: Math.round(mission.ship.y), heading: mission.ship.heading, vx: mission.ship.vx, vy: mission.ship.vy },
  log: mission.log.map((e) => e.text),
});

let last = performance.now();
let painted = false;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const timeSeconds = frozenTime ?? now / 1000;
  if (!shot && !paused && mission.phase === "play") {
    steerVessel(mission.ship, input, dt);
    updateMission(mission, input, dt);
  }
  if (!shot && paused && mission.phase === "play") {
    // Frozen while paused: paint the same frame, no physics.
  }
  const buttons = phaseButtons();
  const hovered = hitButton(buttons, hover.x, hover.y);
  paintGame(ctx, mission, field, timeSeconds, buttons, hovered);
  if (paused && mission.phase === "play") {
    ctx.save();
    ctx.fillStyle = "rgba(4, 7, 20, 0.55)";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 44px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PAUSED — press P", VIEW_W / 2, VIEW_H / 2);
    ctx.restore();
  }
  if (!painted) {
    painted = true;
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
