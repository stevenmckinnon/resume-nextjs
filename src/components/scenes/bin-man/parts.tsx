/* eslint-disable better-tailwindcss/no-unknown-classes -- Bin Man's own class names; their CSS is binman.css beside this file */
// Small pieces of Bin Man's real UI, as its site draws them (bin-man/site/src/demos/parts.jsx and
// components/Pixel.jsx): only the ones the collect scene uses, typed for this repo and otherwise unchanged.
// The street strip is the site's port of the app's pixel art (street/, copied as it is).

import { useEffect, useMemo, useState, type HTMLAttributes, type ReactNode } from "react";
import { CircleCheck, Folder, MemoryStick, PanelRight, Search, type LucideIcon } from "lucide-react";
import { clock } from "@/stageshow/kit/clock";
import { StreetLayout } from "./street/scene.js";
import { crabRuns, streetRuns } from "./street/svg.js";

type Run = { fill: string; d: string };
type Data = Record<`data-${string}`, string | undefined>;

/** The crab on his own, from the same drawing code as the street. Decorative. */
export function Crab({ mood = "idle", className = "" }: { mood?: string; className?: string }) {
  const art = crabRuns(mood) as { runs: Run[]; width: number; height: number };
  return (
    <svg className={`bm-pixel ${className}`} viewBox={`0 0 ${art.width} ${art.height}`} width={art.width} height={art.height}
      shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      {art.runs.map((r, i) => <path key={i} fill={r.fill} d={r.d} />)}
    </svg>
  );
}

/** macOS's checkbox: a small rounded square, blue with a white tick when on. */
export function MacCheck({ on, ...rest }: { on: boolean } & HTMLAttributes<HTMLSpanElement> & Data) {
  return (
    <span className="bm-check" data-on={on || undefined} {...rest}>
      <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
        <path d="M2.6 6.3 5 8.6l4.4-5.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/** The folder glyph the app's rows show (Finder's folder, tinted as the app draws it in dark mode). */
export function FolderGlyph({ size = 18 }: { size?: number }) {
  return <Folder className="bm-folder" size={size} strokeWidth={1.5} aria-hidden="true" />;
}

/** A plain macOS push button, as the kerb bar and the confirmation draw them. */
export function MacButton({ children, icon: Glyph, primary, disabled, className = "", ...rest }: {
  children: ReactNode; icon?: LucideIcon; primary?: boolean; disabled?: boolean; className?: string;
} & HTMLAttributes<HTMLSpanElement> & Data) {
  return (
    <span className={`bm-btn ${className}`} data-primary={primary || undefined} data-disabled={disabled || undefined} data-cursor="pointer" {...rest}>
      {Glyph && <Glyph size={14} strokeWidth={1.75} aria-hidden="true" />}
      <span className="bm-btn__label">{children}</span>
    </span>
  );
}

/** The free-space gauge, the memory gauge and the title in the window's toolbar. */
export function ToolbarLead({ free = "49.5 GB free" }: { free?: string }) {
  return (
    <span className="bm-lead">
      <span className="bm-gauge"><span className="bm-gauge__fill" /></span>
      <span className="bm-free">{free}</span>
      <span className="bm-mem" data-level="normal">
        <MemoryStick className="bm-mem__chip" size={13} strokeWidth={1.75} aria-hidden="true" />
        <i className="bm-mem__dot" />
        <span className="bm-mem__label">Memory</span>
      </span>
      <span className="bm-title">Bin Man</span>
    </span>
  );
}

export function ToolbarIcons() {
  return (
    <span className="bm-tools" aria-hidden="true">
      <Search size={16} strokeWidth={1.5} />
      <CircleCheck size={16} strokeWidth={1.5} />
      <PanelRight size={16} strokeWidth={1.5} />
    </span>
  );
}

// The ten bins in the app's order (Catalog.swift): caches, logs, Xcode, packages; old projects, moved out,
// downloads, big files, backups; the Trash. A narrow strip shows the first `bins` of them.
const SAFETY = ["safe", "safe", "safe", "safe", "review", "review", "review", "review", "review", "caution"];
const LEVELS = [3, 2, 4, 3, 3, 3, 2, 3, 3, 2];
// Dusk, the street the app's own screenshots show: the sky purple, the lamps on.
const HOUR = 19;
// Lorry rounds run at the app's 30 frames a second; pixel art moves in whole cells, so more would be wasted.
const FPS = 30;

// He stands on the bin's right, as the app puts him (StreetLayout.stand); a step further off it while bags are
// out (`clear`), so his claws never hide them.
const crabLeft = (l: StreetLayout, i: number, clear: boolean): number => l.stand(i).x + (clear ? 3 : 0);

/** The middle of him, in strip cells, for hanging his speech bubble over his head. */
export function crabCentre(cols: number, rows: number, count: number, selected: number, clear: boolean): number {
  const l = new StreetLayout(cols, rows, count);
  return crabLeft(l, selected, clear) + l.crabCols / 2;
}

/**
 * The street across the top of the window: the app's pixel art, drawn as SVG so it stays crisp at any stage
 * scale. `bags` are the bags at the selected bin's kerb; `lorryAt` is the clock time a collection started, and
 * the lorry then drives its real round (LorryRoute: in, a stop at each bin with bags, out, always within 3.6 s).
 */
export function StreetStrip({ cols, rows, bins: count = 10, selected = 2, bags = 0, lorryAt = null, mood = "idle" }: {
  cols: number; rows: number; bins?: number; selected?: number; bags?: number; lorryAt?: number | null; mood?: string;
}) {
  const [elapsed, setElapsed] = useState<number | null>(null);

  useEffect(() => {
    if (lorryAt == null) return;
    let id = 0, last = -1;
    const frame = () => {
      const e = Math.max(0, (clock.now() - lorryAt) / 1000);
      const f = Math.floor(e * FPS);
      if (f !== last) { last = f; setElapsed(f / FPS); }
      if (e < 3.8) id = clock.raf(frame);
    };
    id = clock.raf(frame);
    return () => { clock.cancelRaf(id); setElapsed(null); };
  }, [lorryAt]);

  const art = useMemo(() => {
    const collecting = lorryAt != null;
    const crabSide = new StreetLayout(cols, rows, count).stand(selected).side;
    const binList = Array.from({ length: count }, (_, i) => ({
      safety: SAFETY[i] ?? "safe",
      level: i === selected && collecting && elapsed != null && elapsed > 1 ? 1 : LEVELS[i] ?? 2,
      open: i === selected,
      selected: i === selected,
      bags: i === selected && !collecting ? bags : 0,
      bagsAwaitingLorry: i === selected && collecting ? Math.max(1, bags) : 0,
      crabSide: i === selected ? crabSide : 0,
    }));
    return streetRuns({
      cols, rows, hour: HOUR, t: collecting ? elapsed ?? 0 : 0.4, frozen: !collecting,
      bins: binList,
      crab: (l: StreetLayout) => ({ x: crabLeft(l, selected, bags > 0 || collecting), mood, walking: false, side: crabSide }),
      lorryElapsed: collecting ? elapsed ?? 0 : null,
    }) as { runs: Run[]; width: number; height: number };
  }, [cols, rows, count, selected, bags, lorryAt, elapsed, mood]);

  return (
    <svg className="bm-street" data-snap="" viewBox={`0 0 ${art.width} ${art.height}`} preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      {art.runs.map((r, i) => <path key={i} fill={r.fill} d={r.d} />)}
    </svg>
  );
}
