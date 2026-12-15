import { useSyncExternalStore } from "react";
import { glasgowNow, sceneFor, type GlasgowNow, type Scene } from "./glasgow";
import {
  SCENE_KEY,
  SCENE_PAPER,
  SCENE_SCRIPT,
  type PageScene,
} from "./scene-script";

/**
 * Which half of Steve's week the whole page shows: the day job on warm paper,
 * or the evenings at night. One store for the page, so the street, its switch
 * and the colours always agree.
 *
 * On the server it is `null` and the page is drawn as day, because the page is
 * prerendered at some other hour. In the browser it is the visitor's choice if
 * they made one, otherwise what Glasgow's clock says: evenings whenever Steve
 * is probably behind a camera rather than at his desk.
 */
export { SCENE_KEY, SCENE_PAPER, SCENE_SCRIPT, type PageScene };

const isScene = (value: unknown): value is PageScene =>
  value === "day" || value === "evenings";

/** What the clock says the page should be. */
export const clockScene = (now: GlasgowNow): PageScene =>
  sceneFor(now).job === "camera" ? "evenings" : "day";

const DAYTIME: Scene = { sky: "day", job: "desk", asleep: false };
const EVENING: Scene = { sky: "night", job: "camera", asleep: false };

/**
 * What the street shows for the page's scene. A choice is drawn as chosen: at
 * the desk by day, behind the camera at night. Following the clock, it is
 * whatever Steve is doing at this hour, under the page's sky, so the street
 * is never day on a night page.
 */
export function streetScene(
  page: PageScene | null,
  choice: PageScene | null,
  now: GlasgowNow | null,
): Scene {
  if (!page) return DAYTIME;
  if (choice) return choice === "day" ? DAYTIME : EVENING;
  const byTheClock = now ? sceneFor(now) : DAYTIME;
  return { ...byTheClock, sky: page === "evenings" ? "night" : "day" };
}

// Read once per visit, the first time anything asks, and only in the browser.
let clock: GlasgowNow | null = null;
/** `undefined` until storage has been read. */
let chosen: PageScene | null | undefined;
const listeners = new Set<() => void>();

export const readClock = (): GlasgowNow => (clock ??= glasgowNow(new Date()));

/** The visitor's choice, if they made one, on this visit or an earlier one. */
export const readChoice = (): PageScene | null => {
  if (chosen === undefined) {
    try {
      const stored = window.localStorage.getItem(SCENE_KEY);
      chosen = isScene(stored) ? stored : null;
    } catch {
      chosen = null;
    }
  }
  return chosen;
};

export const readScene = (): PageScene =>
  readChoice() ?? clockScene(readClock());

/**
 * Shows this scene. It is remembered for later visits only while it differs
 * from what the clock says: picking the scene the clock would have shown
 * anyway goes back to following the clock. `null` follows the clock now.
 */
export function chooseScene(next: PageScene | null) {
  chosen = next;
  try {
    if (next && next !== clockScene(readClock())) {
      window.localStorage.setItem(SCENE_KEY, next);
    } else {
      window.localStorage.removeItem(SCENE_KEY);
    }
  } catch {
    // Private mode or storage switched off: it lasts this visit only.
  }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const never = () => () => {};
const onServer = () => null;

/** The page's scene: `null` on the server and on the first client render. */
export const useScene = (): PageScene | null =>
  useSyncExternalStore(subscribe, readScene, onServer);

/** The visitor's choice, or `null` while following the clock (and on the server). */
export const useChoice = (): PageScene | null =>
  useSyncExternalStore(subscribe, readChoice, onServer);

/** Glasgow's day and hour, read once a visit: `null` on the server and on the first client render. */
export const useGlasgow = (): GlasgowNow | null =>
  useSyncExternalStore(never, readClock, onServer);

/** Forgets the clock and the choice, so a test can start again. */
export function resetSceneForTests() {
  clock = null;
  chosen = undefined;
  listeners.clear();
}

/** Sets the clock a test wants, in place of the real one. */
export function setClockForTests(now: GlasgowNow) {
  clock = now;
}
