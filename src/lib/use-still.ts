import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

const isStill = () =>
  typeof window.matchMedia === "function" && window.matchMedia(QUERY).matches;

const subscribe = (changed: () => void) => {
  if (typeof window.matchMedia !== "function") return () => {};
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

/**
 * Whether the visitor asked for less motion. False on the server and on the
 * first render in the browser, so it must not decide what that render draws.
 */
export const useStill = () =>
  useSyncExternalStore(subscribe, isStill, () => false);
