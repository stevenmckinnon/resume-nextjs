"use client";

import { useEffect, useRef } from "react";
import { currentTick, isStill, onTick } from "./clock";
import {
  VIGNETTES,
  YARD_HEIGHTS,
  drawVignette,
  layoutVignette,
  type Scene,
  type Vignette,
} from "./yard-art";

type Figure = { value: string; label: string };

const PICTURE =
  "A pixel drawing of the day job in three parts: a site office and a yard of parts with the eight engineers Steve leads in hi-vis in front of it; twenty buildings made of the same parts, one still in scaffolding; and ten mismatched sheds with paths that lead into one documentation building.";

/** The figure's column on a wide screen: under its own drawing, in the same proportions as the layout's. */
const WIDE =
  "@min-[831px]:grid-cols-[92fr_104fr_81fr] @min-[831px]:gap-x-0 @min-[831px]:gap-y-0";

/**
 * The day job, drawn, since there are no screenshots of it: the yard, the
 * street and the sheds, each on its own canvas with its figure under it. Side
 * by side on a wide screen, standing on one ground line; stacked on a narrow
 * one, where the three figures share one column so their labels line up. The canvases are decoration, described once in words for a screen
 * reader; the figures are text.
 *
 * Each canvas has its height from CSS (`YARD_HEIGHTS`, by the width of the
 * container the three share), so the page does not move when the script
 * draws them.
 */
export function Yard({ figures }: { figures: Record<Vignette, Figure> }) {
  const root = useRef<HTMLDivElement>(null);
  const frames = useRef<Partial<Record<Vignette, HTMLElement | null>>>({});
  const canvases = useRef<Partial<Record<Vignette, HTMLCanvasElement | null>>>(
    {},
  );

  useEffect(() => {
    const container = root.current;
    if (!container) return;
    let scenes: { scene: Scene; sheet: HTMLCanvasElement }[] = [];
    const draw = (tick: number) => {
      const still = isStill();
      for (const { scene, sheet } of scenes) {
        const pen = sheet.getContext("2d");
        if (pen) drawVignette(pen, { scene, tick, still });
      }
    };
    const fit = () => {
      scenes = [];
      for (const vignette of VIGNETTES) {
        const frame = frames.current[vignette];
        const sheet = canvases.current[vignette];
        if (!frame || !sheet) continue;
        const scene = layoutVignette(
          vignette,
          container.clientWidth,
          frame.clientWidth,
        );
        sheet.width = scene.columns;
        sheet.height = scene.rows;
        sheet.style.width = `${scene.columns * scene.cell}px`;
        scenes.push({ scene, sheet });
      }
      draw(currentTick());
    };
    fit();
    window.addEventListener("resize", fit);

    // It only listens to the clock while it is near the screen.
    let stop: (() => void) | null = null;
    const listen = (near: boolean) => {
      if (near && !stop) stop = onTick(draw);
      else if (!near && stop) {
        stop();
        stop = null;
      }
    };
    let watch: IntersectionObserver | null = null;
    if (typeof IntersectionObserver === "function") {
      watch = new IntersectionObserver(
        ([entry]) => listen(entry.isIntersecting),
        { rootMargin: "200px 0px" },
      );
      watch.observe(container);
    } else listen(true);

    return () => {
      window.removeEventListener("resize", fit);
      watch?.disconnect();
      listen(false);
    };
  }, []);

  return (
    <div ref={root} className="@container mt-10">
      <p className="sr-only">{PICTURE}</p>
      <dl className={`grid grid-cols-[auto_1fr] gap-x-4 gap-y-9 ${WIDE}`}>
        {VIGNETTES.map((vignette) => {
          const { value, label } = figures[vignette];
          return (
            // The drawing first, then the figure, then what it counts. In the
            // document the term comes first, as a list of terms needs; the
            // grid puts them back in the order they are seen.
            <div
              key={vignette}
              className="col-span-full grid grid-cols-subgrid content-start items-center @min-[831px]:col-span-1 @min-[831px]:grid-cols-1"
            >
              <dt className="col-start-2 row-start-2 mt-4 font-semibold @min-[831px]:col-start-1 @min-[831px]:row-start-3 @min-[831px]:mt-2 @min-[831px]:pr-6">
                {label}
              </dt>
              <dd className="font-display col-start-1 row-start-2 mt-4 min-w-[2.2ch] text-[clamp(48px,6vw,80px)]/[0.9] font-extrabold tracking-[-0.04em]">
                {value}
              </dd>
              <dd
                ref={(element) => void (frames.current[vignette] = element)}
                aria-hidden="true"
                className="col-span-full row-start-1 overflow-hidden"
              >
                <canvas
                  ref={(element) => void (canvases.current[vignette] = element)}
                  data-pixel
                  width={100}
                  height={53}
                  className={`block w-full ${YARD_HEIGHTS[vignette]}`}
                />
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
