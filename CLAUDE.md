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

`src/app/page.tsx` only stacks the sections, and each section in `src/components/sections/` reads `DATA` itself, in this order: the hero (`hero.tsx`) has the headline, the last paragraph of `DATA.summary` and the portrait; Day job (`day-job.tsx`) puts `DATA.highlights` in their order over `DATA.pillars` in reverse (component libraries, developer tooling, AI, each with an `atWork` line), so each figure sits over a line of work, then the first role in `DATA.work` in full; Things I made (`things.tsx`) reads `DATA.projects`; Before this (`before.tsx`) reads the first paragraph of `DATA.summary`, the rest of `DATA.work`, `DATA.education` and `DATA.skills` (by group); Evenings (`evenings.tsx`) reads the Camera Operator entries in `DATA.otherWork`; How this page is made (`made.tsx`) reads `DATA.url` and the `stevemckinnon.co.uk` project's link. The side column (`site-aside.tsx`) takes the name, the location and the current role's title and company. Every figure in an `atWork` line or a highlight must already appear in the roles in `WORK`; `src/data/__tests__/resume.test.ts` checks.

A field nothing reads does not belong in `DATA`. The print CV, `/api/markdown` and `/mcp` read `DATA` too, so check them before removing one.

A project with `featured: true` gets a card on the home page, in the order it has in `DATA.projects`; the first of them (Snag) is the lead, the full width of the grid and on its side where the column has room, and the rest go in pairs. The others are rows under them, headed Also shipped for screen readers, each with a line drawing by its name in `drawings.tsx` (one without gets a plain sheet), unless they say `listed: false`, which keeps them off the home page while the print CV, `/api/markdown` and `/mcp` still list them. `standfirst` is the home page's text where the description is written for elsewhere: every featured project has one, at most 160 characters, and a row's line is at most 120, with at most four rows (the data test checks all three). A card's tag comes from `platform` through `tagFor()` in `things.tsx` (`macOS` is "Mac app", `Web` or none is "Web app"). `install` is the one-line install command a card offers to copy, `image` is the poster (only a featured project has one, and the test requires it), `imageAlt` describes it.

### Key Directories

- `src/app/`: Next.js App Router pages and API routes
  - `page.tsx`: The home page, only the sections in order: Hero, Day job, Things I made, Before this, Evenings, How this page is made
  - `layout.tsx`: Root layout with the four fonts, metadata and JSON-LD from `DATA`, the side column beside the page and the footer, the print CV
  - `icon.svg`, `favicon.ico`, `apple-icon.png`: An S in Instrument Serif under a dimension line. The other two are drawn from the SVG
  - `not-found.tsx`: The 404 page
  - `opengraph-image.tsx`: The share card: the hero, cut to shape. Satori needs static TTFs, which sit beside the woff2 files in `fonts/`, and reads no CSS variables, so the colours are repeated there
  - `api/cv`, `api/markdown`, `mcp/`, `oauth/`: The CV download, the resume as markdown, and the MCP server
  - `log-dumper/`: The `@stevenmckinnon/log-dumper` library running live, in the page's look (`CopyCommand` and the `sections/kit.tsx` styles). `page.tsx` is a server component so it can export metadata; `demo.tsx` is the client part. The only page that uses Framer Motion, so `demo.tsx` wraps itself in `MotionProvider`
- `src/components/`: All React components
  - `sections/`: The home page's sections, one file each (`hero`, `day-job`, `things`, `before`, `evenings`, `made`), `drawings.tsx` (the line drawings) and `kit.tsx`, what they share: the `GUTTER`, `SECTION`, `HEADING`, `ROW`, `LABEL` and `LINK` class strings, `button()`, `Title`, and `Role`, one role with its lines (the rest behind a disclosure unless `open`)
  - `site-aside.tsx`: The side column, on every page: fixed beside it from `lg`, the top of the page under that
  - `measurements.tsx`: The measurements button and the hero's dimension line (see Measurements, below)
  - `product-card.tsx`, `copy-command.tsx`: A featured project's card: poster or live scene, name, description, tag and link, install command
  - `scenes/`: The product demos (see Project scenes, below)
  - `ui/`: shadcn/ui primitives (Badge, Button, Card, Separator). No page uses them now; only their own tests in `src/components/__tests__/` import them
  - `site-footer.tsx` (with `id="hello"`, and the date the site was built, read once when the module loads), `project-scene.tsx`, `print-cv.tsx`, `motion-provider.tsx`, `webmcp.tsx`, and `reveal.tsx`, which nothing but its test imports now
- `src/types/resume.ts`: TypeScript types for all resume data structures
- `src/lib/utils.ts`: `cn()` helper, `calculateYearsOfExperience()`, `parseMonthYear()` and `monthIndex()` for the dates in the roles
- `src/lib/use-still.ts`: `useStill()`, the motion preference as a hook that is `false` on the server and on the first client render
- `src/test/`: Vitest setup (`setup.ts`) and the render the tests import (`utils.tsx`)

There is no contact form and no mail route: the footer gives the email address, the CV, LinkedIn and GitHub. `webmcp.tsx` offers the page's sections to an in-browser agent by their ids (`work`, `things`, `before`, `evenings`, `hello`, the last being the footer), so keep it in step when a section is renamed. The hero has no id, and How this page is made (`made`) is not offered.

### Styling

Tailwind CSS v4 with `@tailwindcss/postcss`. The `cn()` utility (clsx + tailwind-merge) is used throughout for conditional class composition.

There is no dark mode and no theme provider: the page is light only. The `dark:` variant is pinned to a `.dark` class that nothing sets, so the kit components' dark styles stay off. The colours are tokens in `globals.css`: `paper`, `paper-2` (a lighter sheet, for hover), `ink`, `ink-2`, `rule` (the hairlines), `well` (the dark command strips) with `on-well` for the text on it, and `measure`, the red. Red is only for measuring: dimension lines, their labels and the button that shows them. It is not an accent for anything else.

The page is one ruled sheet. Sections and rows run the full width of the column with a one pixel `rule` line over them, corners are square and nothing has a shadow. The column next to the side column is a container (`@container` in `layout.tsx`), so sections are laid out with `@min-[640px]:` and sized in `cqw`, by the column and not the window.

Fonts, all local in `src/app/fonts/`: `--font-display` (Instrument Serif, headings and figures, one weight), `--font-sans` (Instrument Sans, everything else), `--font-code` (Martian Mono, commands and code). Bricolage Grotesque is loaded only because Snag's demo is set in it.

Print output is `print-cv.tsx`, styled in the Paper block of `globals.css` with colours of its own. It keeps the look of the CV Steve made by hand in Pages: three colour blocks beside the name, grey headings, small capitals over each role, and Avenir Next and Helvetica Neue where the machine has them (the site's body font otherwise).

`public/cv.pdf`, which `/api/cv` serves, is the home page printed to A4, so it says what `DATA` says. It does not rebuild itself: when `DATA` changes, print it again (in Chrome: Print, Save as PDF, headers and footers off) and replace the file. It carries no phone number, because the print CV is in the page's HTML, and it gives the site by its short address, `DATA.shortUrl` (steve.mn), as the hand-made one did.

### Measurements

The button in the side column marks every element with a `data-measure` attribute and labels it. `data-measure="box"` is a picture and gets its width and height; any other value is the type token the text is set in (`font-display`, `font-sans`) and gets that name with the font size and line height the browser computed. Nothing is written down, so a label cannot go out of date. Put the attribute on a new heading or picture and it is included. The marks are drawn in a portal on `body`, `aria-hidden`, take no clicks, and are read again whenever the page changes size. `WidthLine` is the dimension line over the hero's headline.

Anything read from the browser (the time, the motion preference, an element's size, hover) must not change the first render, or hydration fails: read it in an effect or through a store with a `null` server snapshot, or hide with CSS (`motion-reduce:`), as the Play it again button does. A date that goes in the page is read when the module loads, not during render, as the build date in `site-footer.tsx` is, so the page can be prerendered.

### Project scenes

A project with `scene` set in `DATA` plays a short demo in its card, in place of the still. `project-scene.tsx` loads the scene's chunk when the card nears the viewport and lays it over the poster `image`, which stays as the fallback (no JavaScript, reduced motion). The scenes are in `src/components/scenes/`, ported from each product's own site with their own CSS and class names, and are built on the Stageshow kit vendored unchanged in `src/stageshow/` (MIT, ignored by ESLint). Import kit parts by file, not from the kit's index, which pulls in every part's CSS.

The kit plays a stage on hover, listening on its outer `.ss-fit` element, and once when first seen on a touch screen. With `autoplay`, `project-scene.tsx` also plays it once on arrival by sending that element the pointer events, and its `replay()` handle (the Play it again button) does the same, or remounts the stage on touch.

### Testing

Vitest with jsdom, `@testing-library/react`. Tests live in `src/**/__tests__/` co-located with their component directories. Path alias `@/` maps to `src/`. Canvases have no context under jsdom (`getContext` returns `null` in `src/test/setup.ts`), and there is no `ResizeObserver` or layout, so `measurements.test.tsx` mocks `getBoundingClientRect`.
