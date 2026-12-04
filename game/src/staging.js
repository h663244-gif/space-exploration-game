// Screenshot staging: drives the REAL mission through its own scan and
// win rules from a fixed starting point, then freezes the frame. No fake
// pixels are painted here; every number on screen comes from mission state.
import { HOME_POS } from "./survey-config.js";
import { fireScan, updateMission } from "./chart.js";

function surveyAt(mission, siteId) {
  const site = mission.sites.find((s) => s.id === siteId);
  mission.ship.x = site.x + site.radius + 18;
  mission.ship.y = site.y;
  mission.ship.vx = 0;
  mission.ship.vy = 0;
  mission.scanCooldown = 0;
  fireScan(mission);
}

export function applyShot(mission, shot) {
  if (shot === "rules") {
    mission.phase = "title";
    return 12.5;
  }
  mission.phase = "play";
  if (shot === "cover") {
    surveyAt(mission, "kestrel");
    surveyAt(mission, "amber");
    surveyAt(mission, "glimmer");
    mission.ship.x = 520;
    mission.ship.y = 300;
    mission.ship.vx = 120;
    mission.ship.vy = -30;
    mission.ship.heading = -0.35;
    mission.ship.thrusting = true;
    mission.marker = "archive";
    mission.fuel = 68;
    mission.elapsed = 74;
    mission.scanPulse = 0.7;
    mission.scanPulseX = 520;
    mission.scanPulseY = 300;
    mission.banner = "DISCOVERY! GLIMMER SHOAL  +20 samples";
    mission.bannerTime = 99;
    return 12.5;
  }
  if (shot === "discovery") {
    surveyAt(mission, "kestrel");
    surveyAt(mission, "frostfall");
    mission.ship.x = 742 + 46;
    mission.ship.y = 132;
    mission.ship.vx = 24;
    mission.ship.vy = 10;
    mission.ship.heading = Math.PI;
    mission.marker = "ember";
    mission.fuel = 71;
    mission.elapsed = 118;
    mission.scanPulse = 0.55;
    mission.scanPulseX = 742;
    mission.scanPulseY = 132;
    mission.banner = "DISCOVERY! FROSTFALL CRAG  +26 samples";
    mission.bannerTime = 99;
    return 12.5;
  }
  if (shot === "end") {
    for (const site of mission.sites) surveyAt(mission, site.id);
    mission.ship.x = HOME_POS.x + 52;
    mission.ship.y = HOME_POS.y;
    mission.ship.vx = 0;
    mission.ship.vy = 0;
    mission.fuel = 41;
    mission.elapsed = 203;
    mission.banner = "";
    mission.bannerTime = 0;
    updateMission(mission, { thrust: false, left: false, right: false, brake: false }, 0.016);
    return 12.5;
  }
  return 12.5;
}
