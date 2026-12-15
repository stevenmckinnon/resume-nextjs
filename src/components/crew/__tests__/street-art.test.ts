import { describe, expect, it } from "vitest";
import {
  STREET_ROWS,
  binMouth,
  drawStreet,
  layoutStreet,
  newCast,
  stepCrab,
  stepSnail,
} from "../street-art";

describe("layoutStreet", () => {
  it("gives a desktop the whole cast: three bins, a lamp and room for the snail to walk", () => {
    const layout = layoutStreet(1440, newCast());
    expect(layout).toMatchObject({
      cell: 6,
      columns: 240,
      wide: true,
      binCount: 3,
    });
    expect(layout.lamp).toBeGreaterThan(0);
    expect(layout.snailMax).toBeGreaterThan(layout.snailMin);
  });

  it("gives a phone the short version, with the snail on the office roof", () => {
    const cast = newCast();
    const layout = layoutStreet(390, cast);
    expect(layout).toMatchObject({
      cell: 3,
      wide: false,
      binCount: 1,
      lamp: -1,
    });
    expect(cast.snail.mood).toBe("idle");
    // Everyone fits inside the canvas.
    expect(layout.crabHome + 24).toBeLessThanOrEqual(layout.columns);
    expect(layout.steve + 22).toBeLessThanOrEqual(layout.crabHome);
  });
});

describe("the cast", () => {
  it("keeps the snail between the kerb and the office, there and back", () => {
    const cast = newCast();
    const layout = layoutStreet(1440, cast);
    const moods = new Set<string>();
    for (let tick = 1; tick < 1200; tick++) {
      stepSnail(cast, layout, tick);
      moods.add(cast.snail.mood);
      expect(cast.snail.x).toBeGreaterThanOrEqual(layout.snailMin);
      expect(cast.snail.x).toBeLessThanOrEqual(layout.snailMax);
    }
    expect([...moods].sort()).toEqual([
      "idle",
      "looking",
      "pleased",
      "walking",
    ]);
  });

  it("sends the crab to the bins and home again, and lets a wave interrupt", () => {
    const cast = newCast();
    const layout = layoutStreet(1440, cast);
    const places = new Set<number>();
    for (let tick = 0; tick < 112; tick++) {
      stepCrab(cast, layout, tick);
      places.add(cast.crab.x);
    }
    expect(Math.max(...places)).toBe(layout.crabHome);
    expect(Math.min(...places)).toBe(layout.crabHome - layout.crabReach);

    cast.crab.waveUntil = 500;
    stepCrab(cast, layout, 300);
    expect(cast.crab.mood).toBe("waving");
  });

  it("walks the crab to the bins on a cue, and home again after it, without a jump", () => {
    const cast = newCast();
    const layout = layoutStreet(1440, cast);
    const station = layout.crabHome - layout.crabReach;
    let tick = 0;
    let last = cast.crab.x;
    const step = () => {
      stepCrab(cast, layout, ++tick);
      expect(Math.abs(cast.crab.x - last)).toBeLessThanOrEqual(2);
      last = cast.crab.x;
    };

    cast.crab.cue = "scanning";
    for (let count = 0; count < 20; count++) step();
    expect(cast.crab.x).toBe(station);
    cast.crab.cue = "happy";
    step();
    expect(cast.crab.mood).toBe("happy");

    cast.crab.cue = null;
    for (let count = 0; count < 20; count++) step();
    expect(cast.crab.x).toBe(layout.crabHome);
    // His round starts again from the top, standing at home.
    for (let count = 0; count < 112; count++) step();
  });
});

describe("binMouth", () => {
  it("is the top of the last bin, the one nearest the crab", () => {
    const layout = layoutStreet(1440, newCast());
    const [x, y, width] = binMouth(layout)!;
    expect(x).toBe(layout.bins + (layout.binCount - 1) * 14);
    expect(width).toBe(9);
    expect(y).toBeLessThan(STREET_ROWS);
  });

  it("is missing where the street has no room for a bin", () => {
    expect(binMouth(layoutStreet(320, newCast()))).toBeNull();
  });
});

// How far each of them reaches, in cells from their own left edge, measured
// from the sprites: Steve with the camera on his shoulder, the crab with his
// outline, the clipboard held out to his left and a whistled note to his right.
const STEVE = { from: 5, to: 22 };
const CRAB = { from: -2, to: 27 };
const SNAIL = 22;

describe("the street at every width", () => {
  const widths = Array.from({ length: 270 }, (_, index) => 320 + index * 7);

  it("never stands one thing in front of another", () => {
    for (const width of widths) {
      const cast = newCast();
      const layout = layoutStreet(width, cast);
      const at = `at ${width}px`;
      const office = { from: layout.cabin - 1, to: layout.cabin + 59 };
      const steve = {
        from: layout.steve + STEVE.from,
        to: layout.steve + STEVE.to,
      };
      const bins =
        layout.bins > 0
          ? {
              from: layout.bins - 1,
              to: layout.bins + (layout.binCount - 1) * 14 + 10,
            }
          : null;
      const crabStop = layout.crabHome - layout.crabReach;

      // Left to right: office, Steve, bins, the crab's whole round, the edge.
      expect(steve.from, at).toBeGreaterThanOrEqual(office.to);
      if (bins) {
        expect(bins.from, at).toBeGreaterThanOrEqual(steve.to);
        expect(crabStop + CRAB.from, at).toBeGreaterThanOrEqual(bins.to);
      } else {
        expect(crabStop + CRAB.from, at).toBeGreaterThanOrEqual(steve.to);
      }
      expect(layout.crabHome + CRAB.to, at).toBeLessThanOrEqual(
        layout.lamp > 0 ? layout.lamp : layout.columns,
      );

      if (layout.wide) {
        // The snail has somewhere to walk, and stops short of the office.
        expect(layout.snailMax, at).toBeGreaterThan(layout.snailMin);
        expect(layout.snailMax + SNAIL, at).toBeLessThanOrEqual(office.from);
        expect(layout.crabReach, at).toBeGreaterThanOrEqual(8);
      } else {
        // He is on the roof.
        expect(cast.snail.x, at).toBe(layout.cabin + 4);
      }
    }
  });

  it("has the crab at home in the first frame, before anything has ticked", () => {
    for (const width of [390, 820, 1440]) {
      const cast = newCast();
      const layout = layoutStreet(width, cast);
      expect(cast.crab.x).toBe(layout.crabHome);
    }
  });

  it("draws inside the canvas and says where the three of them are", () => {
    for (const width of [320, 390, 820, 1150, 1440]) {
      const cast = newCast();
      const layout = layoutStreet(width, cast);
      // The bin's lid up, as it is while the hero's edit throws into it.
      cast.lid = width >= 1150;
      const marks: [number, number, number, number][] = [];
      const pen = {
        fillStyle: "",
        fillRect: (...mark: [number, number, number, number]) =>
          void marks.push(mark),
        clearRect() {},
      };
      const boxes = drawStreet(pen as unknown as CanvasRenderingContext2D, {
        layout,
        cast,
        scene: { sky: "day", job: "camera", asleep: false },
        tick: 0,
        still: true,
      });
      expect(marks.length).toBeGreaterThan(100);
      // The crew and the furniture: what stands between the clouds, which
      // are meant to slide off either end, and the road, which runs off both.
      const standing = marks.filter(([, y]) => y >= 18 && y < 50);
      for (const [x, y, w, h] of standing) {
        expect(x).toBeGreaterThanOrEqual(-1);
        expect(x + w).toBeLessThanOrEqual(layout.columns);
        expect(y + h).toBeLessThanOrEqual(STREET_ROWS);
      }
      expect(boxes.crab[0]).toBe(layout.crabHome + 2);
      expect(boxes.steve[0]).toBe(layout.steve + 4);
      expect(boxes.snail[0]).toBe(cast.snail.x);
    }
  });
});
