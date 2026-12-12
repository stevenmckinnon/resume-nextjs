"use client";
/* eslint-disable better-tailwindcss/no-unknown-classes -- the scene's own class names; their CSS is ./snag/snag-scene.css */

import type { Act } from "@/stageshow/kit/act";
import { useReducedMotion } from "@/stageshow/kit/reduced-motion";
import { Stage } from "@/stageshow/kit/stage";
import localFont from "next/font/local";
import { SnailSprite } from "./snag/snail-sprite";
import type { Mood } from "./snag/snail";
import "./snag/snag-scene.css";

// Snag has no demo kit of its own, so this scene is built here from its site (snag/site): the blueprint
// sheet, the cream clipboard, the round stickers and the type are style.css's, scaled to a tile; the screen
// under inspection is the site's first specimen ("Your plants", the subtitle off the title's margin); the
// snail is the app's sprite (snag/snail.ts). Every word is the site's.
// One beat: he has a look, the fault gets its sticker and its line on the snag list, the agent fixes it, he
// looks again and ticks it off, and the list is signed off. It rests on that last frame.

// Snag's two typefaces, self-hosted as the root layout's are (latin subset, weight axis only, SIL Open Font
// License: the licences sit beside the files). They load when the scene first draws, not with the page.
const display = localFont({ src: "./snag/BricolageGrotesque-latin.woff2", weight: "200 800", variable: "--snag-display", display: "swap", preload: false });
const form = localFont({ src: "./snag/MartianMono-latin.woff2", weight: "100 800", variable: "--snag-form", display: "swap", preload: false });

type Phase = "looking" | "found" | "fixing" | "fixed" | "signed";
/** `live` is true only while the script runs: the slap, the stamp and the snail's steps wait for it. */
type S = { phase: Phase; live: boolean };

const W = 480;
const H = 300;

const POSTER: S = { phase: "signed", live: false };

async function script(a: Act<S>) {
  a.set({ phase: "looking", live: true });
  await a.wait(1250);
  a.set({ phase: "found" });
  await a.wait(1000);
  a.set({ phase: "fixing" });
  await a.wait(950);
  a.set({ phase: "fixed" });
  await a.wait(850);
  a.set({ phase: "signed" });
  await a.wait(600);
}

const ORDER: Phase[] = ["looking", "found", "fixing", "fixed", "signed"];
const reached = (now: Phase, phase: Phase) => ORDER.indexOf(now) >= ORDER.indexOf(phase);

const MOOD: Record<Phase, Mood> = { looking: "looking", found: "found", fixing: "looking", fixed: "pleased", signed: "pleased" };

const Tick = () => (
  <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
    <path d="M2.4 6.4 5 8.8l4.6-5.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function SnagScene() {
  const reduced = useReducedMotion();
  return (
    <div className={`scene-snag ${display.variable} ${form.variable}`} aria-hidden="true">
      <Stage width={W} height={H} initial={POSTER} poster={POSTER} script={script} play="hover" fill theme="dark" className="sg">
        {(s) => {
          const found = reached(s.phase, "found");
          const mended = reached(s.phase, "fixing");
          const checked = reached(s.phase, "fixed");
          const sweeping = s.phase === "looking" || s.phase === "fixing";
          return (
            <div className="sg-sheet" data-live={s.live || undefined}>
              <div className="sg-walker">
                <SnailSprite className="sg-snail" mood={MOOD[s.phase]} still={reduced || !s.live} />
                <p className="sg-bubble"><span key={checked ? "good" : "look"}>{checked ? "All fixed on this one. Good." : "Having a look. Don't rush me."}</span></p>
              </div>

              <div className="sg-shot" data-mended={mended || undefined}>
                <b>Your plants</b>
                <i>3 need water today</i>
                <span className="sg-row3"><span /><span /><span /></span>
                {sweeping && <span key={s.phase} className="sg-scan" />}
                {found && <span className="sg-dot sg-sticker" data-severity="minor" data-done={checked || undefined}>{checked ? <Tick /> : "1"}</span>}
              </div>

              <div className="sg-clipboard">
                <span className="sg-clip" />
                <div className="sg-head">
                  <p className="sg-form-label">Snag list</p>
                  <p className="sg-job">Greenhouse</p>
                </div>
                {found ? (
                  <div className="sg-snag" data-done={checked || undefined}>
                    <span className="sg-dot" data-severity="minor" data-done={checked || undefined}>{checked ? <Tick /> : "1"}</span>
                    <h3>Title and subtitle on two margins</h3>
                    <p>The title starts at the page margin; the line under it is indented further.</p>
                    {mended && <span className="sg-state">{checked ? "Fixed. He looked again." : "Agent says fixed"}</span>}
                  </div>
                ) : (
                  <p className="sg-clean">Nothing open on this one.</p>
                )}
                <span className="sg-stamp" data-on={s.phase === "signed" || undefined}>Signed off</span>
              </div>
            </div>
          );
        }}
      </Stage>
    </div>
  );
}
