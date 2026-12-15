/**
 * The parts of the page's scene the server needs: its names, its paper
 * colours and the script that sets it before the first paint. Kept apart from
 * the store in `scene.ts`, which uses React hooks, so the root layout (a server
 * component) can import them.
 */

/** Which half of Steve's week the whole page shows. */
export type PageScene = "day" | "evenings";

export const SCENE_KEY = "scene";

/** The paper colour of each scene, for `<meta name="theme-color">`. */
export const SCENE_PAPER: Record<PageScene, string> = {
  day: "#fff8e7",
  evenings: "#111942",
};

/**
 * Run in `<head>` before the first paint. It sets the scene only for a
 * returning visitor who chose one; everybody else is painted day and follows
 * the clock once the page has loaded.
 */
export const SCENE_SCRIPT = `(function(){try{var s=localStorage.getItem("${SCENE_KEY}");if(s==="day"||s==="evenings")document.documentElement.setAttribute("data-scene",s)}catch(e){}})()`;
