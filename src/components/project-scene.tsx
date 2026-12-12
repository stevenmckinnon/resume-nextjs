"use client";

import { cn } from "@/lib/utils";
import type { Project } from "@/types/resume";
import { useReducedMotion } from "framer-motion";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

type SceneName = NonNullable<Project["scene"]>;

/**
 * Each scene is its own chunk, and none of them is on the server: a scene is
 * a few hundred lines of product chrome that nobody needs until the tile is
 * nearly in view, and its poster image is already there to stand in.
 */
const SCENES: Record<SceneName, ReturnType<typeof dynamic>> = {
  dashbar: dynamic(() => import("@/components/scenes/dashbar-scene"), { ssr: false }),
  "bin-man": dynamic(() => import("@/components/scenes/bin-man-scene"), { ssr: false }),
  snag: dynamic(() => import("@/components/scenes/snag-scene"), { ssr: false }),
};

/** How far ahead of the viewport a scene starts to load. */
const LEAD = "600px";

/**
 * A product's own demo, playing where its screenshot would be. It lies over
 * the poster image, which stays underneath as the fallback: before the scene
 * arrives, without JavaScript, and for anyone who asked for less motion, the
 * tile is exactly the still it always was.
 *
 * A scene rests on a finished frame, plays while the pointer is over it, and
 * plays once by itself on a screen that has no hover.
 */
export const ProjectScene = ({
  scene,
  className,
}: {
  scene: SceneName;
  className?: string;
}) => {
  const box = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = box.current;
    // Without the observer there is no cheap way to know when to load, and
    // the poster is a fine thing to be left with.
    if (!element || near || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: LEAD },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [near]);

  const Scene = SCENES[scene];

  return (
    <div
      ref={box}
      data-scene={scene}
      aria-hidden="true"
      // The fade is on the scene, so it starts when the scene arrives and
      // not when it was asked for.
      className={cn(
        "absolute inset-0 *:animate-in *:fade-in *:duration-300",
        className,
      )}
    >
      {near && !reduced && <Scene />}
    </div>
  );
};
