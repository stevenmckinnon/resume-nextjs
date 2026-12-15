@AGENTS.md

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev          # Start dev server with Turbopack
pnpm build        # Production build
pnpm lint         # ESLint
pnpm test         # Run tests once
pnpm test:watch   # Run tests in watch mode
pnpm test:coverage # Run tests with coverage
```

To run a single test file:
```bash
pnpm vitest run src/components/__tests__/Button.test.tsx
```

## Architecture

This is a **personal portfolio/resume site** built with Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS v4.

### Data Flow

All resume content lives in a single source of truth: **`src/data/resume.tsx`**, a `DATA` constant typed as `Resume` (see `src/types/resume.ts`). Updating personal info, work history, skills, education, projects, or nav links all happens here.

`src/app/page.tsx` only stacks the sections, and each section in `src/components/sections/` reads `DATA` itself, in this order: the hero (`hero.tsx`) takes the current role's title and company from the first role in `DATA.work`, and the Snag and Bin Man links from `DATA.projects`; Day job (`day-job.tsx`) puts three of `DATA.highlights` under the yard drawing, found by their values `8`, `20+` and `10+` (it throws at build time if one is missing), then `DATA.pillars` (AI, developer tooling, component libraries, each with an `atWork` line) and the first role in `DATA.work` in full; Things I made (`things.tsx`) reads `DATA.projects`; Before this (`before.tsx`) reads the first and third paragraphs of `DATA.summary`, the rest of `DATA.work`, `DATA.education` and `DATA.skills` (by group); Evenings (`evenings.tsx`) reads the Camera Operator entries in `DATA.otherWork`; How this page is made (`made.tsx`) reads `DATA.url` and the `stevemckinnon.co.uk` project's link. Every figure in an `atWork` line or a highlight must already appear in the roles in `WORK`; `src/data/__tests__/resume.test.ts` checks. The figures are drawn in the yard, so the pillar lines do not repeat them.

A field nothing reads does not belong in `DATA`. The print CV, `/api/markdown` and `/mcp` read `DATA` too, so check them before removing one.

A project with `featured: true` gets a card on the home page, in the order it has in `DATA.projects`; the first of them (Snag) is the lead, the full width of the grid and on its side from 900px, and the rest go in pairs. The others are rows under Also shipped, unless they say `listed: false`, which keeps them off the home page while the print CV, `/api/markdown` and `/mcp` still list them. `standfirst` is the home page's text where the description is written for elsewhere: every featured project has one, at most 160 characters, and a row's line is at most 120, with at most four rows (the data test checks all three). A card's tag comes from `platform` through `tagFor()` in `things.tsx` (`macOS` is "Mac app", `Web` or none is "Web app"). `install` is the one-line install command a card offers to copy, `image` is the poster (only a featured project has one, and the test requires it), `imageAlt` describes it.

### Key Directories

- `src/app/`: Next.js App Router pages and API routes
  - `page.tsx`: The home page, only the sections in order: Hero, Day job, Things I made, Before this, Evenings, How this page is made. A flex column, so that at night CSS can order Evenings up under the hero
  - `layout.tsx`: Root layout with the four fonts, metadata and JSON-LD from `DATA`, the scene script in `<head>` and `SceneKeeper` (see Scenes, below), the site header and footer, the print CV
  - `icon.svg`, `favicon.ico`, `apple-icon.png`: Steve's head from the sprite, on hi-vis, drawn on a 16 cell grid
  - `not-found.tsx`: The 404 page, with the crab and his clipboard
  - `opengraph-image.tsx`: The share card: the hero's headline over the street, drawn by `drawStreet` onto a pen that writes SVG rectangles. Satori needs static TTFs, which sit beside the woff2 files in `fonts/`
  - `api/cv`, `api/markdown`, `mcp/`, `oauth/`: The CV download, the resume as markdown, and the MCP server
  - `log-dumper/`: The `@stevenmckinnon/log-dumper` library running live, in the crew look (`pixelButton`, `CopyCommand`, `Actor` and the `sections/kit.tsx` styles). `page.tsx` is a server component so it can export metadata; `demo.tsx` is the client part. The only page that uses Framer Motion, so `demo.tsx` wraps itself in `MotionProvider`
- `src/components/`: All React components
  - `sections/`: The home page's sections, one file each (`hero`, `day-job`, `things`, `before`, `evenings`, `made`), and `kit.tsx`, what they share: `Wrap` (the 1160px column), the `HEADING`, `KICKER`, `SECTION`, `LABEL` and row class strings, and `Role`, one role with its lines (the rest behind a disclosure unless `open`)
  - `crew/`: The home page's own parts (see The crew, below)
  - `scenes/`: The product demos (see Project scenes, below)
  - `ui/`: shadcn/ui primitives (Badge, Button, Card, Separator). No page uses them now; only their own tests in `src/components/__tests__/` import them
  - `site-header.tsx`, `site-footer.tsx` (with `id="hello"`, and the snail signing it off with the date the site was built, read once when the module loads), `project-scene.tsx`, `print-cv.tsx`, `motion-provider.tsx`, `webmcp.tsx`, and `reveal.tsx`, which nothing but its test imports now
- `src/types/resume.ts`: TypeScript types for all resume data structures
- `src/lib/utils.ts`: `cn()` helper, `calculateYearsOfExperience()`, `parseMonthYear()` and `monthIndex()` for the dates in the roles
- `src/lib/glasgow.ts`: What time it is in Glasgow and what that means for the street: which scene, which greeting (tested)
- `src/lib/scene.ts`, `src/lib/scene-script.ts`: The page's scene, day or evenings (see Scenes, below)
- `src/test/`: Vitest setup (`setup.ts`), the render the tests import (`utils.tsx`) and `installStorage()` (`storage.ts`), a `localStorage` for tests

There is no contact form and no mail route: the footer gives the email address, the CV, LinkedIn and GitHub. `webmcp.tsx` offers the page's sections to an in-browser agent by their ids (`work`, `things`, `before`, `evenings`, `hello`, the last being the footer), so keep it in step when a section is renamed. The hero has no id, and How this page is made (`made`) is not offered.

### Styling

Tailwind CSS v4 with `@tailwindcss/postcss`. The `cn()` utility (clsx + tailwind-merge) is used throughout for conditional class composition.

There is no dark mode and no theme provider. The `dark:` variant is pinned to a `.dark` class that nothing sets, so the kit components' dark styles stay off. What the page has instead is two scenes, day on warm paper and evenings at night (see Scenes, below), which are the same tokens with other values. The colours are tokens in `globals.css`: `paper`, `paper-2`, `card`, `ink`, `ink-2`, `rule`, `hivis` (the hi-vis yellow, for the one thing to press), `council`, `terra`, `night`, `stamp`, and `edge` (a pixel border), `drop` (the stepped drop under a raised thing), `well` (a surface dark in both scenes: the command strips, the footer) with `on-well` for the text on it, and `on-hivis` for the text on hi-vis. Use `text-on-hivis` on a hi-vis fill and `text-on-well` on a well, not `text-ink` or `text-paper`, which swap at night. Edges are hard: `shadow-px` and `shadow-px-2` draw a 3px pixel border in `edge`, `shadow-lift` and `shadow-lift-2` add the stepped drop in `drop` under cards and buttons. `pixelButton()` in `crew/pixel-button.ts` is the button.

Fonts, all local in `src/app/fonts/`: `--font-sans` (Atkinson Hyperlegible Next, body), `--font-display` (Bricolage Grotesque, headings), `--font-pixel` (Silkscreen, for buttons, the wordmark and what the characters say, never running text), `--font-code` (Martian Mono, for commands and for small labels and dates, through `LABEL` in `sections/kit.tsx`).

Print output is `print-cv.tsx`, styled in the Paper block of `globals.css` with colours of its own, so the scene does not reach it. It keeps the look of the CV Steve made by hand in Pages: three colour blocks beside the name, grey headings, small capitals over each role, and Avenir Next and Helvetica Neue where the machine has them (the site's body font otherwise).

`public/cv.pdf`, which `/api/cv` serves, is the home page printed to A4, so it says what `DATA` says. It does not rebuild itself: when `DATA` changes, print it again (in Chrome: Print, Save as PDF, headers and footers off) and replace the file. It carries no phone number, because the print CV is in the page's HTML, and it gives the site by its short address, `DATA.shortUrl` (steve.mn), as the hand-made one did.

### Scenes

The whole page shows one of two halves of Steve's week: `day` (the day job, on warm paper) or `evenings` (at night). The scene is `data-scene` on `<html>`, and `:root[data-scene="evenings"]` in the Scenes block of `globals.css` gives the colour tokens their night values. For the few things laid out differently at night, not just coloured differently, there is an `evening:` variant: the Evenings section uses `evening:-order-1` to move up under the hero (which is `order-first`) and lays its photograph out full width, and the footer gains a rule. The server's page is always the day, and the night is the same elements laid out by CSS, so nothing renders differently between the scenes.

- `src/lib/scene.ts`: The store. `useScene()`, `useChoice()` and `useGlasgow()` read it through `useSyncExternalStore` with a `null` server snapshot, so they are `null` on the server and on the first client render. The scene is the visitor's stored choice (`localStorage` key `scene`) if there is one, otherwise what Glasgow's clock says (`clockScene()`: evenings when Steve would be behind the camera). `chooseScene()` remembers a choice only while it differs from the clock, so picking what the clock would show clears the stored choice. `streetScene()` says what the street draws for the page's scene.
- `src/lib/scene-script.ts`: The parts the server needs, kept apart from the hooks so the root layout can import them: `SCENE_KEY`, `SCENE_PAPER` (each scene's paper, for `theme-color`) and `SCENE_SCRIPT`, inlined in `<head>`, which sets `data-scene` before the first paint for a returning visitor who chose a scene. That is why `<html>` has `suppressHydrationWarning`.
- `crew/scene-keeper.tsx`: `SceneKeeper`, in the layout, keeps `data-scene` and the `theme-color` meta in step with the store on every page, and sets `data-scene-fade` for a short colour transition when the scene changes (none under reduced motion).

The Day job and Evenings switch under the street calls `chooseScene()`, so it changes the whole page, not only the street.

### The crew

The snail from Snag, the crab from Bin Man and a pixel Steve are drawn on canvases by the same sprite code as the apps: the snail from `scenes/snag/snail.ts`, the crab from `scenes/bin-man/street/crab.js`, Steve from `crew/steve.ts`. One canvas pixel is one cell, scaled up with `image-rendering: pixelated` (`canvas[data-pixel]`).

- `clock.ts`: One ticker for every sprite, 8 ticks a second. It stops when the tab is hidden, when nothing is listening and under reduced motion, where each sprite rests on `STILL_TICK`.
- `use-still.ts`: `useStill()`, the motion preference as a hook that is `false` on the server and on the first client render.
- `paint.ts`: Puts each sprite on a canvas. The crab is always drawn with the sprite's own ink outline (`outlined: true`), so his eyes and shell read on any background; the outline needs `CRAB_MARGIN` cells either side of him.
- `actor.tsx`: `<Actor who mood />`, one character on its own canvas.
- `street.tsx`, `street-art.ts`: The hero's street. `layoutStreet(width, cast)` places the cabin, Steve, the bins, the crab and the lamp so that nobody stands on anybody (the test lays it out at 270 widths, every 7px from 320px), and puts the crab at home for the first frame. The canvas has its height and its pavement from CSS (`canvas[data-street]` in `globals.css`, which repeats the layout's cell sizes) and so does the headroom over it for the bubble (`[data-street-root]`, by the width of `[data-street-frame]`), so the page does not move when the script draws it; the controls that need the script carry `data-needs-js`. The speech bubble is placed by measurement in `placeBubble` and is invisible until it has been. The street takes its scene from the page's (`streetScene()` in `src/lib/scene.ts`): a choice is drawn as chosen, otherwise Glasgow's clock (`src/lib/glasgow.ts`) says what Steve is doing, at the desk on a weekday, behind the camera in the evening, asleep overnight, under the page's sky. The characters are buttons that speak. `Street` takes a `ref` (`StreetHandle`: `binMouth()`, `cue()`, `lid()`, `say()`) for the hero's edit, `hush` to hide the bubble while it plays, and children for the caption under it after the switch.
- `fluff.tsx`: The hero, and the page's one routine (`sections/hero.tsx` gives it `HERO_DRAFT` and the introduction). The headline opens as a CV sentence's first draft; the street's own crab, cued to stand by the bins, bins its five lumps of fluff one at a time, each flying into the last bin with its lid up (or at him, where the street is too narrow for bins), and what is left grows into the h1. The server sends the finished headline, and that is what no JavaScript and reduced motion get: there is one h1, its words are only ever the headline's, and the draft's extra words are put in around them `aria-hidden`. Two invisible sizers (the whole draft and the headline, their words in a `data-text` attribute drawn by CSS) hold the sheet at the taller height from the first paint, so nothing below moves; on a phone the draft's tail runs into the street's headroom (`globals.css`). Until the script has decided whether to play, `globals.css` hides the h1 (`[data-hero-sheet]:not([data-live])`), showing it anyway after 2.5s. It plays once a page load, only if the hero is in view when the page opens; scrolling away or any key finishes it, and the button under the street plays it again or skips. The count and the Second draft stamp follow what has landed in the bin, not what has left the sentence.
- `yard.tsx`, `yard-art.ts`: Day job's drawing, the yard, since there are no screenshots of the day job: three vignettes (`yard`, `street`, `sheds`), each its own canvas with its figure under it, side by side on one ground line in a wide container and stacked in a narrow one. Between them they draw the eight of the team, twenty buildings and ten sheds. Each canvas has its height from CSS (`YARD_HEIGHTS`, by the width of the container), so the page does not move when the script draws; the canvases are `aria-hidden`, described once in an `sr-only` line, and the figures are text in a `<dl>`. It listens to the clock only while near the screen.
- `product-card.tsx`, `copy-command.tsx`: A featured project's card: poster or live scene, tag, description, install command, links. `lead` lays the card on its side from 900px; `sitter` puts the snail or the crab on top of their app's card.

The crab also stands on the Before this list with his clipboard, out of the flow and hidden on narrow screens.

Anything read from the browser (the time, the scene, stored choices, the motion preference, hover) must not change the first render, or hydration fails: read it in an effect or through a store with a `null` server snapshot, or hide with CSS (`motion-reduce:`), as the Play it again button does. A date that goes in the page is read when the module loads, not during render, as `YEARS` in `hero.tsx` and the build date in `site-footer.tsx` are, so the page can be prerendered.

### Project scenes

A project with `scene` set in `DATA` plays a short demo in its card, in place of the still. `project-scene.tsx` loads the scene's chunk when the card nears the viewport and lays it over the poster `image`, which stays as the fallback (no JavaScript, reduced motion). The scenes are in `src/components/scenes/`, ported from each product's own site with their own CSS and class names, and are built on the Stageshow kit vendored unchanged in `src/stageshow/` (MIT, ignored by ESLint). Import kit parts by file, not from the kit's index, which pulls in every part's CSS.

The kit plays a stage on hover, listening on its outer `.ss-fit` element, and once when first seen on a touch screen. With `autoplay`, `project-scene.tsx` also plays it once on arrival by sending that element the pointer events, and its `replay()` handle (the Play it again button) does the same, or remounts the stage on touch.

### Testing

Vitest with jsdom, `@testing-library/react`. Tests live in `src/**/__tests__/` co-located with their component directories. Path alias `@/` maps to `src/`. Canvases have no context under jsdom (`getContext` returns `null` in `src/test/setup.ts`), so the drawing code is tested through its pure parts (`steve.ts`, `street-art.ts`, `yard-art.ts`, `glasgow.ts`, `scene.ts`); `drawStreet` and `drawVignette` only need `fillStyle`, `fillRect` and `clearRect`, so a test can hand them a pen that records. jsdom has no Web Animations either, so in `fluff-run.test.tsx` a word's flight ends as it starts. Under recent Node, `window.localStorage` is undefined in jsdom, so a test that needs it calls `installStorage()` from `src/test/storage.ts`; the scene store's tests reset it with `resetSceneForTests()` and fix the hour with `setClockForTests()`.
