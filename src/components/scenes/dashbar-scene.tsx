"use client";
/* eslint-disable better-tailwindcss/no-unknown-classes -- Dashbar's own class names; their CSS is in ./dashbar */

import type { Act } from "@/stageshow/kit/act";
import { Stage } from "@/stageshow/kit/stage";
import { ArrowUpRight } from "lucide-react";
import { useTheme } from "next-themes";
import {
  Chevron,
  Glyph,
  Readout,
  RunwayBlock,
  type RunwaySpec,
} from "./dashbar/instrument";
import "./dashbar/feature-demos.css";
import "./dashbar/dashbar-scene.css";

/**
 * Dashbar's plan limits demo, as its own site plays it: the Usage tab while
 * Claude's 5-hour limit is on course to run out. Each runway draws in (use so
 * far, then the dashed forecast), then the verdicts arrive in words.
 *
 * Taken from `site/src/demos/FeatureDemos.tsx` (LimitsDemo) in the Dashbar
 * repository, with the Instrument parts beside this file. Every word and
 * figure is the one that demo uses, which is copied from the app's own demo
 * data. Two things differ, neither in the panel. The frame: the site's stage
 * is 452 by 452, and a project tile is 16:10, so this one stops at 283 and the
 * panel runs off its bottom edge sooner. And the playing: the site plays it
 * once when it is first seen; a tile rests on the finished reading and plays
 * while the pointer is over it.
 */
type L = { drawn: boolean; verdicts: boolean };

/** The panel's 420 points and a 16 point gutter each side, at 16:10. */
const W = 452;
const H = 283;

const CLAUDE_5H_EARLY: RunwaySpec = {
  points: [
    [0, 0.045],
    [0.064, 0.166],
    [0.126, 0.256],
    [0.25, 0.332],
    [0.312, 0.377],
    [0.405, 0.559],
    [0.466, 0.695],
    [0.528, 0.8],
    [0.56, 0.83],
    [0.6, 0.83],
  ],
  now: 0.6,
  state: { kind: "runsOutEarly", at: 0.723 },
};
const CLAUDE_WEEKLY: RunwaySpec = {
  points: [
    [0, 0],
    [0.04, 0],
    [0.089, 0.08],
    [0.187, 0.08],
    [0.23, 0.14],
    [0.273, 0.17],
    [0.328, 0.17],
    [0.371, 0.26],
    [0.403, 0.32],
    [0.485, 0.32],
    [0.501, 0.38],
  ],
  now: 0.501,
  forecast: 0.76,
  dayTicks: [0.129, 0.271, 0.414, 0.557, 0.701, 0.844, 0.987],
  today: [0.414, 0.557],
};
const CODEX_5H: RunwaySpec = {
  points: [
    [0, 0.02],
    [0.1, 0.08],
    [0.2, 0.14],
    [0.28, 0.19],
    [0.322, 0.21],
  ],
  now: 0.322,
  forecast: 0.66,
};

// Where the scene rests, and its still under reduced motion: the finished reading, the same frame as the
// screenshot it replaces in the tile. Playing clears the drawing first, then draws it in as Dashbar's site does.
const POSTER: L = { drawn: true, verdicts: true };

async function script(a: Act<L>) {
  a.set({ drawn: false, verdicts: false });
  await a.wait(700);
  a.set({ drawn: true });
  await a.wait(1300);
  a.set({ verdicts: true });
  await a.wait(500);
}

const RangeRow = () => (
  <div className="fd-range">
    <span>Tokens and cost for</span>
    <span className="fd-range-pick">
      <b>Today</b>
      <span>7d</span>
      <span>14d</span>
    </span>
  </div>
);

const BlockHeading = ({
  tool,
  name,
}: {
  tool: "claude" | "codex";
  name: string;
}) => (
  <div className="fd-block-h">
    <Glyph tool={tool} />
    <b>{name}</b>
    <span className="in-iconbtn fd-history">
      <ArrowUpRight strokeWidth={1.4} />
    </span>
  </div>
);

const TodayRow = ({ tokens, cost }: { tokens: string; cost: string }) => (
  <div className="in-today fd-today">
    <span>
      <b>Today</b> · <b>{tokens}</b> tokens · about <b>{cost}</b>
    </span>
    <Chevron />
  </div>
);

export default function DashbarScene() {
  const { resolvedTheme } = useTheme();

  return (
    <div className="scene-dashbar" aria-hidden="true">
      <Stage
        width={W}
        height={H}
        initial={POSTER}
        poster={POSTER}
        script={script}
        play="hover"
        fill
        theme={resolvedTheme === "light" ? "light" : "dark"}
        greys="cool"
        className="fd"
      >
        {(s) => (
          <div className="fd-panel in in-surface" data-bleed>
            <div className="fd-verdicts" data-on={s.verdicts || undefined}>
              <Readout
                line1="Claude's 5-hour runs out early."
                line2="Codex has room to spare."
                figure={{ value: "162", unit: "M", caption: "tokens today" }}
                cells={[
                  { label: "Estimated cost", value: "≈ $59.09" },
                  { label: "Sessions", value: "6" },
                  { label: "Subagents", value: "25", unit: "%" },
                  { label: "Busiest hour", value: "11:00" },
                ]}
              />
              <RangeRow />
              <div className="fd-block">
                <BlockHeading tool="claude" name="Claude Code" />
                <div className="in-runways">
                  <RunwayBlock
                    tool="claude"
                    window="5-hour"
                    used={83}
                    spec={CLAUDE_5H_EARLY}
                    drawn={s.drawn}
                    tone="warn"
                    verdict={{
                      lead: "Runs out at 15:31",
                      rest: " · 1h 22m before reset",
                      reset: "resets 16:54 · in 1h 59m",
                    }}
                  />
                  <RunwayBlock
                    tool="claude"
                    window="Weekly"
                    used={38}
                    spec={CLAUDE_WEEKLY}
                    drawn={s.drawn}
                    verdict={{
                      lead: "On course",
                      rest: " · about 76% at reset",
                      reset: "resets Mon 02:54",
                    }}
                  />
                </div>
                <TodayRow tokens="153M" cost="$56" />
              </div>
              <div className="fd-block">
                <BlockHeading tool="codex" name="Codex" />
                <div className="in-runways">
                  <RunwayBlock
                    tool="codex"
                    window="5-hour"
                    used={21}
                    spec={CODEX_5H}
                    drawn={s.drawn}
                    verdict={{
                      lead: "On course",
                      rest: " · about 66% at reset",
                      reset: "resets 18:18 · in 3h 23m",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </Stage>
    </div>
  );
}
