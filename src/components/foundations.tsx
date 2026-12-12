"use client";

import { type Facts, type Mark, type Survey, forgetContrast, readContrast, survey } from "@/lib/foundations";
import { useNumberKeysEnabled } from "@/lib/preferences";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

const ATTRIBUTE = "data-foundations";

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const isOn = () => document.documentElement.hasAttribute(ATTRIBUTE);

/** Whether the page is showing its drawing. */
export const useFoundations = () =>
  useSyncExternalStore(subscribe, isOn, () => false);

/**
 * A cut, not a fade: the mixer cuts between sources, and a key you can hold
 * has to answer on the frame it is pressed.
 *
 * Contrast is read first, while the page still has its real colours. The
 * drawing repaints all of them, so afterwards there would be nothing true left
 * to measure.
 */
export function setFoundations(on: boolean) {
  if (on === isOn()) return;
  if (on) readContrast();
  else forgetContrast();
  document.documentElement.toggleAttribute(ATTRIBUTE, on);
  listeners.forEach((listener) => listener());
}

/** Held this long, F is a peek that ends on release. Shorter is a switch. */
const PEEK_AFTER = 350;

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    target.matches(
      'input:not([type="range"], [type="radio"], [type="checkbox"]), textarea, select',
    ));

const px = (value: number) => `${Math.round(value)}px`;

const Marks = ({ marks }: { marks: Mark[] }) =>
  marks.map((mark, index) => {
    switch (mark.kind) {
      case "landmark":
        return (
          <span
            key={index}
            className="fx-landmark"
            data-label={mark.label}
            style={{ left: px(mark.box.x), top: px(mark.box.y), width: px(mark.box.width), height: px(mark.box.height) }}
          >
            <b>{mark.text}</b>
          </span>
        );
      case "image":
        return (
          <span
            key={index}
            className="fx-image"
            style={{ left: px(mark.box.x), top: px(mark.box.y), width: px(mark.box.width), height: px(mark.box.height) }}
          >
            <b>{mark.text}</b>
          </span>
        );
      case "tag":
        return (
          <span key={index} className="fx-tags" style={{ left: px(mark.x), top: px(mark.y) }}>
            {mark.text && <span className="fx-tag-type">{mark.text}</span>}
            {mark.note && <span className="fx-tag-contrast">{mark.note}</span>}
          </span>
        );
      case "tab":
        return (
          <span key={index} className="fx-tab" style={{ left: px(mark.x), top: px(mark.y) }}>
            {mark.order}
          </span>
        );
      case "gap":
        return (
          <span key={index} className="fx-gap" style={{ left: px(mark.x), top: px(mark.y), height: px(mark.height) }}>
            <b>{mark.height}</b>
          </span>
        );
      case "rule":
        return <span key={index} className="fx-rule" style={{ left: px(mark.x) }} />;
    }
  });

/** Term, detail, and whether the row is kept when the block is at its smallest. */
type Row = [term: string, detail: string, brief?: boolean];

const rows = (facts: Facts): Row[] => {
  const { viewport, column, typefaces, headings, tabStops, images } = facts;
  const imageParts = [
    images.described && `${images.described} described`,
    images.decorative && `${images.decorative} decorative`,
    images.missing && `${images.missing} with no alt`,
  ].filter(Boolean);
  return [
    ["Viewport", `${viewport.width} × ${viewport.height}, ${viewport.breakpoint}`, true],
    ...(column ? ([["Column", `${column.width} wide, ${column.margin} margins`, true]] as Row[]) : []),
    ["Type", typefaces.join(", ")],
    ["Landmarks", String(facts.landmarks)],
    ["Headings", `${headings.h1} h1, ${headings.h2} h2, ${headings.h3} h3`, true],
    ["Tab stops", tabStops.offScreen ? `${tabStops.total}, ${tabStops.offScreen} shown on focus` : String(tabStops.total), true],
    ["Images", `${images.total}: ${imageParts.join(", ")}`],
    ["Motion", facts.reducedMotion ? "reduced, as asked" : "full"],
  ];
};

const KEY = [
  ["fx-key-type", "Type"],
  ["fx-key-contrast", "Contrast"],
  ["fx-key-tab", "Tab order"],
  ["fx-key-gap", "Spacing"],
  ["fx-key-landmark", "Landmark"],
] as const;

/**
 * The page's drawing: its landmarks, type, contrast, tab order and spacing,
 * laid over the page itself. It proves the sentence in the hero on the page
 * the sentence is written on.
 *
 * Nothing here is typed in. `survey` reads every figure from the document, and
 * reads it again whenever the layout changes underneath.
 */
export const Foundations = () => {
  const on = useFoundations();
  const shortcuts = useNumberKeysEnabled();
  const { resolvedTheme } = useTheme();
  const layer = useRef<HTMLDivElement>(null);
  const [reading, setReading] = useState<Survey | null>(null);

  useLayoutEffect(() => {
    if (!on) return;
    let frame = 0;
    const measure = () => {
      const origin = layer.current?.getBoundingClientRect();
      if (origin) setReading(survey({ x: origin.left, y: origin.top }));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    // The body changes size when the page switches length, an image arrives or
    // a row opens. The window covers the widths that leave its height alone.
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("resize", schedule);
    document.fonts?.ready.then(schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [on]);

  // A contrast reading belongs to the theme it was taken in.
  const theme = useRef(resolvedTheme);
  useEffect(() => {
    if (theme.current !== resolvedTheme) setFoundations(false);
    theme.current = resolvedTheme;
  }, [resolvedTheme]);

  useEffect(() => {
    let pressedAt = 0;
    let peeking = false;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOn() && !document.querySelector('[role="dialog"]')) {
        setFoundations(false);
        return;
      }
      if (!shortcuts || event.key.toLowerCase() !== "f" || event.repeat) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target) || document.querySelector('[role="dialog"]')) return;
      peeking = !isOn();
      pressedAt = performance.now();
      if (peeking) setFoundations(true);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "f" || !pressedAt) return;
      const held = performance.now() - pressedAt;
      pressedAt = 0;
      // A tap while it was already showing puts it away. A tap from off leaves
      // it on. A hold was only ever a look.
      if (!peeking || held > PEEK_AFTER) setFoundations(false);
      peeking = false;
    };
    // Letting go of the key in another window never reaches keyup here.
    const onBlur = () => {
      if (pressedAt && peeking) setFoundations(false);
      pressedAt = 0;
      peeking = false;
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [shortcuts]);

  if (!on) return null;

  return (
    <div data-foundations-ui className="fx print:hidden">
      <div ref={layer} aria-hidden="true" className="fx-page">
        {reading && <Marks marks={reading.page} />}
      </div>
      <div aria-hidden="true" className="fx-chrome">
        {reading && <Marks marks={reading.chrome} />}
      </div>

      {reading && (
        <aside aria-label="Foundations" className="fx-block">
          <div className="fx-block-head">
            <p>Foundations</p>
            <button type="button" onClick={() => setFoundations(false)}>
              Hide
            </button>
          </div>
          <dl>
            {rows(reading.facts).map(([term, detail, brief]) => (
              <div key={term} data-brief={brief || undefined}>
                <dt>{term}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
          <ul aria-label="Key">
            {KEY.map(([swatch, label]) => (
              <li key={label}>
                <span aria-hidden="true" className={swatch} />
                {label}
              </li>
            ))}
          </ul>
          <p className="fx-block-foot">Measured from this page, just now.</p>
        </aside>
      )}
    </div>
  );
};

/**
 * A toggle button, where the length switch beside it is a pair of radios: this
 * one has an off state that needs no name.
 */
export const FoundationsToggle = ({ className }: { className?: string }) => {
  const on = useFoundations();
  const shortcuts = useNumberKeysEnabled();

  return (
    <button
      data-needs-js
      type="button"
      aria-pressed={on}
      aria-keyshortcuts={shortcuts ? "F" : undefined}
      onClick={() => setFoundations(!on)}
      className={cn(
        "focus-visible:outline-ring flex h-9 shrink-0 cursor-pointer items-center gap-1.5 text-sm font-semibold decoration-2 underline-offset-[6px] outline-offset-2 transition-colors focus-visible:outline-2",
        on ? "text-foreground underline" : "text-muted-foreground hover:text-foreground",
        className,
      )}
    >
      Foundations
      {shortcuts && (
        <kbd
          aria-hidden="true"
          className="text-muted-foreground bg-muted hidden size-5 items-center justify-center rounded-sm font-sans text-[0.8125rem] font-semibold xl:inline-flex"
        >
          F
        </kbd>
      )}
    </button>
  );
};

/** The same switch in words, for the colophon, where a phone can reach it. */
export const FoundationsButton = ({ className }: { className?: string }) => {
  const on = useFoundations();

  return (
    <button
      data-needs-js
      type="button"
      aria-pressed={on}
      onClick={() => setFoundations(!on)}
      className={cn(
        "text-foreground hover:text-primary-accent focus-visible:outline-ring w-fit cursor-pointer py-0.5 font-semibold underline decoration-2 underline-offset-[6px] outline-offset-2 transition-colors focus-visible:outline-2",
        className,
      )}
    >
      {on ? "Hide the foundations" : "Show the foundations"}
    </button>
  );
};
