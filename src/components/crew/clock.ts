/**
 * The crew's clock: eight ticks a second, the rate both apps draw their sprites
 * at. One timer serves every sprite on the page. It stops when nothing is
 * listening, when the tab is hidden, and for anyone who asked for less motion,
 * who gets each sprite's still frame instead.
 */

type Listener = (tick: number) => void;

export const TICKS_PER_SECOND = 8;
/** The frame a sprite holds when it may not move. */
export const STILL_TICK = 12;

const listeners = new Set<Listener>();
let tick = 0;
let timer = 0;
let wired = false;

const motionQuery = () =>
  typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;
// The one that is listened to is held here: a query nothing refers to can be
// collected, and its listener with it.
let watched: MediaQueryList | null = null;

/** True when the visitor asked for less motion: draw the still frame. */
export const isStill = () => motionQuery()?.matches ?? false;

export const currentTick = () => tick;

function pace() {
  window.clearInterval(timer);
  timer = 0;
  if (listeners.size === 0 || document.hidden || isStill()) return;
  timer = window.setInterval(() => {
    tick += 1;
    listeners.forEach((listener) => listener(tick));
  }, 1000 / TICKS_PER_SECOND);
}

/** Calls `listener` on every tick. Returns the way to stop. */
export function onTick(listener: Listener): () => void {
  listeners.add(listener);
  if (!wired) {
    wired = true;
    document.addEventListener("visibilitychange", pace);
    // A changed preference redraws everything once, so a sprite caught
    // mid-step settles on its still frame.
    watched = motionQuery();
    watched?.addEventListener?.("change", () => {
      pace();
      listeners.forEach((each) => each(tick));
    });
  }
  pace();
  return () => {
    listeners.delete(listener);
    pace();
  };
}
