"use client";

import { crabGreeting, greeting, type Link } from "@/lib/glasgow";
import {
  chooseScene,
  streetScene,
  useChoice,
  useGlasgow,
  useScene,
} from "@/lib/scene";
import { cn } from "@/lib/utils";
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useId,
  type ReactNode,
  type Ref,
} from "react";
import { currentTick, isStill, onTick } from "./clock";
import type { CrabMood } from "./paint";
import {
  STREET_ROWS,
  binMouth,
  drawStreet,
  layoutStreet,
  newCast,
  stepCrab,
  stepSnail,
  type Box,
  type StreetLayout,
  type Who,
} from "./street-art";

type Line = { who: Who; text: string; link?: Link };

/** A place on the page, in CSS pixels from the top left of the viewport. */
export type Spot = { left: number; top: number; width: number; height: number };

/**
 * What the hero's edit can ask of the street: where to throw a lump, the
 * crab's part in it, and a line for somebody to say afterwards.
 */
export type StreetHandle = {
  /** The mouth of the bin a lump is thrown into, or the crab if there is no bin. */
  binMouth(): Spot | null;
  /** The crab stands by the bins doing this, or goes back to his round with `null`. */
  cue(mood: CrabMood | null): void;
  /** The lid of that bin, up or down. */
  lid(open: boolean): void;
  say(who: Who, text: string): void;
};

const HELLO: Line = { who: "steve", text: "Hello. Have a look round." };
const DAY_JOB: Link = { label: "The day job", href: "#work" };

const CAST = ["steve", "snail", "crab"] as const;

const STEVE_LINES = [
  "I lead eight engineers. Twenty-plus applications ship on what we build.",
  "The snail checks screens. The crab empties bins. I made both.",
];

/**
 * The street across the top of the page. Steve stands outside the site office
 * doing whatever he is probably doing at this hour in Glasgow, with the snail
 * from Snag and the crab from Bin Man. Each of them says something when
 * clicked, and the switch shows the other half of his week.
 *
 * The canvas is a picture with a text alternative; the three buttons laid over
 * it and the speech bubble are ordinary elements, so it all works from the
 * keyboard and is read out.
 */
export function Street({
  snag,
  binMan,
  ref,
  hush = false,
  children,
}: {
  /** Where the snail and the crab send you. */
  snag: Link;
  binMan: Link;
  ref?: Ref<StreetHandle>;
  /** Nobody says anything: the bubble is hidden, though still placed. */
  hush?: boolean;
  /** More controls for the caption under the street, after the switch. */
  children?: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bubble = useRef<HTMLParagraphElement>(null);
  const steveHit = useRef<HTMLButtonElement>(null);
  const snailHit = useRef<HTMLButtonElement>(null);
  const crabHit = useRef<HTMLButtonElement>(null);

  const cast = useRef(newCast());
  const layout = useRef<StreetLayout | null>(null);
  const boxes = useRef<Record<Who, Box> | null>(null);
  const steveLine = useRef(0);

  // Glasgow's clock and the page's scene are read in the browser only, after
  // the page has loaded: the server rendered this page at some other hour, so
  // the first paint is the day and says a plain hello. The scene is the whole
  // page's (src/lib/scene.ts), so the street, the switch and the colours agree.
  const now = useGlasgow();
  const page = useScene();
  const choice = useChoice();
  const [said, setSaid] = useState<Line | null>(null);
  const scene = useMemo(
    () => streetScene(page, choice, now),
    [page, choice, now],
  );
  const line = useMemo(
    () =>
      said ?? (now ? { who: "steve" as const, text: greeting(now) } : HELLO),
    [said, now],
  );

  // What the drawing reads, since it runs on the clock and not on a render.
  const sceneNow = useRef(scene);
  const speaker = useRef(line.who);

  /** Puts the bubble over whoever is speaking, its tail above their head. */
  const placeBubble = useCallback(() => {
    const street = root.current;
    const sheet = canvas.current;
    const say = bubble.current;
    const stood = boxes.current;
    if (!street || !sheet || !say || !stood || !layout.current) return;
    const { cell, wide } = layout.current;
    const who = speaker.current;
    const [x, y, width] = stood[who];
    // On a narrow street the snail sits on the office roof, where anyone
    // else's bubble would land on him, so theirs starts to his right.
    const floor =
      !wide && who !== "snail"
        ? (stood.snail[0] + stood.snail[2]) * cell + 8
        : 12;
    // The bubble is as wide as its words, up to the room it has, and that room
    // depends on where it starts. So it is measured from the furthest left it
    // could go; moved right from there, it can only have more room than it
    // needs, never less.
    say.style.maxWidth = `${Math.min(340, street.clientWidth - floor - 18)}px`;
    say.style.left = `${floor}px`;
    const span = say.offsetWidth;
    const centre = (x + width / 2) * cell;
    const left = Math.max(
      floor,
      Math.min(centre - 46, street.clientWidth - span - 18),
    );
    // It sits above the speaker, or above anybody taller it would cover.
    let top = y;
    for (const other of CAST) {
      if (other === who) continue;
      const [theirX, theirY, theirWidth] = stood[other];
      const under =
        theirX * cell < left + span + 6 && (theirX + theirWidth) * cell > left;
      if (under && theirY < top) top = theirY;
    }
    say.style.left = `${left}px`;
    say.style.bottom = `${street.clientHeight - (sheet.offsetTop + top * cell) + 18}px`;
    say.style.setProperty(
      "--tail",
      `${Math.max(14, Math.min(centre - left - 6, span - 30))}px`,
    );
    // Until now it had nowhere to be, and was hidden.
    say.dataset.placed = "";
  }, []);

  /** Draws one frame and moves the buttons to where the three now stand. */
  const draw = useCallback(
    (tick: number) => {
      const sheet = canvas.current;
      const pen = sheet?.getContext("2d");
      if (!sheet || !pen || !layout.current) return;
      const { cell } = layout.current;
      boxes.current = drawStreet(pen, {
        layout: layout.current,
        cast: cast.current,
        scene: sceneNow.current,
        tick,
        still: isStill(),
      });
      const hits = {
        steve: steveHit.current,
        snail: snailHit.current,
        crab: crabHit.current,
      };
      for (const who of CAST) {
        const hit = hits[who];
        if (!hit) continue;
        const [x, y, width, height] = boxes.current[who];
        hit.style.left = `${x * cell}px`;
        hit.style.top = `${sheet.offsetTop + y * cell}px`;
        hit.style.width = `${width * cell}px`;
        hit.style.height = `${height * cell}px`;
      }
      // The snail and the crab walk about, so their bubble walks with them.
      if (speaker.current !== "steve") placeBubble();
    },
    [placeBubble],
  );

  useEffect(() => {
    const street = root.current;
    const sheet = canvas.current;
    if (!street || !sheet) return;
    const fit = () => {
      const next = layoutStreet(street.clientWidth, cast.current);
      layout.current = next;
      sheet.width = next.columns;
      sheet.height = STREET_ROWS;
      sheet.style.width = `${next.columns * next.cell}px`;
      sheet.style.height = `${STREET_ROWS * next.cell}px`;
      draw(currentTick());
      placeBubble();
    };
    fit();
    window.addEventListener("resize", fit);
    void document.fonts?.ready.then(placeBubble);
    const stop = onTick((tick) => {
      if (layout.current) {
        stepSnail(cast.current, layout.current, tick);
        stepCrab(cast.current, layout.current, tick);
      }
      draw(tick);
    });
    return () => {
      window.removeEventListener("resize", fit);
      stop();
    };
  }, [draw, placeBubble]);

  // A new scene or a new line is drawn straight away, not on the next tick.
  useLayoutEffect(() => {
    sceneNow.current = scene;
    speaker.current = line.who;
    draw(currentTick());
    placeBubble();
  }, [scene, line, draw, placeBubble]);

  useImperativeHandle(
    ref,
    () => ({
      binMouth() {
        const sheet = canvas.current;
        const placed = layout.current;
        if (!sheet || !placed) return null;
        const box = binMouth(placed) ?? boxes.current?.crab;
        if (!box) return null;
        const { left, top } = sheet.getBoundingClientRect();
        const { cell } = placed;
        return {
          left: left + box[0] * cell,
          top: top + box[1] * cell,
          width: box[2] * cell,
          height: box[3] * cell,
        };
      },
      cue(mood) {
        cast.current.crab.cue = mood;
      },
      lid(open) {
        cast.current.lid = open;
        draw(currentTick());
      },
      say(who, text) {
        const link = who === "crab" ? binMan : who === "snail" ? snag : DAY_JOB;
        setSaid({ who, text, link });
      },
    }),
    [binMan, snag, draw],
  );

  const askSteve = () => {
    cast.current.steve.waveUntil = currentTick() + 16;
    const lines = [now ? greeting(now) : HELLO.text, ...STEVE_LINES];
    steveLine.current = (steveLine.current + 1) % lines.length;
    setSaid({ who: "steve", text: lines[steveLine.current], link: DAY_JOB });
  };
  const askSnail = () => {
    if (layout.current?.wide) {
      const tick = currentTick();
      Object.assign(cast.current.snail, {
        mood: "looking",
        began: tick,
        until: tick + 40,
      });
    }
    setSaid({
      who: "snail",
      text: "Show me round and I'll tell you what I'd send back.",
      link: snag,
    });
  };
  const askCrab = () => {
    cast.current.crab.waveUntil = currentTick() + 24;
    setSaid({
      who: "crab",
      text: crabGreeting(now ?? { day: "Monday", hour: 12 }),
      link: binMan,
    });
  };
  const showDay = () => {
    chooseScene("day");
    setSaid({
      who: "steve",
      text: "Weekdays I'm at JPMorgan Chase: component libraries, developer tooling and AI tools.",
      link: DAY_JOB,
    });
  };
  const showEvening = () => {
    chooseScene("evenings");
    setSaid({
      who: "steve",
      text: "Evenings and weekends I'm on a broadcast camera for WWE and ICW. Live, no second take.",
      link: { label: "Evenings", href: "#evenings" },
    });
  };

  const night = scene.sky === "night";
  const hit = cn(
    "absolute cursor-pointer bg-transparent hover:outline-3 hover:outline-offset-2 hover:outline-dashed",
    // The page's blue focus ring is lost against the night sky.
    night
      ? "hover:outline-on-well focus-visible:outline-hivis"
      : "hover:outline-ink",
  );
  const picture = `A pixel street ${night ? "at night" : "in the daytime"}: a green site office, ${
    scene.asleep
      ? "with Steve asleep inside it"
      : scene.job === "camera"
        ? "Steve outside it with a broadcast camera on his shoulder"
        : "Steve outside it with a laptop"
  }, a snail in a site hat and a crab in a hi-vis vest.`;
  const label = useId();
  const mode =
    "font-pixel min-h-11 cursor-pointer px-3 py-2.5 text-[13px]/none aria-pressed:bg-ink aria-pressed:text-paper";

  return (
    // The headroom over the canvas, where a bubble can go, is set in
    // globals.css with the cell sizes, since it depends on them.
    <div data-street-frame className="mt-3">
      <div
        ref={root}
        data-street-root
        data-night={night || undefined}
        // Clipped across, for the canvas is wider than the street, but not
        // up: a tall bubble may rise above the headroom into the paper.
        className="@container relative overflow-x-clip"
      >
        <canvas
          ref={canvas}
          data-pixel
          data-street
          width={288}
          height={STREET_ROWS}
          role="img"
          aria-label={picture}
          className="block w-full"
        />

        <button
          ref={steveHit}
          type="button"
          data-needs-js
          onClick={askSteve}
          aria-label="Steve: what is he doing right now?"
          className={hit}
        />
        <button
          ref={snailHit}
          type="button"
          data-needs-js
          onClick={askSnail}
          aria-label="The snail from Snag"
          className={hit}
        />
        <button
          ref={crabHit}
          type="button"
          data-needs-js
          onClick={askCrab}
          aria-label="The crab from Bin Man"
          className={hit}
        />
        {/* After the three of them in the document, so that Tab goes on from
            whoever was asked to what they said. It has no place until the street
            is drawn, and stays hidden until it has one. */}
        <p
          ref={bubble}
          role="status"
          className={cn(
            hush && "invisible!",
            "bg-card shadow-lift after:bg-card invisible absolute z-3 max-w-[min(340px,calc(100%-24px))] px-3.5 py-3 text-[17px]/[1.35] font-semibold after:absolute after:-bottom-3 after:left-(--tail,40px) after:size-3 after:shadow-[3px_3px_0_0_var(--edge),-3px_0_0_0_var(--edge)] data-placed:visible",
          )}
        >
          {line.text}
          {line.link && (
            <>
              <br />
              <a
                href={line.link.href}
                className="bg-hivis text-on-hivis font-pixel shadow-px-2 mt-1.5 inline-block px-2 py-1 text-sm/tight no-underline"
              >
                {line.link.label}
              </a>
            </>
          )}
        </p>
      </div>
      {/* Under the street, as its caption: beside the hero's buttons it read as
          a third one of them. In the document it follows the three characters,
          which is the order it is met in. */}
      <div
        data-needs-js
        className="mx-auto flex w-full max-w-[1160px] flex-wrap items-center gap-3.5 px-6 pt-4"
      >
        <span
          id={label}
          // Read out, not shown, on a phone: the row has no room for it.
          className="font-pixel text-[13px]/none max-sm:sr-only"
        >
          Show me
        </span>
        <div
          role="group"
          aria-labelledby={label}
          className="bg-card shadow-px m-[3px] flex"
        >
          <button
            type="button"
            aria-pressed={scene.job === "desk"}
            onClick={showDay}
            className={mode}
          >
            Day job
          </button>
          <button
            type="button"
            aria-pressed={scene.job === "camera"}
            onClick={showEvening}
            className={cn(mode, "shadow-[-3px_0_0_0_var(--edge)]")}
          >
            Evenings
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
