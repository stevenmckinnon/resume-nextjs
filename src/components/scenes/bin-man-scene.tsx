"use client";
/* eslint-disable better-tailwindcss/no-unknown-classes -- Bin Man's own class names; their CSS is in ./bin-man */

// Each kit part from its own file, as Bin Man's site imports them: the kit's index would bring every part's CSS.
import type { Act } from "@/stageshow/kit/act";
import { clock } from "@/stageshow/kit/clock";
import { Collapse } from "@/stageshow/kit/motion/Collapse";
import { Count } from "@/stageshow/kit/motion/Count";
import { Popover } from "@/stageshow/kit/motion/Popover";
import { Roll } from "@/stageshow/kit/motion/Roll";
import { States } from "@/stageshow/kit/motion/States";
import { Swap } from "@/stageshow/kit/motion/Swap";
import { Row } from "@/stageshow/kit/parts/Row";
import { Stage } from "@/stageshow/kit/stage";
import { Window } from "@/stageshow/kit/window";
import { Truck, Undo2 } from "lucide-react";
import { Crab, FolderGlyph, MacButton, MacCheck, StreetStrip, ToolbarIcons, ToolbarLead, crabCentre } from "./bin-man/parts";
import "./bin-man/binman.css";
import "./bin-man/collect.css";
import "./bin-man/bin-man-scene.css";

// Bin Man's "tick and collect" demo (bin-man/site/src/demos/collect), cut to its one beat for a project tile.
// It rests on the demo's own poster: three rows of the Xcode bin ticked, their bags on the kerb, the total in
// the bar, his line. Then Collect now, the app's confirmation, Move to Trash, and the lorry drives its real
// round and takes the bags; the three rows leave, the row below closes up, the bar settles on what was hauled
// and he says so. The ticking before it and Put it back after it are left on Bin Man's own site.
// Every string is the demo's (and so the app's): the rows, the kerb bar, the confirmation, his lines.
// The frame is new: 504 × 315 (16:10) between the demo's wide and phone layouts, with the phone layout's
// one-line rows and short strip, the wide layout's toolbar, kerb wording and confirmation.

type S = {
  ticks: number[];
  sheet: boolean;
  lorryAt: number | null;
  gone: boolean;
  hauled: boolean;
  line: "out" | "hauled" | null;
};

const W = 504;
const H = 315;
// The street: 3px cells as on the site, so 168 columns across and 43 down (the room three rows leave it); six of
// the ten bins fit at the app's spacing.
const STRIP = { cols: 168, rows: 43 };
const BINS = 6;
const XCODE = 2;

const ROWS = [
  { name: "CrabGame-fhqzwx", size: 4.12, label: "4.12 GB" },
  { name: "ShopApp-aaqzzr", size: 2.31, label: "2.31 GB" },
  { name: "Paintbox-gkqcuz", size: 1.48, label: "1.48 GB" },
  { name: "BinMan-dqpwyt", size: 0.82, label: "820 MB" },
];
const TICKED = [0, 1, 2];

// His lines (Voice.putOut, Voice.collected), one line each as the demo's short strip has them.
const LINES = { out: "Bagged and on the kerb.", hauled: "Job done. Nothing's gone for good yet." };

// The demo's poster, and where this scene rests: the still a visitor sees before it plays is the same frame.
const POSTER: S = { ticks: TICKED, sheet: false, lorryAt: null, gone: false, hauled: false, line: "out" };

// Where the pointer waits: on the kerb bar's empty middle, a short trip from Collect now.
const REST = { x: 300, y: 292 };

async function script(a: Act<S>) {
  await a.wait(500);
  await a.click({ at: "collect", x: 0.62, y: 0.6 });
  a.set({ sheet: true, line: null });
  await a.wait(1000);
  await a.click({ at: "confirm", x: 0.7, y: 0.6 });
  a.set({ sheet: false, lorryAt: clock.now() });
  await a.wait(500);
  a.set({ gone: true, hauled: true });
  await a.move(REST, { duration: 700 });
  await a.wait(2300);
  a.set({ line: "hauled" });
  await a.wait(600);
}

const kerbBytes = (ticks: number[]) => ticks.reduce((n, i) => n + ROWS[i].size, 0);

export default function BinManScene() {
  return (
    <div className="scene-binman" aria-hidden="true">
      <Stage width={W} height={H} initial={POSTER} poster={POSTER} script={script} play="hover" fill theme="dark"
        className="bm bm-collect" cursor={{ at: REST }}>
        {(s) => {
          const bytes = kerbBytes(s.ticks);
          const kerb = s.hauled ? "hauled" : s.ticks.length ? "out" : "empty";
          // His bubble hangs leftwards from a tail over his head (he stands at the Xcode bin, the third)
          const crabX = (crabCentre(STRIP.cols, STRIP.rows, BINS, XCODE, true) * W) / STRIP.cols;
          return (
            <Window className="bmc-win" lead={<ToolbarLead />} toolbar={<ToolbarIcons />}>
              <div className="bmc-main">
                <div className="bmc-strip">
                  <StreetStrip cols={STRIP.cols} rows={STRIP.rows} bins={BINS} selected={XCODE} bags={s.ticks.length}
                    lorryAt={s.lorryAt} mood={s.lorryAt != null ? "waving" : s.ticks.length ? "happy" : "idle"} />
                  <div className="bm-bubble bmc-bubble" data-show={s.line ? "" : undefined} data-tail="right"
                    style={{ right: Math.round(W - crabX - 29) }}>
                    <Swap id={s.line ?? "none"}><span className="bm-bubble__line">{LINES[s.line ?? "out"]}</span></Swap>
                  </div>
                </div>
                <div className="bmc-list">
                  {ROWS.map((r, i) => (
                    <Collapse key={r.name} open={!(s.gone && TICKED.includes(i))}>
                      <Row className="bmc-row" pad={8}
                        lead={<span className="bmc-lead"><MacCheck on={s.ticks.includes(i)} /><FolderGlyph /></span>}
                        title={r.name}>
                        <span className="bmc-size">{r.label}</span>
                      </Row>
                    </Collapse>
                  ))}
                </div>
                <div className="bmc-kerb">
                  <span className="bmc-kerb__text">
                    <States value={kerb} align="start" states={{
                      empty: <span className="bmc-note">Nothing out.</span>,
                      out: <span className="bmc-total">On the kerb: <Roll>{`${s.ticks.length} ${s.ticks.length === 1 ? "item" : "items"}`}</Roll> · <Count value={bytes} format={(n) => `${n.toFixed(2)} GB`} /></span>,
                      hauled: <span className="bmc-total">Hauled to the Trash: 7.91 GB</span>,
                    }} />
                  </span>
                  {/* Put it back arrives in Collect now's slot (greyed out by then in the app anyway), crossfading,
                      so nothing in the bar is shoved: the demo's phone layout does the same. */}
                  <States className="bmc-slot" align="end" value={s.hauled ? "back" : "collect"} states={{
                    collect: <MacButton icon={Truck} data-target="collect" disabled={kerb !== "out"}>Collect now</MacButton>,
                    back: <MacButton icon={Undo2}>Put it back</MacButton>,
                  }} />
                </div>
                <Popover show={s.sheet} origin="top" className="bmc-sheet">
                  <Crab className="bmc-sheet__icon" />
                  <div className="bmc-sheet__title">Collect 3 items (7.91 GB)?</div>
                  <div className="bmc-sheet__msg">Everything on the kerb goes to the Trash. You can put it back from Hauls until the Trash is emptied.</div>
                  <div className="bmc-sheet__buttons">
                    <MacButton>Cancel</MacButton>
                    <MacButton primary data-target="confirm">Move to Trash</MacButton>
                  </div>
                </Popover>
              </div>
            </Window>
          );
        }}
      </Stage>
    </div>
  );
}
