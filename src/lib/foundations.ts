/**
 * Foundations: the page measured, not described. Everything the overlay draws
 * comes out of this file, read from the live document at the moment it is
 * asked for, so a figure can only be wrong if the page itself is.
 *
 * The colour maths at the top is pure and tested. The survey below it needs a
 * real layout engine, so it is exercised in the browser.
 */

/** Red, green and blue from 0 to 255, alpha from 0 to 1. */
export type Rgba = readonly [number, number, number, number];

const channel = (value: number) => {
  const v = value / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

/** WCAG 2 relative luminance of an opaque colour. */
export const relativeLuminance = ([r, g, b]: Rgba) =>
  0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);

/** `top` painted over an opaque `bottom`. */
export const composite = (top: Rgba, bottom: Rgba): Rgba => {
  const a = top[3];
  return [
    top[0] * a + bottom[0] * (1 - a),
    top[1] * a + bottom[1] * (1 - a),
    top[2] * a + bottom[2] * (1 - a),
    1,
  ];
};

/**
 * WCAG 2 contrast between text and what is behind it. Text with some
 * transparency is flattened onto the backdrop first, since that is the colour
 * the eye gets.
 */
export const contrastRatio = (text: Rgba, backdrop: Rgba) => {
  const a = relativeLuminance(composite(text, backdrop));
  const b = relativeLuminance(backdrop);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

export type ContrastGrade = "AAA" | "AA" | "AA large" | "fails";

/**
 * Large text is 24px, or 18.66px and bold, and has the lower 3:1 bar. A grade
 * is only "AA large" when the text could not have passed as body text.
 */
export const gradeContrast = (
  ratio: number,
  fontSize: number,
  fontWeight: number,
): ContrastGrade => {
  const large = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
  if (ratio >= 7 || (large && ratio >= 4.5)) return "AAA";
  if (ratio >= 4.5) return "AA";
  if (large && ratio >= 3) return "AA large";
  return "fails";
};

/**
 * Rounded down, never up: 4.46 printed as "4.5:1" would claim a pass the page
 * has not earned.
 */
export const formatRatio = (ratio: number) =>
  `${(Math.floor(ratio * 10) / 10).toFixed(1)}:1`;

const BREAKPOINTS = [
  ["2xl", 1536],
  ["xl", 1280],
  ["lg", 1024],
  ["md", 768],
  ["sm", 640],
] as const;

/** The Tailwind breakpoint a viewport width falls in. */
export const breakpointFor = (width: number) =>
  BREAKPOINTS.find(([, min]) => width >= min)?.[0] ?? "base";

/** Cuts long alt text for a label without ending on a space. */
export const clip = (text: string, max = 64) =>
  text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;

/* ------------------------------------------------------------------ survey */

export type Box = { x: number; y: number; width: number; height: number };

export type Mark =
  | { kind: "landmark"; box: Box; text: string; label: "top" | "bottom" | "above" | "below" }
  | { kind: "tag"; x: number; y: number; text: string | null; note: string | null }
  | { kind: "tab"; x: number; y: number; order: number }
  | { kind: "gap"; x: number; y: number; height: number }
  | { kind: "image"; box: Box; text: string }
  | { kind: "rule"; x: number };

export type Facts = {
  viewport: { width: number; height: number; breakpoint: string };
  column: { width: number; margin: number } | null;
  typefaces: string[];
  landmarks: number;
  headings: { h1: number; h2: number; h3: number };
  tabStops: { total: number; offScreen: number };
  images: { total: number; described: number; decorative: number; missing: number };
  reducedMotion: boolean;
};

export type Survey = {
  /** Scrolls with the document. Positions are relative to the page layer. */
  page: Mark[];
  /** Pinned to the viewport, for the mixer, which does not scroll. */
  chrome: Mark[];
  facts: Facts;
};

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "summary",
  "[tabindex]:not([tabindex^='-'])",
].join(",");

/** Anything belonging to the overlay itself is left out of its own survey. */
const OWN = "[data-foundations-ui]";
/** Pinned furniture: measured in viewport space, not page space. */
const CHROME = "[data-fx-chrome]";

let probe: CanvasRenderingContext2D | null = null;

/** Any CSS colour, as the browser would paint it. */
const readColour = (css: string): Rgba => {
  probe ??= document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true });
  if (!probe) return [0, 0, 0, 0];
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = css;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
  return [r, g, b, a / 255];
};

/**
 * The flat colour behind an element, or null where there is no single answer:
 * a photograph or gradient somewhere in the stack makes any one ratio a guess,
 * and this file does not print guesses.
 */
const backdropOf = (element: Element): Rgba | null => {
  const layers: Rgba[] = [];
  for (let node: Element | null = element; node; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (style.backgroundImage !== "none") return null;
    const colour = readColour(style.backgroundColor);
    if (colour[3] === 0) continue;
    layers.push(colour);
    if (colour[3] >= 0.995) break;
  }
  const base = layers.pop();
  if (!base || base[3] < 0.995) return null;
  return layers.reduceRight((under, layer) => composite(layer, under), base);
};

const isRendered = (element: Element) =>
  element.getClientRects().length > 0 &&
  getComputedStyle(element).visibility !== "hidden";

/** Rendered, and not hidden from assistive technology or made inert. */
const isShown = (element: Element) =>
  isRendered(element) && !element.closest("[inert], [aria-hidden='true']");

/**
 * Contrast is the one reading that has to be taken before the page changes
 * into its drawing, because the drawing repaints every colour. Readings are
 * kept here until the page changes back.
 */
const contrastNotes = new WeakMap<Element, string | null>();

const noteContrast = (element: Element) => {
  if (contrastNotes.has(element)) return;
  const backdrop = backdropOf(element);
  if (!backdrop) {
    contrastNotes.set(element, null);
    return;
  }
  const style = getComputedStyle(element);
  const ratio = contrastRatio(readColour(style.color), backdrop);
  const grade = gradeContrast(
    ratio,
    parseFloat(style.fontSize),
    Number(style.fontWeight),
  );
  contrastNotes.set(element, `${formatRatio(ratio)} ${grade}`);
};

const HEADINGS = ":is(main, footer) :is(h1, h2, h3)";
/** Headings are always read for type and contrast. The rest is opt-in. */
const wants = (element: Element, what: "type" | "contrast" | "size") =>
  (what !== "size" && element.matches(HEADINGS)) ||
  (element.getAttribute("data-fx") ?? "").split(" ").includes(what);

const tagged = () =>
  [...document.querySelectorAll(`${HEADINGS}, [data-fx]`)].filter(
    (element) => !element.closest(OWN) && isShown(element),
  );

/** Call while the page still wears its real colours. */
export const readContrast = () => {
  for (const element of tagged()) {
    if (wants(element, "contrast")) noteContrast(element);
  }
};

/** Call when the page changes back, or changes theme. */
export const forgetContrast = () => {
  for (const element of document.querySelectorAll(`${HEADINGS}, [data-fx]`)) {
    contrastNotes.delete(element);
  }
};

const firstFamily = (stack: string) =>
  stack.split(",")[0]?.trim().replace(/^["']|["']$/g, "") ?? "";

/**
 * next/font gives each face a generated family name. The loader variables on
 * <html> hold those names, so they are the way back to the name a person
 * would recognise.
 */
const faceNames = () => {
  const root = getComputedStyle(document.documentElement);
  return new Map([
    [firstFamily(root.getPropertyValue("--font-archivo-narrow")), "Archivo Narrow"],
    [firstFamily(root.getPropertyValue("--font-archivo")), "Archivo"],
  ]);
};

const describeType = (element: Element, names: Map<string, string>) => {
  const style = getComputedStyle(element);
  const family = firstFamily(style.fontFamily);
  const leading = parseFloat(style.lineHeight);
  return {
    face: names.get(family) ?? family,
    text: `${names.get(family) ?? family} ${style.fontWeight} · ${Math.round(parseFloat(style.fontSize))}/${Number.isNaN(leading) ? "normal" : Math.round(leading)}`,
  };
};

/** Radios share one tab stop per group: the checked one, or the first. */
const tabStops = () => {
  const seen = new Set<string>();
  return [...document.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (element) => {
      if (element.closest(OWN) || !isShown(element)) return false;
      if (element instanceof HTMLInputElement && element.type === "radio") {
        const group = `${element.form?.id ?? ""}/${element.name}`;
        if (seen.has(group)) return false;
        const checked = document.querySelector(
          `input[type="radio"][name="${CSS.escape(element.name)}"]:checked`,
        );
        if (checked && checked !== element) return false;
        seen.add(group);
      }
      return true;
    },
  );
};

const LANDMARKS =
  "body > header, nav[aria-label], main, section[aria-labelledby], section[aria-label], body > footer, main ~ footer";

const nameOf = (element: Element) => {
  const label = element.getAttribute("aria-label");
  if (label) return label;
  const ids = element.getAttribute("aria-labelledby")?.split(/\s+/) ?? [];
  return ids
    .map((id) => document.getElementById(id)?.textContent?.trim() ?? "")
    .filter(Boolean)
    .join(" ");
};

/**
 * Reads the whole page. `origin` is the top-left corner of the layer the page
 * marks will be drawn in, in viewport coordinates.
 */
export const survey = (origin: { x: number; y: number }): Survey => {
  const page: Mark[] = [];
  const chrome: Mark[] = [];
  const names = faceNames();
  const faces = new Set<string>();

  const boxOf = (element: Element, pinned: boolean): Box => {
    const rect = element.getBoundingClientRect();
    return {
      x: rect.left - (pinned ? 0 : origin.x),
      y: rect.top - (pinned ? 0 : origin.y),
      width: rect.width,
      height: rect.height,
    };
  };
  const layerFor = (element: Element) => {
    const pinned = !!element.closest(CHROME);
    return { pinned, marks: pinned ? chrome : page };
  };

  // Landmarks, drawn first so everything else sits on top of their outlines.
  const landmarks = [...document.querySelectorAll(LANDMARKS)].filter(
    (element) => {
      if (element.closest(OWN) || !isShown(element)) return false;
      const { width, height } = element.getBoundingClientRect();
      return width > 0 && height > 0;
    },
  );
  for (const element of landmarks) {
    const { pinned, marks } = layerFor(element);
    const name = nameOf(element);
    const box = boxOf(element, pinned);
    marks.push({
      kind: "landmark",
      box,
      text: `<${element.localName}>${name ? ` ${name}` : ""}`,
      // The mixer is pinned to the top on a desk and the bottom on a phone. Its
      // labels go wherever its controls are not.
      label: !pinned
        ? "top"
        : box.y > window.innerHeight / 2
          ? "above"
          : box.y < 1
            ? "bottom"
            : "below",
    });
  }

  // The column every section hangs from.
  const columnElement = document.querySelector("[data-fx-column]");
  let column: Facts["column"] = null;
  if (columnElement && isShown(columnElement)) {
    const rect = columnElement.getBoundingClientRect();
    const margin = parseFloat(getComputedStyle(columnElement).paddingLeft);
    column = {
      width: Math.round(rect.width - margin * 2),
      margin: Math.round(rect.left + margin),
    };
    chrome.push({ kind: "rule", x: rect.left + margin });
    chrome.push({ kind: "rule", x: rect.right - margin });
  }

  // Photographs become what a wireframe makes of them: a crossed box that
  // says what the picture is to someone who cannot see it.
  const images = [...document.querySelectorAll<HTMLImageElement>("main img")]
    .filter((image) => !image.closest(`${OWN}, [data-fx-skip], [data-scene]`) && isRendered(image));
  const imageFacts = { total: images.length, described: 0, decorative: 0, missing: 0 };
  for (const image of images) {
    const alt = image.getAttribute("alt");
    if (alt === null) imageFacts.missing += 1;
    else if (alt === "") imageFacts.decorative += 1;
    else imageFacts.described += 1;

    const box = boxOf(image, false);
    if (box.width < 96 || box.height < 64) continue;
    page.push({
      kind: "image",
      box,
      text:
        alt === null
          ? "no alt attribute"
          : alt === ""
            ? "alt empty: decorative"
            : `alt: ${clip(alt)}`,
    });
  }

  // Type and contrast, on every heading and on anything that asks.
  const headings = { h1: 0, h2: 0, h3: 0 };
  for (const element of tagged()) {
    const { pinned, marks } = layerFor(element);
    const box = boxOf(element, pinned);
    const parts: string[] = [];
    if (element.matches(HEADINGS)) {
      headings[element.localName as keyof typeof headings] += 1;
      parts.push(element.localName);
    }
    if (wants(element, "type")) {
      const type = describeType(element, names);
      faces.add(type.face);
      parts.push(type.text);
    }
    if (wants(element, "size")) {
      parts.push(`${Math.round(box.width)} × ${Math.round(box.height)}`);
    }
    const note = (wants(element, "contrast") && contrastNotes.get(element)) || null;
    if (parts.length || note) {
      marks.push({ kind: "tag", x: box.x, y: box.y, text: parts.join(" · ") || null, note });
    }
  }

  // The body face is on the page whether or not anything tagged uses it.
  faces.add(describeType(document.body, names).face);

  // Tab order, numbered the way the keyboard walks it.
  const stops = tabStops();
  let offScreen = 0;
  stops.forEach((element, index) => {
    // A visually hidden radio is still the tab stop; its label is what shows.
    const visible =
      element instanceof HTMLInputElement && element.labels?.[0]
        ? element.getBoundingClientRect().width < 4
          ? element.labels[0]
          : element
        : element;
    const { pinned, marks } = layerFor(visible);
    const box = boxOf(visible, pinned);
    if (box.width < 4 || box.height < 4) {
      offScreen += 1;
      return;
    }
    // On the far corner from the tags, so neither covers the other.
    marks.push({ kind: "tab", x: box.x + box.width, y: box.y, order: index + 1 });
  });

  // The space between one section and the next.
  const sections = [...document.querySelectorAll("main section")]
    .filter((section) => !section.parentElement?.closest("section") && isShown(section))
    .map((section) => boxOf(section, false))
    .filter((box) => box.height > 0)
    .sort((a, b) => a.y - b.y);
  const gutter = column ? Math.max(4, column.margin - 20) : 4;
  for (let i = 1; i < sections.length; i += 1) {
    const top = sections[i - 1].y + sections[i - 1].height;
    const height = Math.round(sections[i].y - top);
    if (height >= 16) page.push({ kind: "gap", x: gutter, y: top, height });
  }

  return {
    page,
    chrome,
    facts: {
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight,
        breakpoint: breakpointFor(window.innerWidth),
      },
      column,
      typefaces: [...faces].filter(Boolean),
      landmarks: landmarks.length,
      headings,
      tabStops: { total: stops.length, offScreen },
      images: imageFacts,
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    },
  };
};
