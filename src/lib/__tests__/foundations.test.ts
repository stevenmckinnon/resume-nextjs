import {
  breakpointFor,
  clip,
  composite,
  contrastRatio,
  formatRatio,
  gradeContrast,
  relativeLuminance,
  type Rgba,
} from "@/lib/foundations";
import { describe, expect, it } from "vitest";

const BLACK: Rgba = [0, 0, 0, 1];
const WHITE: Rgba = [255, 255, 255, 1];

describe("relativeLuminance", () => {
  it("runs from 0 for black to 1 for white", () => {
    expect(relativeLuminance(BLACK)).toBe(0);
    expect(relativeLuminance(WHITE)).toBeCloseTo(1, 10);
  });

  it("weights green most and blue least", () => {
    const red = relativeLuminance([255, 0, 0, 1]);
    const green = relativeLuminance([0, 255, 0, 1]);
    const blue = relativeLuminance([0, 0, 255, 1]);
    expect(green).toBeGreaterThan(red);
    expect(red).toBeGreaterThan(blue);
  });
});

describe("composite", () => {
  it("leaves an opaque colour alone", () => {
    expect(composite([10, 20, 30, 1], WHITE)).toEqual([10, 20, 30, 1]);
  });

  it("mixes a translucent colour with what is under it", () => {
    expect(composite([0, 0, 0, 0.5], WHITE)).toEqual([127.5, 127.5, 127.5, 1]);
  });
});

describe("contrastRatio", () => {
  it("is 21 for black on white, either way round", () => {
    expect(contrastRatio(BLACK, WHITE)).toBeCloseTo(21, 10);
    expect(contrastRatio(WHITE, BLACK)).toBeCloseTo(21, 10);
  });

  it("is 1 for a colour on itself", () => {
    expect(contrastRatio(WHITE, WHITE)).toBe(1);
  });

  it("matches the published figure for #767676 on white", () => {
    // The lightest grey that passes AA on white: 4.54:1.
    expect(contrastRatio([118, 118, 118, 1], WHITE)).toBeCloseTo(4.54, 2);
  });

  it("measures translucent text as the colour it ends up", () => {
    const flattened = contrastRatio([127.5, 127.5, 127.5, 1], WHITE);
    expect(contrastRatio([0, 0, 0, 0.5], WHITE)).toBeCloseTo(flattened, 10);
  });
});

describe("gradeContrast", () => {
  it("grades body text on the 4.5 and 7 bars", () => {
    expect(gradeContrast(7, 16, 400)).toBe("AAA");
    expect(gradeContrast(6.99, 16, 400)).toBe("AA");
    expect(gradeContrast(4.5, 16, 400)).toBe("AA");
    expect(gradeContrast(4.49, 16, 400)).toBe("fails");
  });

  it("gives large text the lower bars", () => {
    expect(gradeContrast(4.5, 24, 400)).toBe("AAA");
    expect(gradeContrast(3, 24, 400)).toBe("AA large");
    expect(gradeContrast(2.99, 24, 400)).toBe("fails");
  });

  it("counts 18.66px as large only when it is bold", () => {
    expect(gradeContrast(3.2, 18.66, 700)).toBe("AA large");
    expect(gradeContrast(3.2, 18.66, 600)).toBe("fails");
    expect(gradeContrast(3.2, 18, 700)).toBe("fails");
  });
});

describe("formatRatio", () => {
  it("rounds down, so a near miss is never printed as a pass", () => {
    expect(formatRatio(4.49)).toBe("4.4:1");
    expect(formatRatio(6.999)).toBe("6.9:1");
  });

  it("keeps one decimal place", () => {
    expect(formatRatio(21)).toBe("21.0:1");
    expect(formatRatio(4.5)).toBe("4.5:1");
  });
});

describe("breakpointFor", () => {
  it("names the Tailwind breakpoint a width falls in", () => {
    expect(breakpointFor(390)).toBe("base");
    expect(breakpointFor(639)).toBe("base");
    expect(breakpointFor(640)).toBe("sm");
    expect(breakpointFor(768)).toBe("md");
    expect(breakpointFor(1024)).toBe("lg");
    expect(breakpointFor(1440)).toBe("xl");
    expect(breakpointFor(1536)).toBe("2xl");
  });
});

describe("clip", () => {
  it("leaves short text alone", () => {
    expect(clip("A short line", 20)).toBe("A short line");
  });

  it("cuts long text to the limit, ellipsis included", () => {
    const clipped = clip("Steve at the ring ropes with a camera", 20);
    expect(clipped).toHaveLength(20);
    expect(clipped.endsWith("…")).toBe(true);
  });

  it("does not leave a space before the ellipsis", () => {
    expect(clip("one two three", 5)).toBe("one…");
  });
});
