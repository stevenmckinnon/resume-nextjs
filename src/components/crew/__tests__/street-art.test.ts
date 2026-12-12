import { describe, expect, it } from "vitest";
import { layoutStreet, newCast, stepCrab, stepSnail } from "../street-art";

describe("layoutStreet", () => {
  it("gives a desktop the whole cast: three bins, a lamp and room for the snail to walk", () => {
    const layout = layoutStreet(1440, newCast());
    expect(layout).toMatchObject({
      cell: 5,
      columns: 288,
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
    expect(Math.min(...places)).toBe(layout.crabHome - 22);

    cast.crab.waveUntil = 500;
    stepCrab(cast, layout, 300);
    expect(cast.crab.mood).toBe("waving");
  });
});
