"use client";

import {
  readChoice,
  SCENE_PAPER,
  useScene,
  type PageScene,
} from "@/lib/scene";
import { useLayoutEffect } from "react";

/** How long the colours take to change, plus a little; see globals.css. */
const FADE = 400;
let fading: number | undefined;

/** Puts the scene on `<html>`, fading the colours if it is a change. */
function show(scene: PageScene) {
  const root = document.documentElement;
  const was = root.dataset.scene ?? "day";
  if (was !== scene) {
    root.dataset.sceneFade = "";
    window.clearTimeout(fading);
    fading = window.setTimeout(() => {
      delete root.dataset.sceneFade;
    }, FADE);
  }
  root.dataset.scene = scene;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", SCENE_PAPER[scene]);
}

/**
 * Keeps `data-scene` on `<html>` in step with the page's scene, on every page.
 * The script in the layout's `<head>` has already set it for a visitor who
 * chose a scene before; this follows the clock for everyone else once the page
 * has loaded, and every choice after that.
 */
export function SceneKeeper() {
  const scene = useScene();
  useLayoutEffect(() => {
    // On the first render the store says nothing, as on the server. The stored
    // choice, as the head script read it, is put back: in development React
    // clears attributes on <html> when Strict Mode remounts.
    const next = scene ?? readChoice();
    if (next) show(next);
  }, [scene]);
  return null;
}
