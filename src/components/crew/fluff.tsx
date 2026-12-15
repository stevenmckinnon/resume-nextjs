"use client";

import type { Link } from "@/lib/glasgow";
import { cn } from "@/lib/utils";
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { isStill } from "./clock";
import { Street, type Spot, type StreetHandle } from "./street";

/** A CV sentence in pieces. The pieces marked `fluff` are what the crab bins. */
export type DraftPiece = { text: string; fluff?: true };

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

// The routine's beats, in milliseconds. About five and a half seconds in all.
/** The first draft, whole and untouched, long enough to be read as one. */
const READ = 1200;
/** A lump is marked before it goes. */
const MARK = 300;
const FLIGHT = 380;
/** After a lump lands and the sentence closes up, before the next is marked. */
const GAP = 100;
/** What is left grows into the headline. */
const GROW = 360;
/** The stamp, and the crab pleased with himself, before it all goes quiet. */
const SIGNED = 2400;

/** The finished headline's type. */
const HEADLINE =
  "font-display max-w-[11ch] text-[clamp(46px,7vw,100px)]/[0.92] font-extrabold tracking-[-0.035em] text-balance";
/** The first draft's: the same face, small enough for four times the words. */
const DRAFT =
  "font-display text-[clamp(23px,3.05vw,44px)]/[1.14] font-extrabold tracking-[-0.02em] text-balance";
/**
 * An invisible copy of a sentence that only holds the sheet open. Its words
 * are in an attribute, drawn by CSS, so the page's text has them once.
 */
const SIZER =
  "invisible col-start-1 row-start-1 select-none before:content-[attr(data-text)]";

const SKIP_KEYS = new Set(["Shift", "Control", "Alt", "Meta"]);

const wait = (ms: number) =>
  new Promise((resolve) => window.setTimeout(resolve, ms));

/** Once a page load: coming back to the hero does not play it again. */
let played = false;

/** One playing of the routine, so that a later one, or a skip, can stop it. */
type Take = {
  stopped: boolean;
  ghosts: Set<HTMLElement>;
  animations: Set<Animation>;
};

/**
 * A copy of a lump that flies from the sentence into the bin on the street.
 * Placed on the page, not the screen, so it still lands in the bin if the
 * reader scrolls while it is in the air.
 */
async function fly(piece: HTMLElement, mouth: Spot, take: Take) {
  const all = piece.getBoundingClientRect();
  const first = piece.getClientRects()[0] ?? all;
  const type = getComputedStyle(piece);
  const ghost = document.createElement("span");
  ghost.setAttribute("aria-hidden", "true");
  ghost.className = "text-on-hivis pointer-events-none absolute z-30";
  Object.assign(ghost.style, {
    left: `${all.left + window.scrollX}px`,
    top: `${all.top + window.scrollY}px`,
    width: `${Math.ceil(all.width) + 1}px`,
    // A lump that runs onto a second line starts partway along the first.
    textIndent: `${first.left - all.left}px`,
    fontFamily: type.fontFamily,
    fontSize: type.fontSize,
    fontWeight: type.fontWeight,
    lineHeight: type.lineHeight,
    letterSpacing: type.letterSpacing,
  });
  const ink = document.createElement("span");
  ink.className = "bg-hivis box-decoration-clone";
  ink.textContent = piece.textContent ?? "";
  ghost.appendChild(ink);
  document.body.appendChild(ghost);
  take.ghosts.add(ghost);
  const dx = mouth.left + mouth.width / 2 - (all.left + all.width / 2);
  const dy = mouth.top + mouth.height / 2 - (all.top + all.height / 2);
  if (typeof ghost.animate === "function") {
    const flight = ghost.animate(
      [
        { transform: "translate(0, 0) scale(1) rotate(0deg)" },
        {
          transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 60}px) scale(0.6) rotate(8deg)`,
        },
        {
          transform: `translate(${dx}px, ${dy}px) scale(0.08) rotate(20deg)`,
        },
      ],
      { duration: FLIGHT, easing: "steps(8, end)" },
    );
    take.animations.add(flight);
    try {
      await flight.finished;
    } catch {
      // Skipped mid-flight.
    }
  }
  ghost.remove();
  take.ghosts.delete(ghost);
}

/**
 * The hero, and the page's one routine. The headline starts as the first
 * draft of a CV sentence, written the way CVs get written; the crab on the
 * street below bins the buzzwords one lump at a time, and what is left grows
 * into the headline.
 *
 * The server sends the finished headline, which is what anyone without a
 * script, or who asked for less motion, sees: there is one h1, and its words
 * are only ever the headline's. The draft's extra words are put in around
 * them, hidden from assistive technology, and the sheet holds the height of
 * whichever is taller from the first paint, so nothing below it moves.
 *
 * It plays once a page load, if the hero is in view when the page opens.
 * Scrolling away or pressing a key finishes it at once; the button under the
 * street plays it again.
 */
export function Fluff({
  draft,
  snag,
  binMan,
  children,
}: {
  draft: DraftPiece[];
  /** Where the snail and the crab send you. */
  snag: Link;
  binMan: Link;
  /** The introduction and the buttons, beside the headline or under the street. */
  children: ReactNode;
}) {
  const sheet = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const street = useRef<StreetHandle>(null);
  const pieces = useRef(new Map<number, HTMLElement>());
  const take = useRef<Take | null>(null);

  const lumps = useMemo(
    () => draft.flatMap((piece, index) => (piece.fluff ? [index] : [])),
    [draft],
  );
  const whole = draft.map((piece) => piece.text).join("");
  const headline = draft
    .filter((piece) => !piece.fluff)
    .map((piece) => piece.text)
    .join("");

  // Until the script has decided whether to play, the headline is hidden by
  // CSS (globals.css), so a visitor about to see the draft does not see the
  // finished headline first.
  const [live, setLive] = useState(false);
  /** The draft's words are on the sheet. */
  const [editing, setEditing] = useState(false);
  const [running, setRunning] = useState(false);
  const [binned, setBinned] = useState<number[]>([]);
  const [marked, setMarked] = useState<number | null>(null);
  /** In the air: its words leave a gap in the sentence until it lands. */
  const [lifted, setLifted] = useState<number | null>(null);
  const [landed, setLanded] = useState(0);
  const [signed, setSigned] = useState(false);

  /** Stops whatever is playing, wherever it has got to. */
  const halt = useCallback(() => {
    const current = take.current;
    take.current = null;
    if (!current) return;
    current.stopped = true;
    current.animations.forEach((animation) => animation.cancel());
    current.ghosts.forEach((ghost) => ghost.remove());
    if (sheet.current) sheet.current.style.height = "";
  }, []);

  /** Straight to the finished headline: the same page the server sent. */
  const settle = useCallback(() => {
    halt();
    street.current?.lid(false);
    street.current?.cue(null);
    setEditing(false);
    setRunning(false);
    setBinned([]);
    setMarked(null);
    setLifted(null);
    setLanded(0);
    setSigned(false);
  }, [halt]);

  /** What is left of the draft grows from its size to the headline's. */
  const grow = useCallback(async (current: Take) => {
    const words = heading.current;
    const box = sheet.current;
    if (!words || !box) {
      setEditing(false);
      return;
    }
    const read = () => {
      const style = getComputedStyle(words);
      return {
        fontSize: style.fontSize,
        lineHeight: style.lineHeight,
        letterSpacing: style.letterSpacing,
      };
    };
    const from = read();
    // On the way between the two sizes the words can wrap onto more lines than
    // either, so the sheet is held at its height until they have settled.
    box.style.height = `${box.offsetHeight}px`;
    flushSync(() => setEditing(false));
    const to = read();
    if (typeof words.animate === "function") {
      const growing = words.animate([from, to], {
        duration: GROW,
        easing: "steps(6, end)",
      });
      current.animations.add(growing);
      try {
        await growing.finished;
      } catch {
        // Skipped.
      }
    }
    box.style.height = "";
  }, []);

  const play = useCallback(async () => {
    if (isStill()) return;
    played = true;
    halt();
    const current: Take = {
      stopped: false,
      ghosts: new Set(),
      animations: new Set(),
    };
    take.current = current;
    const going = () => take.current === current;

    setEditing(true);
    setRunning(true);
    setBinned([]);
    setMarked(null);
    setLanded(0);
    setSigned(false);
    street.current?.cue("scanning");
    await wait(READ);

    for (const index of lumps) {
      if (!going()) return;
      setMarked(index);
      await wait(MARK);
      if (!going()) return;
      const piece = pieces.current.get(index);
      const mouth = street.current?.binMouth() ?? null;
      const flight = piece && mouth ? fly(piece, mouth, current) : null;
      setMarked(null);
      setLifted(index);
      street.current?.lid(true);
      await flight;
      if (!going()) return;
      // The sentence closes up as the lump lands.
      setLifted(null);
      setBinned((gone) => [...gone, index]);
      setLanded((count) => count + 1);
      street.current?.lid(false);
      await wait(GAP);
    }
    if (!going()) return;

    await grow(current);
    if (!going()) return;
    setRunning(false);
    setSigned(true);
    street.current?.cue("happy");
    street.current?.say(
      "crab",
      `${COUNT[lumps.length] ?? lumps.length} lumps of fluff. It grows back, you know. Like weeds.`,
    );
    await wait(SIGNED);
    if (!going()) return;
    take.current = null;
    setSigned(false);
    street.current?.cue(null);
  }, [lumps, halt, grow]);

  // Plays if the hero is on screen when the page opens, and finishes at once
  // if it is scrolled away from while playing.
  useEffect(() => {
    const node = sheet.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    let first = true;
    const watch = new IntersectionObserver(
      ([entry]) => {
        const seen = entry.intersectionRatio >= 0.5;
        if (first) {
          first = false;
          setLive(true);
          if (!played && seen && !isStill()) void play();
          played = true;
        } else if (!seen && take.current) {
          settle();
        }
      },
      { threshold: [0, 0.5] },
    );
    watch.observe(node);
    return () => watch.disconnect();
  }, [play, settle]);

  // Any key finishes it, except the ones that only modify another.
  useEffect(() => {
    if (!running) return;
    const skip = (event: KeyboardEvent) => {
      if (SKIP_KEYS.has(event.key)) return;
      // The button's own Enter or Space is its click, which does the same.
      if (event.target === button.current) return;
      settle();
    };
    window.addEventListener("keydown", skip);
    return () => window.removeEventListener("keydown", skip);
  }, [running, settle]);

  useEffect(() => halt, [halt]);

  return (
    <div className="grid grid-cols-[24px_minmax(0,1fr)_24px] lg:grid-cols-[minmax(24px,1fr)_minmax(0,716px)_56px_340px_minmax(24px,1fr)]">
      <div
        ref={sheet}
        data-hero-sheet
        data-live={live || undefined}
        className="relative col-start-2 row-start-1 grid"
      >
        {/* On a phone the draft's last lines may run into the street's
            headroom, which is empty while it plays (see globals.css), so the
            finished headline is not left above a gap the draft's length. */}
        <div
          aria-hidden="true"
          data-text={whole}
          data-draft-sizer
          className={cn(DRAFT, SIZER)}
        />
        <div
          aria-hidden="true"
          data-text={headline}
          className={cn(HEADLINE, SIZER)}
        />
        <h1
          ref={heading}
          id="hero-heading"
          data-drafting={editing || undefined}
          className={cn(
            editing ? DRAFT : HEADLINE,
            "col-start-1 row-start-1 self-start",
          )}
        >
          {draft.map((piece, index) =>
            !piece.fluff ? (
              <Fragment key={index}>{piece.text}</Fragment>
            ) : editing && !binned.includes(index) ? (
              // Not part of the heading as it is read: it is about to go.
              <span
                key={index}
                aria-hidden="true"
                data-fluff
                ref={(node) => {
                  if (node) pieces.current.set(index, node);
                  else pieces.current.delete(index);
                }}
                className={cn(
                  marked === index && "bg-hivis text-on-hivis",
                  lifted === index && "invisible",
                )}
              >
                {piece.text}
              </span>
            ) : null,
          )}
        </h1>

        {(editing || signed) && (
          <p
            aria-hidden="true"
            className="font-pixel absolute bottom-full left-0 mb-3 flex items-center gap-3 text-[13px]/none"
          >
            <span className="bg-ink text-paper px-2.5 py-2">
              {signed ? "Second draft" : "First draft"}
            </span>
            <span>In the bin: {landed}</span>
          </p>
        )}
        {signed && (
          <span
            aria-hidden="true"
            className="border-stamp text-stamp bg-card font-code animate-thump absolute right-0 bottom-1 rotate-[-7deg] border-3 px-3 py-1.5 text-[15px]/tight font-semibold tracking-[0.08em] uppercase"
          >
            Signed off
          </span>
        )}
      </div>

      <div className="col-start-2 row-start-3 mt-9 lg:col-start-4 lg:row-start-1 lg:mt-0 lg:self-end">
        {children}
      </div>

      <div className="col-span-full row-start-2">
        <Street ref={street} snag={snag} binMan={binMan} hush={running}>
          <button
            ref={button}
            type="button"
            onClick={running ? settle : () => void play()}
            className="font-pixel ml-auto grid min-h-11 cursor-pointer items-center px-1 text-right text-[13px]/none underline underline-offset-4 motion-reduce:hidden"
          >
            {/* Both labels take the same room, the one not in use unseen, so
                the caption does not rewrap when one becomes the other. */}
            <span
              className={cn("col-start-1 row-start-1", !running && "invisible")}
              aria-hidden={!running || undefined}
            >
              Skip
            </span>
            <span
              className={cn("col-start-1 row-start-1", running && "invisible")}
              aria-hidden={running || undefined}
            >
              Play it again
              <span className="sr-only">: the crab edits my first draft</span>
            </span>
          </button>
        </Street>
      </div>
    </div>
  );
}
