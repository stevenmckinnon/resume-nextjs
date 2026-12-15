// The day job, drawn: the team's yard, the street it supplies and the sheds
// that became one building. One canvas pixel to a cell, like the street at the
// top of the page. Nothing here touches the document; yard.tsx owns that.
//
// Three vignettes, each on its own canvas so that its figure can sit under it.
// The yard: the site office, stacks of parts (blocks, windows and beams) and
// eight of the team in hi-vis in front, two of them carrying a block. The
// street: twenty buildings on two terraces, built from the same blocks,
// windows and beams, one still in scaffolding with a block going up the hoist.
// The sheds: ten that do not match, and a dotted path from each into one tidy
// building with a sign. On a wide screen the three stand side by side on one
// ground line; on a narrow one they stack, each over its own caption.

const INK = "#24252b";
const INK_2 = "#4b4d56";
const PAPER = "#fff8e7";
const CARD = "#fffdf7";
const RULE = "#e4d6b6";
const HIVIS = "#cded33";
const GLASS = "#bfe3ff";
const STEEL = "#c9ced8";
const AMBER_LAMP = "#ffd14d";
const SKIN = "#f0c09a";

/** The three block colours, as the bins on the street: body, shade, light. */
const BLOCKS = [
  ["#2f7d5b", "#256349", "#4c9a78"],
  ["#d99a2b", "#b07a1c", "#efba5a"],
  ["#b4432a", "#8f3320", "#d2684f"],
] as const;

/** Left, top, width and height, in cells. */
export type Box = [number, number, number, number];
export type Vignette = "yard" | "street" | "sheds";
/** In the order they are drawn, left to right or top to bottom. */
export const VIGNETTES: readonly Vignette[] = ["yard", "street", "sheds"];

export type Building = {
  x: number;
  /** The row its ground floor stands on. */
  base: number;
  /** Storeys, each one block (four cells) high. */
  storeys: number;
  colour: number;
  /** The one still going up: this many storeys built of `storeys`. */
  built?: number;
};

export type Shed = {
  x: number;
  base: number;
  width: number;
  height: number;
  wall: string;
  roof: "pitched" | "flat" | "lean";
  /** The upper terrace's sheds walk to the upper door, the rest to the lower. */
  upper: boolean;
};

export type Worker = {
  x: number;
  /** The top of the outline round his hat. */
  top: number;
  /** The colour of the block he holds over his head, if he has one. */
  carrying?: number;
};

/** One vignette, placed for its canvas. */
export type Scene = {
  vignette: Vignette;
  cell: number;
  columns: number;
  rows: number;
  /** The row the bottom pavement starts on. Everything stands on it. */
  ground: number;
  /** Raised pavements for the upper terraces: left, row, width. */
  ledges: [number, number, number][];
  office?: { x: number };
  stacks?: { x: number };
  crew: Worker[];
  buildings: Building[];
  sheds: Shed[];
  docs?: { x: number; upperDoor: number };
};

// Sizes, in cells.
const OFFICE = 60;
const OFFICE_HEIGHT = 39;
const STACKS = 21;
const BLOCK = 4;
const BUILDING = 2 * BLOCK;
const BUILDING_PITCH = 10;
const FIGURE_WIDTH = 7;
const FIGURE_HEIGHT = 12;
/** Between one of the team and the next: a cell clear of each other's outline. */
const CREW_PITCH = 8;
/** Which two of them carry a block, and which colour. */
const CARRIERS: Record<number, number> = { 2: 1, 5: 2 };
const SHED_PITCH = 10;
/** From the last shed to the docs building, for the paths to run in. */
const SHED_PATH = 6;
const DOCS = 24;
const DOCS_HEIGHT = 30;
const SIGN = 8;
/** Rows from one terrace's ground to the next one down. */
const TERRACE = 25;
/** The pavement and its kerb, under every ground line. */
const PAVEMENT = 3;
/** Where every vignette's drawing starts, from the left of its canvas. */
const LEFT = 2;

/** How wide each vignette's drawing is, in columns. */
const WIDTHS: Record<Vignette, number> = {
  yard: OFFICE + 3 + STACKS,
  street: 10 * BUILDING_PITCH - 2,
  sheds: 5 * SHED_PITCH - 1 + SHED_PATH + DOCS,
};

/**
 * Side by side, each vignette's share of the width: its drawing and the gap
 * after it. The captions' grid has the same proportions (yard.tsx), so the
 * canvases and their figures line up.
 */
export const STRIP_SHARE: Record<Vignette, number> = {
  yard: LEFT + WIDTHS.yard + 6,
  street: LEFT + WIDTHS.street + 4,
  sheds: LEFT + WIDTHS.sheds,
};
/** The fewest columns the three fit in side by side. */
export const STRIP_COLUMNS =
  STRIP_SHARE.yard + STRIP_SHARE.street + STRIP_SHARE.sheds;

/**
 * Stacked with terraces of ten, every canvas is the street's width, so the
 * three ground lines end together and none runs on past its drawing.
 */
const STACKED = LEFT + WIDTHS.street + 2;

/** On a wide screen all three share one ground line, this far down. */
const STRIP_GROUND = 50;

/**
 * Each canvas's height, which CSS has to know before the script runs so the
 * page does not move when it draws. Each step is the width of the container
 * all three share, in CSS pixels; the test checks these agree with the layout.
 */
export const YARD_HEIGHTS: Record<Vignette, string> = {
  yard: "h-[132px] @min-[408px]:h-[176px] @min-[510px]:h-[220px] @min-[612px]:h-[264px] @min-[714px]:h-[308px] @min-[816px]:h-[352px] @min-[831px]:h-[159px] @min-[1108px]:h-[212px]",
  street:
    "h-[306px] @min-[306px]:h-[156px] @min-[408px]:h-[208px] @min-[510px]:h-[260px] @min-[612px]:h-[312px] @min-[714px]:h-[364px] @min-[816px]:h-[416px] @min-[831px]:h-[159px] @min-[1108px]:h-[212px]",
  sheds:
    "h-[129px] @min-[408px]:h-[172px] @min-[510px]:h-[215px] @min-[612px]:h-[258px] @min-[714px]:h-[301px] @min-[816px]:h-[344px] @min-[831px]:h-[159px] @min-[1108px]:h-[212px]",
};

/** How a container this wide is drawn: cell size, side by side, terraces of how many. */
export function modeFor(container: number) {
  if (container >= STRIP_COLUMNS * 4) return { cell: 4, strip: true, row: 10 };
  if (container >= STRIP_COLUMNS * 3) return { cell: 3, strip: true, row: 10 };
  // Stacked, the cells grow with the container (up to 8px, just short of
  // side by side), so the drawings fill most of its width, not half of it.
  if (container >= STACKED * 3)
    return {
      cell: Math.min(8, Math.floor(container / STACKED)),
      strip: false,
      row: 10,
    };
  return { cell: 3, strip: false, row: 5 };
}

/** The width each vignette's canvas gets in a container this wide. */
export function columnWidth(vignette: Vignette, container: number) {
  const { strip, row, cell } = modeFor(container);
  if (strip) return (container * STRIP_SHARE[vignette]) / STRIP_COLUMNS;
  return row === 10 ? STACKED * cell : container;
}

// Building heights and colours, in an order that does not look like a pattern.
const STOREYS = [3, 5, 4, 3, 4, 5, 3, 4, 5, 3, 4, 3, 5, 4, 3, 5, 4, 3, 4, 5];
const COLOURS = [0, 1, 2, 1, 0, 2, 2, 0, 1, 0, 2, 1, 0, 1, 2, 0, 2, 1, 0, 1];
/** Which of the twenty is still going up. */
const SCAFFOLDED = 13;

const SHED_WALLS = [
  "#d99a2b",
  "#4b4d56",
  "#b4432a",
  "#f6ead0",
  "#2f7d5b",
  "#efba5a",
  "#8f3320",
  "#c9ced8",
  "#4c9a78",
  "#b07a1c",
];
const SHED_ROOFS: Shed["roof"][] = [
  "pitched",
  "flat",
  "lean",
  "pitched",
  "lean",
  "flat",
  "pitched",
  "lean",
  "flat",
  "pitched",
];
/** Width and height, roof included: none of them the same as the next. */
const SHED_SIZES = [
  [8, 11],
  [7, 13],
  [9, 9],
  [7, 12],
  [8, 10],
  [9, 12],
  [7, 9],
  [8, 13],
  [9, 10],
  [7, 11],
];
const SHED_ROOF_COLOURS = [INK, "#8f3320", INK_2, "#256349", INK];

/**
 * Places one vignette on a canvas `width` CSS pixels wide, in a container
 * `container` wide (which decides the cell size and whether the three stand
 * side by side). Between them, at any width, the three draw twenty buildings,
 * ten sheds and eight of the team.
 */
export function layoutVignette(
  vignette: Vignette,
  container: number,
  width = columnWidth(vignette, container),
): Scene {
  const { cell, strip, row } = modeFor(container);
  const columns =
    !strip && row === 10 ? STACKED : Math.max(1, Math.ceil(width / cell));
  const terraces = 20 / row;
  // Stacked, each is as tall as it needs: the yard to the top of the office's
  // aerial, the street to its top terrace, the sheds to the docs sign.
  const ground = strip
    ? STRIP_GROUND
    : {
        yard: OFFICE_HEIGHT + 2,
        street: 2 + 22 + (terraces - 1) * TERRACE,
        sheds: DOCS_HEIGHT + SIGN + 2,
      }[vignette];
  const scene: Scene = {
    vignette,
    cell,
    columns,
    rows: ground + PAVEMENT,
    ground,
    ledges: [],
    crew: [],
    buildings: [],
    sheds: [],
  };

  if (vignette === "yard") {
    scene.office = { x: LEFT + 1 };
    scene.stacks = { x: LEFT + OFFICE + 3 };
    // All eight on the pavement in front of the office, a cell apart.
    scene.crew = Array.from({ length: 8 }, (_, index) => ({
      x: LEFT + index * CREW_PITCH,
      top: ground - FIGURE_HEIGHT,
      carrying: CARRIERS[index],
    }));
  } else if (vignette === "street") {
    const across = row * BUILDING_PITCH - 2;
    // Side by side an upper terrace ends with its row, or it would run into
    // the drawing next door. Stacked it runs the width, as the ground does.
    for (let terrace = 1; terrace < terraces; terrace++)
      scene.ledges.push(
        strip
          ? [LEFT - 2, ground - terrace * TERRACE, across + 4]
          : [0, ground - terrace * TERRACE, columns],
      );
    scene.buildings = STOREYS.map((storeys, index) => {
      const building: Building = {
        x: LEFT + (index % row) * BUILDING_PITCH,
        base: ground - (terraces - 1 - Math.floor(index / row)) * TERRACE,
        storeys,
        colour: COLOURS[index],
      };
      if (index === SCAFFOLDED) building.built = 2;
      return building;
    });
  } else {
    const docs = {
      x: LEFT + 5 * SHED_PITCH - 1 + SHED_PATH,
      upperDoor: ground - TERRACE,
    };
    scene.docs = docs;
    scene.ledges.push([LEFT - 2, docs.upperDoor, docs.x - LEFT + 2]);
    scene.sheds = SHED_SIZES.map(([width, height], index) => {
      const upper = index < 5;
      return {
        x: LEFT + (index % 5) * SHED_PITCH + Math.floor((9 - width) / 2),
        base: upper ? docs.upperDoor : ground,
        width,
        height,
        wall: SHED_WALLS[index],
        roof: SHED_ROOFS[index],
        upper,
      };
    });
  }
  return scene;
}

/** What each thing takes up, for the test to check that nothing overlaps. */
export function footprints(scene: Scene) {
  const { office, stacks, crew, buildings, sheds, docs, ground } = scene;
  return {
    office: office
      ? ([
          office.x - 1,
          ground - OFFICE_HEIGHT,
          OFFICE + 1,
          OFFICE_HEIGHT,
        ] as Box)
      : null,
    stacks: stacks ? ([stacks.x, ground - 12, STACKS, 12] as Box) : null,
    // A carried block sits on his hat's outline.
    crew: crew.map(({ x, top, carrying }) =>
      carrying === undefined
        ? ([x, top, FIGURE_WIDTH, FIGURE_HEIGHT] as Box)
        : ([x, top - BLOCK, FIGURE_WIDTH, FIGURE_HEIGHT + BLOCK] as Box),
    ),
    // A building's roof is a beam two rows deep. The scaffolded one has its
    // poles a column either side and its jib three rows over the roof line.
    buildings: buildings.map(({ x, base, storeys, built }) => {
      const height = storeys * BLOCK + 2;
      return built === undefined
        ? ([x, base - height, BUILDING, height] as Box)
        : ([x - 1, base - height - 3, BUILDING + 2, height + 3] as Box);
    }),
    sheds: sheds.map(
      ({ x, base, width, height }) => [x, base - height, width, height] as Box,
    ),
    docs: docs
      ? ([docs.x, ground - DOCS_HEIGHT - SIGN, DOCS, DOCS_HEIGHT + SIGN] as Box)
      : null,
  };
}

// Lettering three cells wide and five tall, as on the street's office sign.
const GLYPHS: Record<string, string[]> = {
  S: ["###", "#..", "###", "..#", "###"],
  I: ["###", ".#.", ".#.", ".#.", "###"],
  T: ["###", ".#.", ".#.", ".#.", ".#."],
  E: ["###", "#..", "##.", "#..", "###"],
  O: ["###", "#.#", "#.#", "#.#", "###"],
  F: ["###", "#..", "##.", "#..", "#.."],
  C: ["###", "#..", "#..", "#..", "###"],
  D: ["##.", "#.#", "#.#", "#.#", "##."],
};

// One of the team, five cells by ten, before the outline goes round. Hat,
// face, the vest with its reflective band, legs and boots. Then: an arm up,
// and both arms up holding a block.
const FIGURE = {
  rest: [
    ".HHH.",
    "HHHHH",
    ".FFF.",
    ".FFF.",
    "VVVVV",
    "PPPPP",
    "VVVVV",
    ".LLL.",
    ".L.L.",
    "BB.BB",
  ],
  wave: [
    ".HHH.",
    "HHHHH",
    ".FFFV",
    ".FFFV",
    "VVVV.",
    "PPPP.",
    "VVVV.",
    ".LLL.",
    ".L.L.",
    "BB.BB",
  ],
  carry: [
    "VHHHV",
    "HHHHH",
    ".FFF.",
    ".FFF.",
    ".VVV.",
    ".PPP.",
    ".VVV.",
    ".LLL.",
    ".L.L.",
    "BB.BB",
  ],
};
const FIGURE_COLOURS: Record<string, string> = {
  H: AMBER_LAMP,
  F: SKIN,
  V: HIVIS,
  P: PAPER,
  L: "#41597a",
  B: INK,
};

/** Ticks a block takes to go up the hoist and be set in place. */
const HOIST = 40;
/** Ticks for a dot on the docs path to move one place along. */
const MARCH = 2;

type DrawOptions = {
  scene: Scene;
  tick: number;
  /** Reduced motion: one complete still frame. */
  still: boolean;
};

/** Draws one frame of one vignette. */
export function drawVignette(
  pen: CanvasRenderingContext2D,
  { scene, tick, still }: DrawOptions,
) {
  const { columns, rows, ground } = scene;
  const at = still ? 12 : tick;
  const fill = (
    x: number,
    y: number,
    width: number,
    height: number,
    colour: string,
  ) => {
    pen.fillStyle = colour;
    pen.fillRect(x, y, width, height);
  };
  const write = (words: string, x: number, y: number, colour: string) => {
    pen.fillStyle = colour;
    for (const letter of words) {
      GLYPHS[letter]?.forEach((line, r) => {
        for (let c = 0; c < 3; c++)
          if (line[c] === "#") pen.fillRect(x + c, y + r, 1, 1);
      });
      x += 4;
    }
  };
  const block = (x: number, y: number, colour: number) => {
    const [body, dark, light] = BLOCKS[colour];
    fill(x, y, BLOCK, BLOCK, body);
    fill(x, y, BLOCK - 1, 1, light);
    fill(x, y + 1, 1, BLOCK - 2, light);
    fill(x, y + BLOCK - 1, BLOCK, 1, dark);
    fill(x + BLOCK - 1, y, 1, BLOCK, dark);
  };
  const pane = (x: number, y: number) => {
    fill(x, y, BLOCK, BLOCK, INK);
    fill(x + 1, y + 1, 2, 2, GLASS);
  };
  const beam = (x: number, y: number, length: number) => {
    fill(x, y, length, 1, STEEL);
    fill(x, y + 1, length, 1, INK_2);
  };
  const pavement = (x: number, y: number, width: number) => {
    fill(x, y, width, PAVEMENT - 1, RULE);
    fill(x, y + PAVEMENT - 1, width, 1, INK);
  };

  pen.clearRect(0, 0, columns, rows);

  // Every vignette's ground runs the width of its canvas, so side by side the
  // three make one line.
  pavement(0, ground, columns);
  for (const [x, y, width] of scene.ledges) pavement(x, y, width);

  // The site office, as on the street.
  if (scene.office) {
    const cabin = scene.office.x;
    const roof = ground - 30;
    const lit = Math.floor(at / 4) % 2 === 0;
    fill(cabin - 1, roof, 60, 2, INK);
    fill(cabin, roof + 2, 58, 28, "#2f7d5b");
    fill(cabin, roof + 26, 58, 4, "#256349");
    fill(cabin + 5, roof + 4, 48, 9, CARD);
    write("SITE OFFICE", cabin + 7, roof + 6, INK);
    fill(cabin + 6, roof + 15, 18, 9, INK);
    fill(cabin + 7, roof + 16, 16, 7, GLASS);
    fill(cabin + 14, roof + 16, 1, 7, INK);
    fill(cabin + 38, roof + 14, 12, 16, INK);
    fill(cabin + 39, roof + 15, 10, 15, "#1e5540");
    fill(cabin + 47, roof + 22, 1, 1, AMBER_LAMP);
    fill(cabin + 52, roof - 7, 1, 7, INK);
    fill(cabin + 51, roof - 9, 3, 2, lit ? "#73d999" : "#2f7d5b");
  }

  // The stacks: a pyramid of blocks, a crate of windows with beams on top.
  if (scene.stacks) {
    const { x } = scene.stacks;
    [0, 1, 2].forEach((index) => block(x + index * 4, ground - 4, index));
    [0, 1].forEach((index) => block(x + 2 + index * 4, ground - 8, 2 - index));
    block(x + 4, ground - 12, 1);
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 2; c++) pane(x + 13 + c * 4, ground - 4 - r * 4);
    beam(x + 13, ground - 10, 8);
    beam(x + 13, ground - 12, 8);
  }

  // The street: every building is blocks, with windows set in, a door and a
  // beam for a roof. One is still going up.
  scene.buildings.forEach((building, index) => {
    const { x, base, storeys, colour, built } = building;
    const height = storeys * BLOCK;
    const up = built ?? storeys;
    for (let storey = 0; storey < up; storey++) {
      const y = base - (storey + 1) * BLOCK;
      for (let side = 0; side < 2; side++) {
        const left = x + side * BLOCK;
        if (storey === 0 && side === index % 2) {
          block(left, y, colour);
          fill(left + 1, y + 1, 2, 3, INK);
        } else if (storey > 0 && (storey + side + index) % 3 !== 0) {
          pane(left, y);
        } else {
          block(left, y, colour);
        }
      }
    }
    if (built === undefined) {
      beam(x, base - height - 2, BUILDING);
      return;
    }
    // Scaffold: two poles, a plank at every storey, a jib with the hoist rope.
    const top = base - height - 2;
    fill(x - 1, top - 1, 1, base - top + 1, INK_2);
    fill(x + BUILDING, top - 3, 1, base - top + 3, INK_2);
    for (let y = base - BLOCK; y >= top; y -= BLOCK)
      fill(x - 1, y, BUILDING + 2, 1, "#b07a1c");
    fill(x + 1, top - 3, BUILDING, 1, INK_2);
    const rope = x + 2;
    // A block rises on the rope from the ground to the next storey, sits, and
    // goes again. Still, it hangs halfway up.
    const phase = still ? HOIST / 2 : at % HOIST;
    const from = base - BLOCK;
    const to = base - (up + 1) * BLOCK;
    const rise = Math.min(1, phase / (HOIST * 0.75));
    const y = Math.round(from + (to - from) * rise);
    fill(rope, top - 2, 1, y - top + 2, INK);
    block(rope - 1, y, colour);
  });

  // The sheds: ten that do not match, in size, colour, roof or door.
  scene.sheds.forEach(({ x, base, width, height, wall, roof }, index) => {
    const lid = roof === "flat" ? 1 : roof === "lean" ? 2 : 3;
    const body = height - lid;
    const top = base - body;
    const roofing = SHED_ROOF_COLOURS[index % SHED_ROOF_COLOURS.length];
    fill(x, top, width, body, INK);
    fill(x + 1, top + 1, width - 2, body - 1, wall);
    if (roof === "flat") fill(x, top - 1, width, 1, roofing);
    else if (roof === "lean") {
      fill(x, top - 2, Math.ceil(width / 2), 1, roofing);
      fill(x, top - 1, width, 1, roofing);
    } else {
      fill(x, top - 1, width, 1, roofing);
      fill(x + 1, top - 2, width - 2, 1, roofing);
      fill(x + 2, top - 3, width - 4, 1, roofing);
    }
    // The door on one side or the other, and a window on some.
    const door = index % 3 === 1 ? x + width - 4 : x + 1 + (index % 2);
    fill(door, base - 5, 3, 5, INK);
    fill(door + 1, base - 4, 1, 4, index % 2 ? "#5e616b" : "#3a3c44");
    if (body >= 9 && index % 3 !== 2) {
      const glass = door > x + width / 2 ? x + 2 : x + width - 4;
      fill(glass, top + 2, 2, 2, GLASS);
    }
  });

  if (scene.docs) {
    const docs = scene.docs;
    // The paths, marching into the docs building: the upper sheds along their
    // terrace to its upper door, the lower ones along the pavement to the door.
    const march = still ? 0 : Math.floor(at / MARCH) % 3;
    for (const row of [docs.upperDoor + 1, ground + 1])
      for (let x = LEFT + 1 + march; x < docs.x; x += 3)
        fill(x, row, 1, 1, INK);

    // The docs building: tidy, one colour, windows in rows, two doors, a sign.
    const { x } = docs;
    const top = ground - DOCS_HEIGHT;
    fill(x, top, DOCS, DOCS_HEIGHT, INK);
    fill(x + 1, top + 1, DOCS - 2, DOCS_HEIGHT - 1, CARD);
    for (let y = top + 3; y < ground - 6; y += 5)
      for (let c = x + 3; c < x + DOCS - 4; c += 5) pane(c, y);
    fill(x + 10, ground - 6, 4, 6, INK);
    fill(x + 1, docs.upperDoor - 5, 2, 5, INK);
    fill(x + 3, top - SIGN, DOCS - 6, SIGN, INK);
    fill(x + 4, top - SIGN + 1, DOCS - 8, SIGN - 1, HIVIS);
    write("DOCS", x + 5, top - SIGN + 2, INK);
  }

  // The crew, outlined so their vests read against the office or the paper.
  // Two hold a block over their heads; the rest put an arm up now and then,
  // not all at once.
  scene.crew.forEach(({ x, top, carrying }, index) => {
    const frame =
      carrying !== undefined
        ? FIGURE.carry
        : !still && Math.floor((at + index * 5) / 6) % 4 === 0
          ? FIGURE.wave
          : FIGURE.rest;
    const left = x + 1;
    const body = top + 1;
    if (carrying !== undefined) block(x + 2, top - BLOCK + 1, carrying);
    pen.fillStyle = INK;
    frame.forEach((line, r) => {
      for (let c = 0; c < line.length; c++) {
        if (line[c] === ".") continue;
        pen.fillRect(left + c - 1, body + r, 3, 1);
        pen.fillRect(left + c, body + r - 1, 1, 3);
      }
    });
    frame.forEach((line, r) => {
      for (let c = 0; c < line.length; c++) {
        const colour = FIGURE_COLOURS[line[c]];
        if (colour) fill(left + c, body + r, 1, 1, colour);
      }
    });
  });
}
