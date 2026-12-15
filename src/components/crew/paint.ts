import { drawCrab } from "@/components/scenes/bin-man/street/crab.js";
import {
  PALETTE as SNAIL_PALETTE,
  frame as snailFrame,
  type Mood as SnailMood,
} from "@/components/scenes/snag/snail";
import { TICKS_PER_SECOND } from "./clock";
import { STEVE_PALETTE, steveFrame, type SteveMood } from "./steve";

// The three of them are drawn by their own code: the snail by Snag's sprite,
// the crab by Bin Man's, Steve by the grid beside this file. Everything is one
// canvas pixel to a cell; the canvas is scaled up in CSS.

export type { SnailMood, SteveMood };
export type CrabMood =
  "idle" | "scanning" | "happy" | "whistling" | "waving" | "clipboard";

type Pen = CanvasRenderingContext2D;

/** Rows the crab needs above his shell for a raised claw or a whistled note. */
export const CRAB_HEADROOM = 6;
/** Columns he needs each side for his outline, a held clipboard or a note. */
export const CRAB_MARGIN = 3;

export function paintGrid(
  pen: Pen,
  art: string[],
  palette: Record<string, string>,
  left: number,
  top: number,
  flipped = false,
) {
  art.forEach((line, y) => {
    for (let x = 0; x < line.length; x++) {
      const colour = palette[line[x]];
      if (!colour) continue;
      pen.fillStyle = colour;
      pen.fillRect(left + (flipped ? line.length - 1 - x : x), top + y, 1, 1);
    }
  });
}

export function paintSnail(
  pen: Pen,
  mood: SnailMood,
  tick: number,
  left: number,
  top: number,
  flipped = false,
) {
  paintGrid(pen, snailFrame(mood, tick), SNAIL_PALETTE, left, top, flipped);
}

export function paintSteve(
  pen: Pen,
  mood: SteveMood,
  tick: number,
  left: number,
  top: number,
) {
  paintGrid(pen, steveFrame(mood, tick), STEVE_PALETTE, left, top);
}

export function paintCrab(
  pen: Pen,
  mood: CrabMood,
  tick: number,
  left: number,
  top: number,
  { walking = false, still = false } = {},
) {
  const surface = {
    fill(x: number, y: number, width: number, height: number, colour: string) {
      pen.fillStyle = colour;
      pen.fillRect(x, y, width, height);
    },
  };
  drawCrab(
    surface,
    {
      t: still ? 0.4 : tick / TICKS_PER_SECOND,
      mood,
      frozen: still,
      walking,
      fixedX: true,
      // His own outline, as in the app wherever the background is busy: the
      // whites of his eyes are lost against paper without it.
      outlined: true,
    },
    1,
    left,
    top,
  );
}
