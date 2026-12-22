import { DATA } from "@/data/resume";
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = `${DATA.name}: ${DATA.description}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The hex of --paper, --ink, --ink-2, --rule and --measure. Satori does not
// read CSS variables.
const PAPER = "#e8e9e7";
const INK = "#191a1a";
const INK_2 = "#525554";
const RULE = "#bfc2bf";
const MEASURE = "#c4200f";

const PORTRAIT = 420;
const PAD = 60;
/** What the dimension line over the headline measures: the text's column. */
const COLUMN = size.width - PORTRAIT - PAD * 2;

// Each with its folder written out, so the build traces the folder and not
// the whole project.
const font = (file: string) =>
  readFile(join(process.cwd(), "src/app/fonts", file));

/**
 * The share card when a link lands in Slack or LinkedIn: the hero of the home
 * page, cut to the card's shape.
 */
export default async function OpengraphImage() {
  // Static TTFs, because Satori cannot read woff2 or variable fonts.
  const [serif, sans, portrait] = await Promise.all([
    font("InstrumentSerif-Regular.ttf"),
    font("InstrumentSans-Medium.ttf"),
    readFile(join(process.cwd(), "public/me.jpg")),
  ]);
  const [role] = DATA.work;
  const tick = { width: 1, height: 13, background: MEASURE };
  const line = { flex: 1, height: 1, background: MEASURE };

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: PAPER,
        color: INK,
        fontFamily: "Instrument Sans",
      }}
    >
      <div
        style={{
          width: size.width - PORTRAIT,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: `48px ${PAD}px`,
          borderRight: `1px solid ${RULE}`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div style={{ fontSize: 26 }}>{DATA.name}</div>
          <div style={{ fontSize: 26, color: INK_2 }}>
            {DATA.url.replace("https://", "")}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              color: MEASURE,
              fontSize: 20,
            }}
          >
            <div style={tick} />
            <div style={line} />
            <div style={{ padding: "0 12px" }}>{`${COLUMN} px`}</div>
            <div style={line} />
            <div style={tick} />
          </div>
          <div
            style={{
              marginTop: 14,
              fontFamily: "Instrument Serif",
              fontSize: 118,
              letterSpacing: -2.4,
              lineHeight: 0.92,
            }}
          >
            I build what other teams build with.
          </div>
        </div>

        <div style={{ fontSize: 26, color: INK_2 }}>
          {`${role.title} at ${role.company}`}
        </div>
      </div>
      <img
        alt=""
        src={`data:image/jpeg;base64,${portrait.toString("base64")}`}
        width={PORTRAIT}
        height={size.height}
        style={{ objectFit: "cover", objectPosition: "87% 50%" }}
      />
    </div>,
    {
      ...size,
      fonts: [
        { name: "Instrument Serif", data: serif, weight: 400 },
        { name: "Instrument Sans", data: sans, weight: 500 },
      ],
    },
  );
}
