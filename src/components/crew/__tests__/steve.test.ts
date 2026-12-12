import { describe, expect, it } from "vitest";
import {
  STEVE_COLUMNS,
  STEVE_PALETTE,
  STEVE_ROWS,
  steveFrame,
  type SteveMood,
} from "../steve";

const MOODS: SteveMood[] = ["idle", "waving", "camera", "laptop", "asleep"];

describe("steveFrame", () => {
  it("is the same size in every mood and on every tick", () => {
    for (const mood of MOODS) {
      for (let tick = 0; tick < 80; tick++) {
        const art = steveFrame(mood, tick);
        expect(art).toHaveLength(STEVE_ROWS);
        expect(art.every((line) => line.length === STEVE_COLUMNS)).toBe(true);
      }
    }
  });

  it("only uses colours the palette has", () => {
    for (const mood of MOODS) {
      for (let tick = 0; tick < 80; tick++) {
        const used = new Set(
          steveFrame(mood, tick).join("").replaceAll(".", ""),
        );
        for (const colour of used) expect(STEVE_PALETTE).toHaveProperty(colour);
      }
    }
  });

  it("puts a camera on his shoulder with a tally lamp that blinks", () => {
    const off = steveFrame("camera", 0).join("");
    const on = steveFrame("camera", 4).join("");
    expect(off).toContain("L");
    expect(off).not.toEqual(on);
  });

  it("keeps his feet on the ground whatever he is doing", () => {
    for (const mood of MOODS) {
      expect(steveFrame(mood, 3)[STEVE_ROWS - 1]).toBe(
        "......SSSS..SSSS......",
      );
    }
  });
});
