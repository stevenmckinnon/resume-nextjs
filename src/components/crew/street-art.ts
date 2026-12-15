import type { Scene } from "@/lib/glasgow";
import {
  paintCrab,
  paintSnail,
  paintSteve,
  type CrabMood,
  type SnailMood,
} from "./paint";

// The street across the top of the page, drawn one canvas pixel to a cell: a
// sky, a pavement and a road, a lamp, the site office, the bins, and the three
// of them. Nothing here touches the document; street.tsx owns that.

export const STREET_ROWS = 62;
/** The row the pavement starts on. Everything stands on it. */
const GROUND = 50;
const INK = "#24252b";

export type Who = "steve" | "snail" | "crab";
/** Left, top, width and height, in cells. */
export type Box = [number, number, number, number];

export type StreetLayout = {
  /** Cells are this many CSS pixels square. */
  cell: number;
  columns: number;
  /** Room for the whole cast side by side. A phone gets the short version. */
  wide: boolean;
  cabin: number;
  steve: number;
  crabHome: number;
  /** How far left of home the crab walks to stand beside the bins. */
  crabReach: number;
  bins: number;
  binCount: number;
  lamp: number;
  /** Where the sun or the moon hangs. */
  sky: number;
  snailMin: number;
  snailMax: number;
};

export type StreetCast = {
  snail: {
    x: number;
    direction: 1 | -1;
    mood: SnailMood;
    until: number;
    began: number;
  };
  crab: {
    x: number;
    mood: CrabMood;
    walking: boolean;
    waveUntil: number;
    /** Set while the hero's edit has him binning: he stands by the bins and does this. */
    cue: CrabMood | null;
    /** Walking home after a cue, before his round picks up again. */
    homing: boolean;
    /** The tick his round counts from. */
    since: number;
  };
  steve: { waveUntil: number };
  /** The lid of the bin the edit fills is up. */
  lid: boolean;
};

export const newCast = (): StreetCast => ({
  snail: { x: 6, direction: 1, mood: "walking", until: 0, began: 0 },
  crab: {
    x: 0,
    mood: "idle",
    walking: false,
    waveUntil: 0,
    cue: null,
    homing: false,
    since: 0,
  },
  steve: { waveUntil: 22 },
  lid: false,
});

// Widths, in cells, of the things that stand on the pavement.
const CABIN = 60;
/** From Steve's left edge to the first clear column past his camera. */
const STEVE_CLEAR = 25;
const BIN_PITCH = 14;
const CRAB = 24;
/** The fewest columns the whole cast fits in, with two bins. */
const WIDE = 204;

/**
 * Places everything for a street this many CSS pixels wide. From the left: the
 * snail's patch, the office, Steve, the bins, the crab's patch, the lamp. Each
 * is given its share of a wide street and its minimum on a tight one, so that
 * nobody ever stands in front of anybody else.
 */
export function layoutStreet(width: number, cast: StreetCast): StreetLayout {
  const cell = width >= 1300 ? 6 : width >= 1100 ? 5 : width >= 700 ? 4 : 3;
  const columns = Math.max(1, Math.ceil(width / cell));
  const wide = columns >= WIDE;
  let layout: StreetLayout;
  if (wide) {
    const binCount = columns >= WIDE + BIN_PITCH ? 3 : 2;
    // From the first bin to where the crab stands beside the last one, with
    // room for the clipboard he holds out to his left.
    const binRun = binCount * BIN_PITCH - 1;
    const lamp = columns - 10;
    // Clear of the lamp post, counting the note he whistles to his right.
    const furthestHome = lamp - CRAB - 5;
    // Room to the right of the office for Steve, a gap, the bins and a walk.
    const cabin = Math.min(
      Math.round(columns * 0.36),
      furthestHome - 10 - binRun - STEVE_CLEAR - CABIN - 2,
    );
    const steve = cabin + CABIN + 2;
    const bins = Math.max(
      steve + STEVE_CLEAR,
      Math.min(Math.round(columns * 0.68), furthestHome - 10 - binRun),
    );
    const crabHome = Math.min(bins + binRun + 22, furthestHome);
    layout = {
      cell,
      columns,
      wide,
      cabin,
      steve,
      crabHome,
      crabReach: crabHome - (bins + binRun),
      bins,
      binCount,
      lamp,
      sky: Math.max(6, Math.round(cabin / 2) - 4),
      snailMin: 6,
      snailMax: cabin - 28,
    };
    if (cast.snail.x > layout.snailMax) cast.snail.x = layout.snailMax;
  } else {
    // The crab keeps to the right-hand edge, clear of it by the note he
    // whistles. Steve stands as near the office door as that leaves room for,
    // and on the narrowest phones the office gives up its margin too.
    const crabHome = columns - CRAB - 4;
    const cabin = Math.max(0, Math.min(3, crabHome - STEVE_CLEAR - CABIN + 6));
    const steve = Math.min(cabin + CABIN - 2, crabHome - STEVE_CLEAR + 1);
    layout = {
      cell,
      columns,
      wide,
      cabin,
      steve,
      crabHome,
      crabReach: 0,
      // One bin, where there is room for it between Steve and the crab.
      bins: crabHome - steve >= STEVE_CLEAR + 13 ? steve + STEVE_CLEAR : -1,
      binCount: 1,
      lamp: -1,
      sky: Math.round(columns * 0.86),
      snailMin: cabin + 4,
      snailMax: cabin + 4,
    };
    // With no room to walk, the snail sits on the office roof.
    cast.snail.x = cabin + 4;
    cast.snail.direction = 1;
    cast.snail.mood = "idle";
  }
  // He is at home until his round moves him, which under reduced motion is
  // never: the first frame has to be a right one.
  cast.crab.x = layout.crabHome;
  return layout;
}

/** The snail walks to the office, has a look, is pleased, and walks back. */
export function stepSnail(
  { snail }: StreetCast,
  layout: StreetLayout,
  tick: number,
) {
  if (!layout.wide) return;
  if (snail.mood === "walking") {
    if (tick % 3 === 0) snail.x += snail.direction;
    if (snail.direction > 0 && snail.x >= layout.snailMax) {
      Object.assign(snail, { mood: "looking", until: tick + 26, began: tick });
    } else if (snail.direction < 0 && snail.x <= layout.snailMin) {
      Object.assign(snail, { mood: "idle", until: tick + 22, began: tick });
    }
  } else if (tick >= snail.until) {
    if (snail.mood === "looking") {
      Object.assign(snail, { mood: "pleased", until: tick + 14, began: tick });
    } else {
      snail.direction = snail.x >= layout.snailMax ? -1 : 1;
      Object.assign(snail, { mood: "walking", began: tick });
    }
  }
}

/** Cells the crab covers in a tick when he has somewhere to be. */
const STRIDE = 2;

/** One stride from `x` towards `to`. */
const toward = (x: number, to: number) =>
  x + Math.max(-STRIDE, Math.min(STRIDE, to - x));

/**
 * The crab's round: stand, scuttle to the bins, check the clipboard, scuttle
 * back, whistle. With a cue he drops it, goes to stand by the bins and does
 * what he is told, then walks home and starts the round again from the top.
 */
export function stepCrab(
  { crab }: StreetCast,
  layout: StreetLayout,
  tick: number,
) {
  crab.walking = false;
  if (tick < crab.waveUntil) {
    crab.mood = "waving";
    return;
  }
  const station = layout.crabHome - layout.crabReach;
  if (crab.cue) {
    crab.homing = true;
    if (crab.x === station) {
      crab.mood = crab.cue;
      return;
    }
    crab.x = toward(crab.x, station);
    crab.mood = "scanning";
    crab.walking = true;
    return;
  }
  if (crab.homing) {
    if (crab.x !== layout.crabHome) {
      crab.x = toward(crab.x, layout.crabHome);
      crab.mood = "scanning";
      crab.walking = true;
      return;
    }
    crab.homing = false;
    crab.since = tick;
  }
  if (!layout.wide) {
    crab.x = layout.crabHome;
    crab.mood = tick % 96 < 64 ? "idle" : "whistling";
    return;
  }
  const beat = (tick - crab.since) % 112;
  const reach = layout.crabReach;
  if (beat < 44) {
    crab.x = layout.crabHome;
    crab.mood = "idle";
  } else if (beat < 60) {
    crab.x = layout.crabHome - Math.round((reach * (beat - 44)) / 16);
    crab.mood = "scanning";
    crab.walking = true;
  } else if (beat < 80) {
    crab.x = layout.crabHome - reach;
    crab.mood = "clipboard";
  } else if (beat < 96) {
    crab.x = layout.crabHome - reach + Math.round((reach * (beat - 80)) / 16);
    crab.mood = "scanning";
    crab.walking = true;
  } else {
    crab.x = layout.crabHome;
    crab.mood = "whistling";
  }
}

/**
 * The mouth of the bin the hero's edit throws into, in cells: the last bin,
 * the one nearest where the crab stands. Null on a street too narrow for one.
 */
export function binMouth(layout: StreetLayout): Box | null {
  if (layout.bins <= 0) return null;
  return [layout.bins + (layout.binCount - 1) * BIN_PITCH, GROUND - 13, 9, 3];
}

// The office sign's lettering: three cells wide, five tall.
const GLYPHS: Record<string, string[]> = {
  S: ["###", "#..", "###", "..#", "###"],
  I: ["###", ".#.", ".#.", ".#.", "###"],
  T: ["###", ".#.", ".#.", ".#.", ".#."],
  E: ["###", "#..", "##.", "#..", "###"],
  O: ["###", "#.#", "#.#", "#.#", "###"],
  F: ["###", "#..", "##.", "#..", "#.."],
  C: ["###", "#..", "#..", "#..", "###"],
  N: ["##.", "#.#", "#.#", "#.#", "#.#"],
  A: ["###", "#.#", "###", "#.#", "#.#"],
  R: ["##.", "#.#", "##.", "#.#", "#.#"],
};

type DrawOptions = {
  layout: StreetLayout;
  cast: StreetCast;
  scene: Scene;
  tick: number;
  /** Reduced motion: every sprite on its still frame. */
  still: boolean;
};

/** Draws one frame and returns where each of the three is standing. */
export function drawStreet(
  pen: CanvasRenderingContext2D,
  { layout, cast, scene, tick, still }: DrawOptions,
): Record<Who, Box> {
  const { columns } = layout;
  const at = still ? 12 : tick;
  const night = scene.sky === "night";
  const onAir = scene.job === "camera";
  const fill = (
    x: number,
    y: number,
    width: number,
    height: number,
    colour: string,
  ) => {
    pen.fillStyle = colour;
    pen.fillRect(x, y, width, height);
  };
  const write = (words: string, x: number, y: number, colour: string) => {
    pen.fillStyle = colour;
    for (const letter of words) {
      GLYPHS[letter]?.forEach((row, r) => {
        for (let c = 0; c < 3; c++)
          if (row[c] === "#") pen.fillRect(x + c, y + r, 1, 1);
      });
      x += 4;
    }
  };

  pen.clearRect(0, 0, columns, STREET_ROWS);

  // Sky
  if (night) {
    fill(0, 0, columns, GROUND, "#111942");
    for (let star = 0; star < 46; star++) {
      if ((star + Math.floor(at / 6)) % 7 === 0) continue;
      fill(
        (star * 53 + 17) % columns,
        (star * 29 + 5) % (GROUND - 12),
        1,
        1,
        star % 5 === 0 ? "#fff8e7" : "#8f9bd6",
      );
    }
    const moon = layout.sky;
    fill(moon, 5, 7, 7, "#fff8e7");
    for (const [x, y] of [
      [0, 5],
      [6, 5],
      [0, 11],
      [6, 11],
    ])
      fill(moon + x, y, 1, 1, "#111942");
    fill(moon + 4, 7, 2, 2, "#e4d6b6");
  } else {
    const sun = layout.sky;
    fill(sun + 1, 4, 6, 8, "#ffd14d");
    fill(sun, 5, 8, 6, "#ffd14d");
    const drift = Math.floor(at / 20);
    const clouds = [
      [0.12, 8, 18],
      [0.55, 14, 13],
      [0.74, 6, 10],
    ];
    clouds.forEach(([where, y, width], index) => {
      const x =
        ((Math.round(columns * where) + drift * (index % 2 ? 1 : 2)) %
          (columns + 24)) -
        12;
      fill(x + 2, y, width - 4, 1, "#ffffff");
      fill(x, y + 1, width, 3, "#ffffff");
      fill(x + 1, y + 4, width - 2, 1, "#ecdfc2");
    });
  }

  // Pavement, kerb, road
  fill(0, GROUND, columns, 4, night ? "#3b4a8f" : "#e4d6b6");
  fill(0, GROUND + 4, columns, 1, INK);
  fill(
    0,
    GROUND + 5,
    columns,
    STREET_ROWS - GROUND - 5,
    night ? "#0b1030" : "#4b4d56",
  );
  for (let x = 3; x < columns; x += 16)
    fill(x, GROUND + 8, 8, 1, night ? "#3b4a8f" : "#fff8e7");

  // Street lamp
  if (layout.lamp > 0) {
    const x = layout.lamp;
    fill(x, GROUND - 32, 1, 32, INK);
    fill(x - 5, GROUND - 32, 6, 1, INK);
    fill(x - 6, GROUND - 31, 3, 2, night ? "#ffd14d" : "#c9ced8");
    if (night) {
      for (let row = 0; row < 29; row++) {
        fill(
          x - 6 - Math.floor(row / 2),
          GROUND - 29 + row,
          3 + row,
          1,
          "rgba(255,209,77,0.10)",
        );
      }
    }
  }

  // The site office. Its sign says what Steve is doing.
  const cabin = layout.cabin;
  const roof = GROUND - 30;
  const lit = Math.floor(at / 4) % 2 === 0;
  fill(cabin - 1, roof, 60, 2, INK);
  fill(cabin, roof + 2, 58, 28, "#2f7d5b");
  fill(cabin, roof + 26, 58, 4, "#256349");
  fill(
    cabin + 5,
    roof + 4,
    48,
    9,
    onAir ? (lit ? "#ff4d38" : "#db332e") : "#fffdf7",
  );
  const sign = onAir ? "ON AIR" : "SITE OFFICE";
  write(
    sign,
    cabin + 5 + Math.floor((48 - (sign.length * 4 - 1)) / 2),
    roof + 6,
    onAir ? "#fff8e7" : INK,
  );
  fill(cabin + 6, roof + 15, 18, 9, INK);
  fill(
    cabin + 7,
    roof + 16,
    16,
    7,
    scene.asleep ? "#1b2452" : night ? "#ffe08a" : "#bfe3ff",
  );
  fill(cabin + 14, roof + 16, 1, 7, INK);
  fill(cabin + 38, roof + 14, 12, 16, INK);
  fill(cabin + 39, roof + 15, 10, 15, "#1e5540");
  fill(cabin + 47, roof + 22, 1, 1, "#ffd14d");
  fill(cabin + 52, roof - 7, 1, 7, INK);
  fill(cabin + 51, roof - 9, 3, 2, lit ? "#73d999" : "#2f7d5b");
  if (scene.asleep) {
    const zeds = Math.floor(at / 5) % 4;
    const zed = (x: number, y: number) => {
      fill(x, y, 3, 1, "#dbebff");
      fill(x + 1, y + 1, 1, 1, "#dbebff");
      fill(x, y + 2, 3, 1, "#dbebff");
    };
    if (zeds >= 1) zed(cabin + 26, roof + 14);
    if (zeds >= 2) zed(cabin + 30, roof + 8);
    if (zeds >= 3) zed(cabin + 34, roof - 4);
  }

  // Bins: general, recycling, garden
  if (layout.bins > 0) {
    const tones = [
      ["#2f7d5b", "#256349", "#4c9a78"],
      ["#d99a2b", "#b07a1c", "#efba5a"],
      ["#b4432a", "#8f3320", "#d2684f"],
    ];
    for (let index = 0; index < layout.binCount; index++) {
      const x = layout.bins + index * BIN_PITCH;
      const [body, dark, light] = tones[index % 3];
      if (cast.lid && index === layout.binCount - 1) {
        // Lid up on its hinge at the back, and the dark inside showing.
        fill(x + 8, GROUND - 22, 2, 10, dark);
        fill(x, GROUND - 12, 9, 1, INK);
      } else {
        fill(x - 1, GROUND - 13, 11, 2, dark);
      }
      fill(x, GROUND - 11, 9, 10, body);
      fill(x + 1, GROUND - 10, 1, 8, light);
      fill(x + 3, GROUND - 8, 3, 3, "#fff8e7");
      fill(x + 1, GROUND - 1, 2, 2, INK);
      fill(x + 6, GROUND - 1, 2, 2, INK);
    }
  }

  // The crew
  const { snail, crab, steve } = cast;
  const snailTop = layout.wide ? GROUND - 13 : roof - 13;
  paintSnail(
    pen,
    snail.mood,
    still ? 12 : tick - snail.began,
    snail.x,
    snailTop,
    snail.direction < 0,
  );
  if (!scene.asleep) {
    const mood =
      tick < steve.waveUntil && !still ? "waving" : onAir ? "camera" : "laptop";
    paintSteve(pen, mood, at, layout.steve, GROUND - 24);
  }
  paintCrab(pen, crab.mood, tick, crab.x, GROUND - 15, {
    walking: crab.walking,
    still,
  });

  return {
    // Asleep, he is in the office, so the office is what you click.
    steve: scene.asleep
      ? [cabin + 4, roof, 50, 30]
      : [layout.steve + 4, GROUND - 23, 14, 23],
    snail: [snail.x, snailTop, 22, 14],
    crab: [crab.x + 2, GROUND - 15, 20, 15],
  };
}
