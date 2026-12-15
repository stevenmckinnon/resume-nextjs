import { describe, expect, it } from "vitest";
import {
  STRIP_COLUMNS,
  VIGNETTES,
  YARD_HEIGHTS,
  columnWidth,
  drawVignette,
  footprints,
  layoutVignette,
  type Box,
} from "../yard-art";

const overlaps = ([ax, ay, aw, ah]: Box, [bx, by, bw, bh]: Box) =>
  ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;

const record = () => {
  const marks: Box[] = [];
  const pen = {
    fillStyle: "",
    fillRect: (...mark: Box) => void marks.push(mark),
    clearRect() {},
  };
  return { marks, pen: pen as unknown as CanvasRenderingContext2D };
};

const all = (container: number) =>
  VIGNETTES.map((vignette) => layoutVignette(vignette, container));

// Container widths from the narrowest phone's column (320px, less the page's
// gutters) to wider than the section's column.
const widths = Array.from({ length: 420 }, (_, index) => 272 + index * 3);

describe("layoutVignette", () => {
  it("draws twenty buildings, one in scaffolding, ten sheds and eight of the team", () => {
    for (const width of widths) {
      const scenes = all(width);
      const count = (pick: (s: (typeof scenes)[0]) => unknown[]) =>
        scenes.flatMap(pick).length;
      expect(count((s) => s.buildings)).toBe(20);
      expect(count((s) => s.buildings.filter((b) => b.built))).toBe(1);
      expect(count((s) => s.sheds)).toBe(10);
      expect(count((s) => s.crew)).toBe(8);
      // Each vignette has its own: the eight are in the yard.
      expect(scenes[0].crew).toHaveLength(8);
      expect(scenes[1].buildings).toHaveLength(20);
      expect(scenes[2].sheds).toHaveLength(10);
    }
  });

  it("stands the three on one ground line on a desktop, and stacks them on a phone", () => {
    const desk = all(1112);
    expect(desk.map((s) => [s.cell, s.ground, s.rows])).toEqual([
      [4, 50, 53],
      [4, 50, 53],
      [4, 50, 53],
    ]);
    expect(all(900).every((s) => s.cell === 3 && s.ground === 50)).toBe(true);
    const phone = all(342);
    // Stacked, all three are the street's width, so their ground lines end together.
    expect(phone.every((s) => s.columns === 102 && s.cell === 3)).toBe(true);
    expect(all(756).every((s) => s.columns === 102 && s.cell === 7)).toBe(true);
    expect(all(290).every((s) => s.columns === Math.ceil(290 / 3))).toBe(true);
    expect(new Set(phone.map((s) => s.rows)).size).toBeGreaterThan(1);
  });

  it("ends every canvas at its pavement, with the crew standing on it", () => {
    for (const width of [272, 390, 900, 1112]) {
      for (const scene of all(width)) {
        expect(scene.rows).toBe(scene.ground + 3);
        for (const [, top, , height] of footprints(scene).crew)
          expect(top + height).toBe(scene.ground);
      }
    }
  });

  it("is as tall as the CSS says, at every step", () => {
    for (const vignette of VIGNETTES) {
      const classes = YARD_HEIGHTS[vignette];
      const steps = [...classes.matchAll(/@min-\[(\d+)px\]:h-\[(\d+)px\]/g)];
      const base = Number(/^h-\[(\d+)px\]/.exec(classes)![1]);
      const height = (container: number) => {
        const { rows, cell } = layoutVignette(vignette, container);
        return rows * cell;
      };
      expect(height(272)).toBe(base);
      for (const [, at, px] of steps) {
        expect(height(Number(at)), `${vignette} at ${at}`).toBe(Number(px));
        expect(height(Number(at) - 1)).not.toBe(Number(px));
      }
      // And nothing changes between the steps.
      const edges = [272, ...steps.map(([, at]) => Number(at)), 1600];
      for (let index = 0; index < edges.length - 1; index++)
        for (let w = edges[index]; w < edges[index + 1]; w += 7)
          expect(height(w)).toBe(height(edges[index]));
    }
  });

  it("gives each vignette its share of a wide container, and the street's width in a narrow one", () => {
    const total = VIGNETTES.reduce(
      (sum, vignette) => sum + columnWidth(vignette, 1000),
      0,
    );
    expect(total).toBeCloseTo(1000);
    expect(columnWidth("street", 500)).toBe(408);
    expect(columnWidth("sheds", 290)).toBe(290);
    expect(STRIP_COLUMNS * 4).toBeLessThanOrEqual(1112);
  });
});

describe("the yard at every width", () => {
  it("never puts one thing in front of another, or off the canvas", () => {
    for (const width of widths) {
      for (const scene of all(width)) {
        const at = `${scene.vignette} at ${width}px`;
        const { office, stacks, crew, buildings, sheds, docs } =
          footprints(scene);
        // The crew stand in front of the office, as Steve does on the street,
        // but clear of the stacks and of each other.
        const things = [stacks, ...crew, ...buildings, ...sheds, docs].filter(
          (box): box is Box => box !== null,
        );
        const pavements = [
          [0, scene.ground, scene.columns, 3] as Box,
          ...scene.ledges.map(([x, y, w]) => [x, y, w, 3] as Box),
        ];
        for (const [x, y, w, h] of [...things, ...(office ? [office] : [])]) {
          expect(x, at).toBeGreaterThanOrEqual(0);
          expect(y, at).toBeGreaterThanOrEqual(0);
          expect(x + w, at).toBeLessThanOrEqual(scene.columns);
          expect(y + h, at).toBeLessThanOrEqual(scene.rows);
        }
        for (let a = 0; a < things.length; a++) {
          for (let b = a + 1; b < things.length; b++)
            expect(overlaps(things[a], things[b]), `${at}: ${a}, ${b}`).toBe(
              false,
            );
          for (const pavement of pavements)
            expect(overlaps(things[a], pavement), `${at}: ${a}`).toBe(false);
        }
        // The canvas covers its column, and not a cell more, and fits the container.
        const column = columnWidth(scene.vignette, width);
        expect(scene.columns * scene.cell).toBeGreaterThanOrEqual(column);
        expect((scene.columns - 1) * scene.cell).toBeLessThan(column);
        expect(column).toBeLessThanOrEqual(width);
      }
    }
  });

  it("draws inside the canvas, moving or still", () => {
    for (const width of [272, 390, 700, 900, 1112]) {
      for (const scene of all(width)) {
        for (const [tick, still] of [
          [0, true],
          [7, false],
          [31, false],
        ] as const) {
          const { marks, pen } = record();
          drawVignette(pen, { scene, tick, still });
          expect(marks.length).toBeGreaterThan(100);
          for (const [x, y, w, h] of marks) {
            expect(x).toBeGreaterThanOrEqual(0);
            expect(y).toBeGreaterThanOrEqual(0);
            expect(x + w).toBeLessThanOrEqual(scene.columns);
            expect(y + h).toBeLessThanOrEqual(scene.rows);
          }
        }
      }
    }
  });

  it("draws the same frame under reduced motion whatever the tick", () => {
    for (const scene of all(1112)) {
      const first = record();
      const later = record();
      drawVignette(first.pen, { scene, tick: 3, still: true });
      drawVignette(later.pen, { scene, tick: 250, still: true });
      expect(later.marks).toEqual(first.marks);
    }
  });
});
