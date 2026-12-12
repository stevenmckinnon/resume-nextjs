"use client";

import { cn } from "@/lib/utils";
import { useCallback, useEffect, useRef, useState } from "react";
import { Actor } from "./actor";
import { isStill } from "./clock";
import { paintGrid } from "./paint";
import { pixelButton } from "./pixel-button";

/** A CV sentence in pieces. The pieces marked `fluff` are what the crab bins. */
export type DraftPiece = { text: string; fluff?: true };

const BIN_SHUT = [
  "................",
  "................",
  "................",
  "................",
  ".LLLLLLLLLLLLLL.",
  ".LLLLLLLLLLLLLL.",
];
const BIN_OPEN = [
  "...........LL...",
  ".........LLLL...",
  ".......LLLL.....",
  ".....LLLL.......",
  "...LLLL.........",
  "..LL............",
];
const BIN_BODY = [
  "..GGGGGGGGGGGG..",
  "..GgGGGGGGGGgG..",
  "..GgGGGGGGGGgG..",
  "..GgGGWWWWGGgG..",
  "..GgGGWWWWGGgG..",
  "..GgGGGGGGGGgG..",
  "..GgGGGGGGGGgG..",
  "..GgGGGGGGGGgG..",
  "..GgGGGGGGGGgG..",
  "...GGGGGGGGGG...",
  "...GGGGGGGGGG...",
  "..KK........KK..",
  "..KK........KK..",
];
const BIN_PALETTE = {
  G: "#2f7d5b",
  g: "#256349",
  L: "#1e5540",
  W: "#fff8e7",
  K: "#24252b",
};

const COUNT = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
];

const wait = (ms: number) =>
  new Promise((resolve) => window.setTimeout(resolve, ms));

/** The draft's type, shared by the sentence and the lump of it that flies to the bin. */
const DRAFT_TYPE =
  "font-display text-[clamp(26px,3.3vw,42px)]/[1.22] font-semibold tracking-[-0.015em]";

/**
 * The page's one routine. A CV sentence written the way CVs get written; the
 * crab bins the buzzwords one at a time and the snail signs off what is left,
 * which is the sentence the rest of the page then backs up.
 *
 * It runs once when the sheet comes into view, and again from the button. With
 * reduced motion nothing flies: the second draft is simply shown. Without
 * JavaScript the first draft stays, which is the joke told straight.
 */
export function Fluff({ draft }: { draft: DraftPiece[] }) {
  const sheet = useRef<HTMLDivElement>(null);
  const sentence = useRef<HTMLParagraphElement>(null);
  const bin = useRef<HTMLCanvasElement>(null);
  const pieces = useRef(new Map<number, HTMLElement>());
  const alive = useRef(true);
  const busy = useRef(false);

  const lumps = draft.flatMap((piece, index) => (piece.fluff ? [index] : []));
  // A lump leaves the sentence when it lifts off and is in the bin when it
  // lands, a little over half a second later.
  const [binned, setBinned] = useState<number[]>([]);
  const [landed, setLanded] = useState(0);
  const [marked, setMarked] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const [lidOpen, setLidOpen] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const clean = landed === lumps.length;

  /**
   * The second draft is shorter than the first, and a sheet that shrank as the
   * words left would drag the rest of the page up the screen under the reader.
   * So the sentence keeps the height it had with every word in it.
   */
  const holdHeight = () => {
    const node = sentence.current;
    if (node && !node.style.minHeight)
      node.style.minHeight = `${node.offsetHeight}px`;
  };

  const run = useCallback(async () => {
    if (busy.current) return;
    holdHeight();
    if (isStill()) {
      setBinned(lumps);
      setLanded(lumps.length);
      return;
    }
    busy.current = true;
    setRunning(true);
    for (const index of lumps) {
      if (!alive.current) return;
      setMarked(index);
      await wait(300);
      const piece = pieces.current.get(index);
      const target = bin.current?.getBoundingClientRect();
      if (!alive.current || !piece || !target) break;
      // The lump leaves the sentence and a copy of it flies to the bin.
      const from = piece.getClientRects()[0] ?? piece.getBoundingClientRect();
      const ghost = document.createElement("span");
      // Placed on the page, not the screen, so it still lands in the bin if the
      // reader scrolls while it is in the air.
      ghost.className = cn(
        "bg-hivis text-ink pointer-events-none absolute z-30 whitespace-nowrap",
        DRAFT_TYPE,
      );
      ghost.textContent = piece.textContent?.trim() ?? "";
      ghost.style.left = `${from.left + window.scrollX}px`;
      ghost.style.top = `${from.top + window.scrollY}px`;
      document.body.appendChild(ghost);
      setBinned((gone) => [...gone, index]);
      setMarked(null);
      setLidOpen(true);
      const dx =
        target.left + target.width / 2 - (from.left + ghost.offsetWidth / 2);
      const dy = target.top - from.top;
      try {
        await ghost.animate(
          [
            { transform: "translate(0, 0) scale(1) rotate(0deg)" },
            {
              transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 60}px) scale(0.7) rotate(8deg)`,
            },
            {
              transform: `translate(${dx}px, ${dy}px) scale(0.2) rotate(20deg)`,
            },
          ],
          { duration: 560, easing: "steps(9, end)" },
        ).finished;
      } catch {
        // The page moved on mid-flight.
      }
      ghost.remove();
      if (!alive.current) return;
      setLanded((count) => count + 1);
      setLidOpen(false);
      await wait(140);
    }
    if (!alive.current) return;
    busy.current = false;
    setRunning(false);
    setMarked(null);
    setBinned(lumps);
    setLanded(lumps.length);
    setCelebrating(true);
    window.setTimeout(() => alive.current && setCelebrating(false), 2400);
    // `lumps` is derived from `draft`, which does not change while this runs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  // The bin is a drawing too: lid down, or up while something is on its way in.
  useEffect(() => {
    const pen = bin.current?.getContext("2d");
    if (!pen) return;
    pen.clearRect(0, 0, 16, 19);
    paintGrid(
      pen,
      [...(lidOpen ? BIN_OPEN : BIN_SHUT), ...BIN_BODY],
      BIN_PALETTE,
      0,
      0,
    );
  }, [lidOpen]);

  const putBack = () => {
    setBinned([]);
    setLanded(0);
    setMarked(null);
    setCelebrating(false);
  };

  // The height being held was measured at one width. At another, with every
  // word back in, it is measured afresh the next time they are binned.
  useEffect(() => {
    let width = window.innerWidth;
    const release = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      if (sentence.current) sentence.current.style.minHeight = "";
    };
    window.addEventListener("resize", release);
    return () => window.removeEventListener("resize", release);
  }, []);

  useEffect(() => {
    alive.current = true;
    const node = sheet.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    let timer = 0;
    const seen = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        seen.disconnect();
        timer = window.setTimeout(run, 700);
      },
      { threshold: 0.7 },
    );
    seen.observe(node);
    return () => {
      alive.current = false;
      seen.disconnect();
      window.clearTimeout(timer);
    };
  }, [run]);

  return (
    <div className="mt-[92px] flex flex-wrap items-end gap-x-12 gap-y-10">
      <div
        ref={sheet}
        className="bg-card shadow-lift relative min-w-0 flex-[999_1_520px] px-5.5 pt-9 pb-16 sm:px-10 sm:pt-11 sm:pb-10"
      >
        <span className="bg-ink font-pixel text-paper absolute -top-3.5 left-6 px-2.5 py-2 text-[13px]/none">
          {clean ? "Second draft" : "First draft"}
        </span>
        <Actor
          who="snail"
          mood={clean ? "pleased" : running ? "looking" : "idle"}
          className="absolute top-[-70px] right-9 w-[110px]"
        />
        <p ref={sentence} data-testid="draft" className={DRAFT_TYPE}>
          {draft.map((piece, index) =>
            piece.fluff ? (
              // Marked as struck out, which it is about to be: anything that
              // reads the page without running it should not take the first
              // draft for the real one.
              <del
                key={index}
                ref={(node) => {
                  if (node) pieces.current.set(index, node);
                  else pieces.current.delete(index);
                }}
                hidden={binned.includes(index)}
                className={cn("no-underline", marked === index && "bg-hivis")}
              >
                {piece.text}
              </del>
            ) : (
              piece.text
            ),
          )}
        </p>
        <span
          className={cn(
            "border-stamp text-stamp bg-card font-code absolute right-7 bottom-5.5 rotate-[-7deg] border-3 px-3 py-1.5 text-[15px]/tight font-semibold tracking-[0.08em] uppercase",
            clean ? "animate-thump motion-reduce:animate-none" : "invisible",
          )}
        >
          Signed off
        </span>
      </div>

      <div className="flex flex-[1_1_250px] flex-col items-start gap-4">
        <div className="relative flex min-h-[150px] items-end gap-1.5 pt-21">
          <p
            role="status"
            className="bg-card shadow-lift absolute top-0 left-0 max-w-[250px] px-3 py-2.5 text-[15px]/[1.35] font-semibold empty:hidden"
          >
            {clean
              ? `${COUNT[lumps.length] ?? lumps.length} lumps of fluff. It grows back, you know. Like weeds.`
              : null}
          </p>
          <canvas
            ref={bin}
            data-pixel
            width={16}
            height={19}
            aria-hidden="true"
            className="block h-auto w-24"
          />
          <Actor
            who="crab"
            mood={celebrating ? "happy" : running ? "scanning" : "idle"}
            className="w-45"
          />
        </div>
        <p className="font-pixel text-[15px]/[1.3]">In the bin: {landed}</p>
        <button
          type="button"
          data-needs-js
          disabled={running}
          onClick={clean ? putBack : run}
          className={pixelButton("hi")}
        >
          {clean ? "Put it back" : "Bin the fluff"}
        </button>
      </div>
    </div>
  );
}
