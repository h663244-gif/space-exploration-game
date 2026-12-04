// Mission state: fuel, samples, clock, discoveries, scan and win/fail rules.
// Chart logic lives here; rendering and input never mutate these rules directly.
import {
  DOCK_RANGE,
  FLAVOUR,
  HOME_POS,
  MISSION_SECONDS,
  SCAN_FUEL,
  SCAN_RANGE,
  SITE_DEFS,
  START_FUEL,
} from "./survey-config.js";
import { makeVessel } from "./vessel.js";

export function newMission() {
  return {
    phase: "title",
    ship: makeVessel(HOME_POS.x + 52, HOME_POS.y),
    fuel: START_FUEL,
    samples: 0,
    elapsed: 0,
    scanCooldown: 0,
    scanPulse: 0,
    scanPulseX: 0,
    scanPulseY: 0,
    banner: "",
    bannerTime: 0,
    log: [
      { text: "Survey launched from Haven Dock.", fresh: false },
      { text: "Chart 6 sites, then come home.", fresh: false },
    ],
    sites: SITE_DEFS.map((s) => ({ ...s, found: false })),
    marker: null,
    docked: false,
    result: "",
    resultDetail: "",
    endTime: 0,
  };
}

export function foundCount(mission) {
  return mission.sites.filter((s) => s.found).length;
}

export function creditsOf(mission) {
  return mission.samples * 40;
}

function addLog(mission, text, fresh) {
  mission.log.unshift({ text, fresh: Boolean(fresh) });
  if (mission.log.length > 9) mission.log.pop();
  for (const entry of mission.log.slice(1)) entry.fresh = false;
}

export function fireScan(mission) {
  if (mission.phase !== "play" || mission.scanCooldown > 0) return;
  if (mission.fuel < SCAN_FUEL) {
    mission.banner = "Not enough fuel to scan.";
    mission.bannerTime = 1.6;
    return;
  }
  mission.fuel -= SCAN_FUEL;
  mission.scanCooldown = 0.8;
  mission.scanPulse = 1;
  mission.scanPulseX = mission.ship.x;
  mission.scanPulseY = mission.ship.y;

  let best = null;
  let bestDist = SCAN_RANGE;
  for (const site of mission.sites) {
    const d = Math.hypot(site.x - mission.ship.x, site.y - mission.ship.y);
    if (d < bestDist) { best = site; bestDist = d; }
  }
  if (best && !best.found) {
    best.found = true;
    mission.samples += best.samples;
    mission.banner = `DISCOVERY! ${best.name}  +${best.samples} samples`;
    mission.bannerTime = 2.4;
    addLog(mission, `${best.name}: +${best.samples} samples. ${best.note}`, true);
    if (foundCount(mission) === mission.sites.length) {
      addLog(mission, "All sites charted. Return to Haven Dock!", true);
    }
  } else if (best && best.found) {
    mission.banner = `${best.name} already charted.`;
    mission.bannerTime = 1.6;
    addLog(mission, `${best.name} already charted.`, false);
  } else {
    mission.banner = FLAVOUR.emptyScan;
    mission.bannerTime = 1.6;
    addLog(mission, "Scan: empty space. Push on to a site.", false);
  }
}

export function updateMission(mission, input, dt) {
  if (mission.phase !== "play") return;
  mission.elapsed += dt;
  mission.scanCooldown = Math.max(0, mission.scanCooldown - dt);
  mission.scanPulse = Math.max(0, mission.scanPulse - dt * 1.5);
  mission.bannerTime = Math.max(0, mission.bannerTime - dt);

  const wasThrust = input.thrust;
  // Vessel steering is applied by the caller; fuel follows what happened.
  if (wasThrust) mission.fuel = Math.max(0, mission.fuel - 5.5 * dt);
  mission.fuel = Math.max(0, mission.fuel - 0.15 * dt);
  if (mission.ship.justSlung) {
    mission.ship.justSlung = false;
    mission.banner = FLAVOUR.slingshot;
    mission.bannerTime = 2.2;
    addLog(mission, "Slingshot off Solace Star! Speed up, heat up.", true);
  }

  const homeDist = Math.hypot(
    mission.ship.x - HOME_POS.x,
    mission.ship.y - HOME_POS.y,
  );
  mission.docked = homeDist < DOCK_RANGE;
  if (mission.docked && mission.fuel < START_FUEL) {
    mission.fuel = Math.min(START_FUEL, mission.fuel + 26 * dt);
    if (mission.fuel > 20 && mission.bannerTime <= 0) {
      mission.banner = FLAVOUR.docked;
      mission.bannerTime = 1.2;
    }
  }

  const speed = Math.hypot(mission.ship.vx, mission.ship.vy);
  if (foundCount(mission) === mission.sites.length && mission.docked) {
    mission.phase = "won";
    mission.result = "MISSION COMPLETE";
    mission.resultDetail = `All 6 sites charted in ${Math.round(mission.elapsed)}s — ${mission.samples} samples, ${creditsOf(mission)} credits.`;
    mission.endTime = mission.elapsed;
    addLog(mission, "Home safe. The chart is complete.", true);
    return;
  }
  if (mission.fuel <= 0 && speed < 14) {
    mission.phase = "lost";
    mission.result = "STRANDED";
    mission.resultDetail = FLAVOUR.stranded;
    mission.endTime = mission.elapsed;
    return;
  }
  if (mission.elapsed >= MISSION_SECONDS) {
    mission.phase = "lost";
    mission.result = "TIME UP";
    mission.resultDetail = FLAVOUR.timeout;
    mission.endTime = mission.elapsed;
  }
}

export function timeLeft(mission) {
  return Math.max(0, Math.ceil(MISSION_SECONDS - mission.elapsed));
}
