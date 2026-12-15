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
const MARK = 200;
/** A marked lump screws itself up into a ball where it stands... */
const CRUMPLE = 150;
/** ...and the ball is thrown at the bin. */
const THROW = 380;
const FLIGHT = CRUMPLE + THROW;
/** The sentence closes over the gap while the ball is in the air. */
const CLOSE = 320;
/** After a lump lands, before the next is marked. */
const GAP = 40;
/** What is left gathers into the headline: how long, and the gap between words. */
const GATHER = 480;
const STAGGER = 30;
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
 * A copy of a lump that screws itself up and is thrown into the bin on the
 * street. Placed on the page, not the screen, so it still lands in the bin if
 * the reader scrolls while it is in the air.
 *
 * Three boxes, one move each, all transforms: the outer one goes across at an
 * even pace, the middle one goes up and comes down, which between them is the
 * arc of a throw, and the inner one crumples and spins.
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
    willChange: "transform",
  });
  const lift = document.createElement("span");
  const ball = document.createElement("span");
  lift.style.display = ball.style.display = "block";
  lift.style.willChange = ball.style.willChange = "transform";
  const ink = document.createElement("span");
  ink.className = "bg-hivis box-decoration-clone";
  ink.textContent = piece.textContent ?? "";
  ball.appendChild(ink);
  lift.appendChild(ball);
  ghost.appendChild(lift);
  document.body.appendChild(ghost);
  take.ghosts.add(ghost);
  const dx = mouth.left + mouth.width / 2 - (all.left + all.width / 2);
  const dy = mouth.top + mouth.height / 2 - (all.top + all.height / 2);
  if (typeof ghost.animate === "function") {
    const crumpled = CRUMPLE / FLIGHT;
    // A thrown thing: across at an even pace, up and down as gravity has it,
    // so it is at the top of its arc sooner the further it has to fall.
    const rise = 56 + Math.abs(dx) * 0.08;
    const up = Math.sqrt(rise);
    const down = Math.sqrt(rise + Math.max(0, dy));
    const top = crumpled + (1 - crumpled) * (up / (up + down));
    const size = Math.max(14, parseFloat(type.fontSize) * 0.6);
    const sx = size / Math.max(all.width, size);
    const sy = size / Math.max(all.height, size);
    const timing = { duration: FLIGHT, fill: "forwards" as const };
    const moves = [
      ghost.animate(
        [
          { transform: "translateX(0)", offset: 0 },
          {
            transform: "translateX(0)",
            offset: crumpled,
            easing: "linear",
          },
          { transform: `translateX(${dx}px)`, offset: 1 },
        ],
        timing,
      ),
      lift.animate(
        [
          { transform: "translateY(0)", offset: 0 },
          {
            transform: "translateY(0)",
            offset: crumpled,
            easing: "cubic-bezier(0.33, 0.67, 0.67, 1)",
          },
          {
            transform: `translateY(${-rise}px)`,
            offset: top,
            easing: "cubic-bezier(0.33, 0, 0.67, 0.33)",
          },
          { transform: `translateY(${dy}px)`, offset: 1 },
        ],
        timing,
      ),
      ball.animate(
        [
          {
            transform: "rotate(0deg) scale(1, 1)",
            opacity: 1,
            offset: 0,
            easing: "cubic-bezier(0.5, 0, 0.8, 0.3)",
          },
          {
            transform: `rotate(-10deg) scale(${sx}, ${sy})`,
            opacity: 1,
            offset: crumpled,
            easing: "linear",
          },
          {
            transform: `rotate(250deg) scale(${sx}, ${sy})`,
            opacity: 1,
            offset: 0.93,
          },
          {
            transform: `rotate(280deg) scale(${sx * 0.5}, ${sy * 0.5})`,
            opacity: 0,
            offset: 1,
          },
        ],
        timing,
      ),
    ];
    moves.forEach((move) => take.animations.add(move));
    try {
      await Promise.all(moves.map((move) => move.finished));
    } catch {
      // Skipped mid-flight.
    }
  }
  ghost.remove();
  take.ghosts.delete(ghost);
}

type Word = { node: Node; at: number; text: string; box: DOMRect };

/**
 * Where each word of the heading is on the page, in reading order. A hyphen
 * ends a word, since a line can break after one.
 */
function wordsOf(heading: HTMLElement) {
  const found: Word[] = [];
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    for (const match of (node.textContent ?? "").matchAll(/[^\s-]+-*|-+/g)) {
      const range = document.createRange();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      found.push({
        node,
        at: match.index,
        text: match[0],
        box: range.getBoundingClientRect(),
      });
    }
  }
  return found;
}

const SETTLE = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * Makes a change to the heading and takes its words from where they were to
 * where the change puts them, instead of letting them jump. Copies of the
 * words do the moving, by transform and opacity alone, while the real heading
 * waits unseen in its new layout. A word that stays on its line slides along
 * it, growing if the change made the type bigger. One that changes line fades
 * out where it was and in where it is now, since words flying across each
 * other is a mess; with `gather` those arrive one after another. A word the
 * change takes out of the heading has no copy.
 */
async function carry(
  heading: HTMLElement,
  change: () => void,
  take: Take,
  duration: number,
  gather = false,
) {
  if (typeof heading.animate !== "function") {
    change();
    return;
  }
  const was = wordsOf(heading);
  const before = getComputedStyle(heading);
  const old = {
    fontSize: before.fontSize,
    letterSpacing: before.letterSpacing,
  };
  flushSync(change);
  const type = getComputedStyle(heading);
  const scale = parseFloat(old.fontSize) / parseFloat(type.fontSize);
  const copies: HTMLElement[] = [];
  const moves: Animation[] = [];
  const copyOf = (
    text: string,
    box: DOMRect,
    size: { fontSize: string; letterSpacing: string } = type,
  ) => {
    const copy = document.createElement("span");
    copy.setAttribute("aria-hidden", "true");
    copy.className = "text-ink pointer-events-none absolute z-20";
    copy.textContent = text;
    Object.assign(copy.style, {
      left: `${box.left + window.scrollX}px`,
      top: `${box.top + window.scrollY}px`,
      height: `${box.height}px`,
      lineHeight: `${box.height}px`,
      whiteSpace: "nowrap",
      fontFamily: type.fontFamily,
      fontSize: size.fontSize,
      fontWeight: type.fontWeight,
      letterSpacing: size.letterSpacing,
      transformOrigin: "0 0",
      willChange: "transform, opacity",
    });
    document.body.appendChild(copy);
    take.ghosts.add(copy);
    copies.push(copy);
    return copy;
  };
  const run = (
    copy: HTMLElement,
    frames: Keyframe[],
    timing: KeyframeAnimationOptions,
  ) => {
    const move = copy.animate(frames, { fill: "both", ...timing });
    take.animations.add(move);
    moves.push(move);
  };
  wordsOf(heading).forEach(({ node, at, text, box }, index) => {
    const from = was.find((word) => word.node === node && word.at === at);
    if (!from) return;
    const dx = from.box.left - box.left;
    const dy = from.box.top - box.top;
    const lines =
      from.box.top + from.box.height / 2 - (box.top + box.height / 2);
    if (Math.abs(lines) < box.height * 0.5) {
      run(
        copyOf(text, box),
        [
          { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
          { transform: "translate(0, 0) scale(1)" },
        ],
        { duration, easing: SETTLE },
      );
    } else {
      // Off the end of one line and onto another.
      const nudge = box.height * 0.18 * Math.sign(lines);
      run(
        copyOf(text, from.box, old),
        [
          { opacity: 1, transform: "translateY(0)" },
          { opacity: 0, transform: `translateY(${-nudge * scale}px)` },
        ],
        // Gone before the other arrives, so the two are never read at once.
        { duration: duration * (gather ? 0.3 : 0.4), easing: "ease-in" },
      );
      run(
        copyOf(text, box),
        [
          {
            opacity: 0,
            transform: `translateY(${nudge}px) scale(${gather ? 0.9 : 1})`,
          },
          { opacity: 1, transform: "translateY(0) scale(1)" },
        ],
        {
          duration: duration * 0.55,
          delay: duration * 0.45 + (gather ? index * STAGGER : 0),
          easing: SETTLE,
        },
      );
    }
  });
  heading.style.visibility = "hidden";
  try {
    await Promise.all(moves.map((move) => move.finished));
  } catch {
    // Skipped: halt() has cleared up.
    return;
  }
  heading.style.visibility = "";
  copies.forEach((copy) => {
    copy.remove();
    take.ghosts.delete(copy);
  });
  moves.forEach((move) => take.animations.delete(move));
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
    if (heading.current) heading.current.style.visibility = "";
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

  /**
   * What is left of the draft gathers into the headline: each word is carried
   * to its place in the headline and grows on the way.
   */
  const grow = useCallback(async (current: Take) => {
    if (!heading.current) {
      setEditing(false);
      return;
    }
    await carry(
      heading.current,
      () => setEditing(false),
      current,
      GATHER,
      true,
    );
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
      // It screws itself up where it stands, and the sentence closes over the
      // gap while it is in the air.
      if (flight) await wait(CRUMPLE);
      if (!going()) return;
      const close = () => {
        setLifted(null);
        setBinned((gone) => [...gone, index]);
      };
      if (heading.current) await carry(heading.current, close, current, CLOSE);
      else close();
      await flight;
      if (!going()) return;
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
        // While the draft plays it sits over the street, whose headroom
        // its tail runs into on a phone; after, a tall bubble may rise over it.
        className={cn(
          "relative col-start-2 row-start-1 grid",
          editing && "z-10",
        )}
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
              {/* Short on a phone, so it stays on the switch's row. */}
              <span className="sm:hidden">Replay</span>
              <span className="max-sm:hidden">Play it again</span>
              <span className="sr-only">: the crab edits my first draft</span>
            </span>
          </button>
        </Street>
      </div>
    </div>
  );
}
