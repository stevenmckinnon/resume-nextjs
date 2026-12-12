"use client";

import { MotionConfig } from "framer-motion";

/**
 * Makes `prefers-reduced-motion` reach Framer Motion, for the one page that
 * uses it (the Log Dumper page).
 *
 * The reduced-motion block in globals.css only shortens CSS transitions and
 * animations. Framer Motion uses neither: it writes inline styles on every
 * frame from its own loop. `reducedMotion="user"` turns off its transform and
 * layout animation and leaves opacity, so content still appears.
 */
export const MotionProvider = ({ children }: { children: React.ReactNode }) => (
  <MotionConfig reducedMotion="user">{children}</MotionConfig>
);
