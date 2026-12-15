// Steve, drawn the way the snail and the crab are: a grid of characters, one to
// a pixel, with a palette, stepped at eight frames a second.

export type SteveMood = "idle" | "waving" | "camera" | "laptop" | "asleep";

export const STEVE_COLUMNS = 22;
export const STEVE_ROWS = 24;

const BASE = [
  "......................",
  "......................",
  "........HHHHHH........",
  ".......HHHHHHHH.......",
  ".......HHHHHHHH.......",
  ".......hFFFFFFh.......",
  ".......FFKFFKFF.......",
  ".......FFFFFFFF.......",
  ".......BFFFFFFB.......",
  ".......BBBMMBBB.......",
  "........BBBBBB........",
  ".........fFFf.........",
  "......TTTTTTTTTT......",
  ".....TTTTTTTTTTTT.....",
  ".....TTtTTTWWTtTT.....",
  ".....FFtTTTWWTtFF.....",
  ".....FFtTTTTTTtFF.....",
  ".....FF.TTTTTT.FF.....",
  ".......TTTTTTTT.......",
  ".......JJJJJJJJ.......",
  ".......JJJ..JJJ.......",
  ".......JJJ..JJJ.......",
  ".......JJJ..JJJ.......",
  "......SSSS..SSSS......",
];

/** Hair, skin, beard, a black T-shirt, jeans, and the kit he carries. */
export const STEVE_PALETTE: Record<string, string> = {
  H: "#3d2b1f",
  h: "#6b4a36",
  F: "#f0c09a",
  f: "#d39a76",
  B: "#5c3f2c",
  M: "#f7d7bd",
  K: "#1c171a",
  T: "#1f2026",
  t: "#33353f",
  W: "#fcf7ed",
  J: "#41597a",
  S: "#c9ced8",
  C: "#383d45",
  c: "#7d8794",
  L: "#73ccff",
  R: "#ff4d38",
  r: "#7a2a22",
  Z: "#dbebff",
  G: "#cded33",
};

/** One frame: 24 rows of 22 characters, "." for nothing. */
export function steveFrame(mood: SteveMood, at: number): string[] {
  const grid = BASE.map((line) => [...line]);
  const tick = Math.max(0, Math.floor(at));
  const set = (row: number, column: number, colour: string) => {
    if (row >= 0 && row < STEVE_ROWS && column >= 0 && column < STEVE_COLUMNS) {
      grid[row][column] = colour;
    }
  };
  const clearArm = (columns: number[]) => {
    for (const row of [15, 16, 17]) {
      for (const column of columns) set(row, column, ".");
    }
  };

  if (tick % 37 === 36 || mood === "asleep") {
    set(6, 9, "f");
    set(6, 12, "f");
  }

  if (mood === "waving") {
    // His left arm (the viewer's right) goes up and waves.
    clearArm([15, 16]);
    const out = Math.floor(tick / 2) % 2;
    set(13, 16, "T");
    set(12, 16, "T");
    set(11, 16 + out, "F");
    set(10, 16 + out, "F");
    set(9, 17 + out, "F");
    set(8, 17 + out, "F");
    set(7, 17 + out, "F");
    set(7, 18 + out, "F");
  }

  if (mood === "camera") {
    // A broadcast camera on the shoulder, lens to the right, tally lamp on top.
    clearArm([15, 16]);
    for (let row = 5; row <= 10; row++) {
      for (let column = 14; column <= 19; column++) set(row, column, "C");
    }
    for (let column = 14; column <= 19; column++) set(5, column, "c");
    set(7, 20, "C");
    set(8, 20, "C");
    set(7, 21, "L");
    set(8, 21, "L");
    set(6, 20, "c");
    set(9, 20, "C");
    set(4, 15, Math.floor(tick / 4) % 2 ? "R" : "r");
    set(4, 16, "C");
    // The viewfinder against his eye.
    set(8, 13, "c");
    set(8, 12, "c");
    set(11, 16, "F");
    set(11, 17, "F");
    set(12, 16, "T");
    set(12, 17, "F");
    set(13, 17, "T");
    set(13, 16, "T");
    set(6, 12, "f");
  }

  if (mood === "laptop") {
    clearArm([5, 6, 15, 16]);
    set(15, 6, "F");
    set(15, 15, "F");
    for (let column = 6; column <= 15; column++) {
      set(16, column, "c");
      set(17, column, "C");
    }
    for (let column = 7; column <= 14; column++) {
      set(13, column, "C");
      set(14, column, "C");
      set(15, column, "C");
    }
    set(14, 10, "G");
    set(14, 11, Math.floor(tick / 3) % 2 ? "G" : "C");
    set(16, 6, "F");
    set(16, 15, "F");
  }

  if (mood === "asleep") {
    const zeds = Math.floor(tick / 5) % 4;
    if (zeds >= 1) set(4, 16, "Z");
    if (zeds >= 2) set(2, 17, "Z");
    if (zeds >= 3) set(0, 18, "Z");
  }

  if (mood === "idle" && Math.floor(tick / 12) % 5 === 4) {
    set(9, 10, "K");
    set(9, 11, "K");
  }

  return grid.map((line) => line.join(""));
}
