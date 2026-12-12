"use client";

import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";
import { STILL_TICK, currentTick, isStill, onTick } from "./clock";
import {
  CRAB_HEADROOM,
  CRAB_MARGIN,
  paintCrab,
  paintSnail,
  paintSteve,
  type CrabMood,
  type SnailMood,
  type SteveMood,
} from "./paint";

type ActorProps = (
  | { who: "snail"; mood: SnailMood }
  | { who: "crab"; mood: CrabMood }
  | { who: "steve"; mood: SteveMood }
) & { className?: string };

const SIZE = {
  snail: [22, 14],
  crab: [24 + CRAB_MARGIN * 2, 16 + CRAB_HEADROOM],
  steve: [22, 24],
} as const;

/**
 * One of the crew, standing somewhere on the page and acting out a mood. He is
 * decoration: whatever he is doing is also said in words beside him. Give the
 * canvas a width in CSS; its height follows.
 */
export function Actor({ who, mood, className }: ActorProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [width, height] = SIZE[who];

  useEffect(() => {
    const pen = canvas.current?.getContext("2d");
    if (!pen) return;
    // A mood is acted from its own first frame, whenever it was asked for.
    const began = currentTick();
    const draw = (tick: number) => {
      const still = isStill();
      const at = still ? STILL_TICK : tick - began;
      pen.clearRect(0, 0, width, height);
      if (who === "snail") paintSnail(pen, mood, at, 0, 0);
      else if (who === "steve") paintSteve(pen, mood, at, 0, 0);
      else paintCrab(pen, mood, tick, CRAB_MARGIN, CRAB_HEADROOM, { still });
    };
    draw(currentTick());
    return onTick(draw);
  }, [who, mood, width, height]);

  return (
    <canvas
      ref={canvas}
      data-pixel
      width={width}
      height={height}
      aria-hidden="true"
      className={cn("block h-auto", className)}
    />
  );
}
