"use client";

import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Mark = {
  left: number;
  top: number;
  width: number;
  height: number;
  label: string;
};

/**
 * What the label on a marked element says. `data-measure="box"` is a picture,
 * so its size; anything else names the type token the text is set in, and the
 * size and line height are whatever the browser worked out.
 */
export const labelFor = (
  kind: string,
  box: { width: number; height: number },
  style: { fontSize: string; lineHeight: string },
) =>
  kind === "box"
    ? `${Math.round(box.width)} × ${Math.round(box.height)}`
    : `${kind} ${Math.round(parseFloat(style.fontSize))}/${Math.round(parseFloat(style.lineHeight))}`;

const read = (): Mark[] =>
  Array.from(document.querySelectorAll<HTMLElement>("[data-measure]"))
    .map((element) => {
      const box = element.getBoundingClientRect();
      return {
        left: box.left + window.scrollX,
        top: box.top + window.scrollY,
        width: box.width,
        height: box.height,
        label: labelFor(
          element.dataset.measure ?? "",
          box,
          getComputedStyle(element),
        ),
      };
    })
    // Not laid out: behind a closed disclosure, or hidden at this width.
    .filter((mark) => mark.width > 0 && mark.height > 0);

/**
 * The button that labels the page with its own measurements. Everything it
 * shows is read from the page as it stands, never written down, so it cannot
 * go out of date. The marks lie over the page and take no clicks.
 */
export const Measurements = ({ className }: { className?: string }) => {
  const [on, setOn] = useState(false);
  const [marks, setMarks] = useState<Mark[]>([]);
  const pathname = usePathname();

  useEffect(() => {
    if (!on) return;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setMarks(read()));
    };
    measure();
    // The page changes height when a role is opened, a font arrives or the
    // window is resized, and the marks move with it.
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(measure);
    observer?.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [on, pathname]);

  return (
    <>
      <button
        type="button"
        data-needs-js
        aria-pressed={on}
        onClick={() => setOn((was) => !was)}
        className={cn(
          "border-ink hover:border-measure hover:text-measure aria-pressed:border-measure aria-pressed:text-measure flex min-h-11 cursor-pointer items-center gap-2.5 border px-3.5 py-2 text-left text-[15px]/tight",
          className,
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            // Red only once it is measuring: an empty red box reads as an error.
            "size-3 flex-none border border-current",
            on && "bg-measure",
          )}
        />
        Show the measurements
      </button>
      {on &&
        createPortal(
          <div
            aria-hidden="true"
            data-marks
            className="pointer-events-none absolute inset-0 z-40 overflow-clip"
          >
            {marks.map((mark, index) => (
              <div
                key={index}
                className="outline-measure/60 bg-measure/5 absolute outline-1"
                style={{
                  left: mark.left,
                  top: mark.top,
                  width: mark.width,
                  height: mark.height,
                }}
              >
                <span className="bg-measure absolute bottom-full left-0 px-1.5 py-px text-[13px]/[1.35] font-medium whitespace-nowrap text-white">
                  {mark.label}
                </span>
              </div>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
};

/**
 * A dimension line across the top of whatever it is put in, with the width it
 * is drawn at. The number waits for the browser, so the server sends the line
 * without one; it is out of the flow, so nothing moves when it arrives.
 */
export const WidthLine = ({ className }: { className?: string }) => {
  const line = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number | null>(null);

  useEffect(() => {
    const element = line.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() =>
      setWidth(Math.round(element.getBoundingClientRect().width)),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <span
      ref={line}
      aria-hidden="true"
      className={cn(
        "text-measure border-measure before:bg-measure after:bg-measure pointer-events-none absolute inset-x-0 block h-0 border-t text-center font-sans text-[13px]/none font-medium tracking-normal before:absolute before:-top-1.5 before:left-0 before:h-[11px] before:w-px after:absolute after:-top-1.5 after:right-0 after:h-[11px] after:w-px",
        className,
      )}
    >
      {width !== null && (
        <span className="bg-paper relative top-[-7px] px-2">{width} px</span>
      )}
    </span>
  );
};
