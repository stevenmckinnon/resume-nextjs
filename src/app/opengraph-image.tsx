import {
  STREET_ROWS,
  drawStreet,
  layoutStreet,
  newCast,
} from "@/components/crew/street-art";
import { DATA } from "@/data/resume";
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = `${DATA.name}: ${DATA.description}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The hex of --paper, --ink, --ink-2 and --hivis. Satori does not read CSS
// variables.
const PAPER = "#fff8e7";
const INK = "#24252b";
const INK_2 = "#4b4d56";
const HIVIS = "#cded33";

/** The same size of cell the street is drawn at on a desktop. */
const CELL = 5;

/**
 * The home page's street, drawn by the same code, onto a pen that writes SVG
 * rectangles where the page's pen fills a canvas. A weekday afternoon: Steve
 * at the site office with the laptop, waving.
 */
function street() {
  const marks: string[] = [];
  let colour = INK;
  const pen = {
    set fillStyle(value: string) {
      colour = value;
    },
    fillRect(x: number, y: number, width: number, height: number) {
      marks.push(
        `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${colour}"/>`,
      );
    },
    clearRect() {},
  };
  const cast = newCast();
  const layout = layoutStreet(size.width, cast);
  // The card is narrower than the page, so the office moves left to keep
  // Steve clear of the bins.
  layout.cabin = 62;
  layout.steve = layout.cabin + 62;
  // On the page the sun hangs over the snail. Here that is under the
  // subtitle, so it goes to the right, where the card has only sky.
  layout.sky = Math.round(layout.columns * 0.86);
  cast.snail.x = 22;
  cast.crab.x = layout.crabHome;
  cast.crab.mood = "waving";
  drawStreet(pen as unknown as CanvasRenderingContext2D, {
    layout,
    cast,
    scene: { sky: "day", job: "desk", asleep: false },
    tick: 4,
    still: false,
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${layout.columns} ${STREET_ROWS}" shape-rendering="crispEdges">${marks.join("")}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

const font = (file: string) =>
  readFile(join(process.cwd(), "src/app/fonts", file));

/**
 * The share card when a link lands in Slack or LinkedIn: the hero of the home
 * page, cut to the card's shape.
 */
export default async function OpengraphImage() {
  // Static TTFs, because Satori cannot read woff2 or variable fonts.
  const [display, pixel, body] = await Promise.all([
    font("BricolageGrotesque-ExtraBold.ttf"),
    font("Silkscreen-Regular.ttf"),
    font("AtkinsonHyperlegibleNext-Medium.ttf"),
  ]);
  const [role] = DATA.work;

  return new ImageResponse(
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: "46px 64px",
        background: PAPER,
        color: INK,
      }}
    >
      <img
        alt=""
        src={street()}
        width={size.width}
        height={STREET_ROWS * CELL}
        style={{ position: "absolute", left: 0, bottom: 0 }}
      />

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: "Silkscreen",
          fontSize: 26,
        }}
      >
        <div>{DATA.name.toUpperCase()}</div>
        <div
          style={{
            display: "flex",
            padding: "10px 16px",
            background: HIVIS,
            border: `3px solid ${INK}`,
            fontSize: 22,
          }}
        >
          {DATA.url.replace("https://", "")}
        </div>
      </div>

      <div
        style={{
          marginTop: 22,
          maxWidth: 1000,
          fontFamily: "Bricolage Grotesque",
          fontSize: 100,
          fontWeight: 800,
          letterSpacing: -3.5,
          lineHeight: 0.94,
        }}
      >
        I build what other teams build with.
      </div>
      <div
        style={{
          marginTop: 18,
          fontFamily: "Atkinson Hyperlegible Next",
          fontSize: 30,
          color: INK_2,
        }}
      >
        {`${role.title} at ${role.company}`}
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Bricolage Grotesque", data: display, weight: 800 },
        { name: "Silkscreen", data: pixel, weight: 400 },
        { name: "Atkinson Hyperlegible Next", data: body, weight: 500 },
      ],
    },
  );
}
