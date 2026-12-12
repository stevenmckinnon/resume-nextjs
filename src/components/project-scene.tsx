"use client";

import { useStill } from "@/components/crew/use-still";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/resume";
import dynamic from "next/dynamic";
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from "react";

type SceneName = NonNullable<Project["scene"]>;

/** What a card can ask of the scene it holds. */
export type SceneHandle = { replay: () => void };

/**
 * Each scene is its own chunk, and none of them is on the server: a scene is
 * a few hundred lines of product chrome that nobody needs until the card is
 * nearly in view, and its poster image is already there to stand in.
 */
const SCENES: Record<SceneName, ReturnType<typeof dynamic>> = {
  dashbar: dynamic(() => import("@/components/scenes/dashbar-scene"), {
    ssr: false,
  }),
  "bin-man": dynamic(() => import("@/components/scenes/bin-man-scene"), {
    ssr: false,
  }),
  snag: dynamic(() => import("@/components/scenes/snag-scene"), { ssr: false }),
};

/** How far ahead of the viewport a scene starts to load. */
const LEAD = "600px";
/** Longer than any of the scripts, which run for about five seconds. */
const LET_GO_AFTER = 9000;

const canHover = () => window.matchMedia("(hover: hover)").matches;

/**
 * A product's own demo, playing where its screenshot would be. It lies over
 * the poster image, which stays underneath as the fallback: before the scene
 * arrives, without JavaScript, and for anyone who asked for less motion, the
 * card is exactly the still it always was.
 *
 * A scene rests on a finished frame, plays while the pointer is over it, and
 * plays once by itself on a screen that has no hover. With `autoplay` it also
 * plays once when it is first properly in view, and `replay` (through the ref)
 * plays it again from a button.
 *
 * The Stageshow kit is vendored unchanged and a hover stage starts on one
 * thing only, a pointer entering it. So playing it from here means telling it
 * a pointer came in, and afterwards that it left.
 */
export const ProjectScene = ({
  scene,
  className,
  autoplay = false,
  ref,
}: {
  scene: SceneName;
  className?: string;
  autoplay?: boolean;
  ref?: Ref<SceneHandle>;
}) => {
  const box = useRef<HTMLDivElement>(null);
  const reduced = useStill();
  const [near, setNear] = useState(false);
  // Counts replays on a touch screen, where the only way to play a stage that
  // has played its once is to mount it again.
  const [take, setTake] = useState(0);
  const pointerOver = useRef(false);
  const letGo = useRef(0);

  // The element the kit listens on for the pointer.
  const stage = () => box.current?.querySelector(".ss-fit") ?? null;

  const play = useCallback(() => {
    if (!canHover()) {
      setTake((n) => n + 1);
      return;
    }
    const target = stage();
    if (!target) return;
    window.clearTimeout(letGo.current);
    target.dispatchEvent(new PointerEvent("pointerleave"));
    requestAnimationFrame(() => {
      target.dispatchEvent(new PointerEvent("pointerenter"));
      // Let go afterwards, unless a real pointer is holding it, so the next
      // real hover starts it afresh.
      letGo.current = window.setTimeout(() => {
        if (!pointerOver.current)
          target.dispatchEvent(new PointerEvent("pointerleave"));
      }, LET_GO_AFTER);
    });
  }, []);

  useImperativeHandle(ref, () => ({ replay: play }), [play]);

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

  useEffect(() => {
    const element = box.current;
    // On a touch screen the stage plays itself when it is first seen.
    if (!autoplay || reduced || !element || !canHover()) return;
    if (typeof IntersectionObserver === "undefined") return;
    let timer = 0;
    let arriving: MutationObserver | null = null;
    const whenUp = () => {
      if (stage()) {
        timer = window.setTimeout(play, 80);
        return;
      }
      // The scene is a chunk that may still be on its way, and on a slow
      // connection it can be a while: wait for it to be put in the box.
      arriving = new MutationObserver(() => {
        if (!stage()) return;
        arriving?.disconnect();
        timer = window.setTimeout(play, 80);
      });
      arriving.observe(element, { childList: true, subtree: true });
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setNear(true);
        whenUp();
      },
      { threshold: 0.6 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      arriving?.disconnect();
      window.clearTimeout(timer);
    };
  }, [autoplay, reduced, play]);

  useEffect(() => () => window.clearTimeout(letGo.current), []);

  const Scene = SCENES[scene];

  return (
    <div
      ref={box}
      data-scene={scene}
      aria-hidden="true"
      onPointerEnter={() => {
        pointerOver.current = true;
        window.clearTimeout(letGo.current);
      }}
      onPointerLeave={() => {
        pointerOver.current = false;
      }}
      // The fade is on the scene, so it starts when the scene arrives and
      // not when it was asked for.
      className={cn(
        "*:animate-in *:fade-in absolute inset-0 *:duration-300",
        className,
      )}
    >
      {near && !reduced && <Scene key={take} />}
    </div>
  );
};
