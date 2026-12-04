// Survey chart constants: canvas size, play field, and every named place.
// Nothing here is read from the network; the chart is fixed so runs are fair.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PANEL_X = 884;
export const PLAY_W = 884;
export const PLAY_H = 720;

export const START_FUEL = 100;
export const MISSION_SECONDS = 300;
export const SCAN_FUEL = 4;
export const SCAN_RANGE = 96;
export const DOCK_RANGE = 78;
export const SLINGSHOT_RING = 148;
export const STAR_POS = { x: 618, y: 318 };
export const STAR_RADIUS = 44;

export const HOME_POS = { x: 92, y: 360 };

// Each survey site: name, colour, position, size, samples and a log line.
// Distant sites pay more; the farthest one is the richest prize on the chart.
export const SITE_DEFS = [
  {
    id: "kestrel",
    name: "KESTREL REEF",
    kind: "reef",
    x: 268,
    y: 168,
    radius: 30,
    colour: "#e8a34c",
    samples: 12,
    note: "Bright mineral reefs. Easy first survey.",
  },
  {
    id: "amber",
    name: "AMBER HOLLOW",
    kind: "hollow",
    x: 214,
    y: 548,
    radius: 26,
    colour: "#d97b4f",
    samples: 16,
    note: "Hollow craters hum with old wind.",
  },
  {
    id: "glimmer",
    name: "GLIMMER SHOAL",
    kind: "shoal",
    x: 452,
    y: 486,
    radius: 24,
    colour: "#6fd3e7",
    samples: 20,
    note: "Ice shoals glitter. Samples run cold.",
  },
  {
    id: "frostfall",
    name: "FROSTFALL CRAG",
    kind: "crag",
    x: 742,
    y: 132,
    radius: 28,
    colour: "#a9c6e8",
    samples: 26,
    note: "A frozen crag above the star glare.",
  },
  {
    id: "ember",
    name: "EMBER VEIL",
    kind: "veil",
    x: 786,
    y: 452,
    radius: 26,
    colour: "#e85d3f",
    samples: 30,
    note: "Hot veil near the star. Scan fast, leave fast.",
  },
  {
    id: "archive",
    name: "SILENT ARCHIVE",
    kind: "archive",
    x: 796,
    y: 598,
    radius: 22,
    colour: "#c9a6ff",
    samples: 50,
    note: "Ancient markers. The richest find on the chart.",
  },
];

export const FLAVOUR = {
  slingshot: "SLINGSHOT! Solace Star threw you forward.",
  emptyScan: "Scan answered: empty space. Nothing here.",
  docked: "Docked at Haven Dock. Tanks refilling.",
  stranded: "Out of fuel. The survey ship drifts silent.",
  timeout: "Mission clock ran out. The chart stays half-drawn.",
};
