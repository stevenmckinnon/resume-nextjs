import { useEffect, useState } from "react";
import { COLUMNS, FRAMES_PER_SECOND, ROWS, SETTLES, STILL_TICK, frame, runs, type Mood } from "./snail";

/**
 * The snail on the page: give him a mood and he acts it out at the sprite's own eight frames a second.
 * `still` holds him on the frame Snag's site shows when he can't move. The timer stops once a mood has
 * settled (pleased, found), so a scene at rest costs nothing.
 */
export function SnailSprite({ mood, still = false, className }: { mood: Mood; still?: boolean; className?: string }) {
  const [tick, setTick] = useState(STILL_TICK);
  // Which mood the tick was counted for. A tick left over from the mood before is never drawn.
  const [counted, setCounted] = useState<Mood | null>(null);

  useEffect(() => {
    if (still) return;
    const began = performance.now();
    const settles = SETTLES[mood] ?? Infinity;
    const step = () => {
      const now = Math.floor(((performance.now() - began) / 1000) * FRAMES_PER_SECOND);
      setCounted(mood);
      setTick(Math.min(now, settles));
      if (now >= settles) window.clearInterval(timer);
    };
    const timer = window.setInterval(step, 1000 / FRAMES_PER_SECOND);
    return () => window.clearInterval(timer);
  }, [mood, still]);

  const art = runs(frame(mood, still ? STILL_TICK : counted === mood ? tick : 0));
  return (
    <svg className={className} viewBox={`0 0 ${COLUMNS} ${ROWS}`} shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      {art.map((r) => <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.width} height={1} fill={r.fill} />)}
    </svg>
  );
}
