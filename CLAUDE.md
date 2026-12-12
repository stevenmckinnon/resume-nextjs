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

## Environment Variables

The contact form API route (`/api/send`) requires:
- `RESEND_API_KEY` — Resend email service key (set in `.env.local`)

## Architecture

This is a **personal portfolio/resume site** built with Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS v4.

### Data Flow

All resume content lives in a single source of truth: **`src/data/resume.tsx`** — a `DATA` constant typed as `Resume` (see `src/types/resume.ts`). Updating personal info, work history, skills, education, projects, or nav links all happens here.

The home page reads it in this order: `DATA.highlights` (the figures, each one stamped Checked) and `DATA.pillars` (AI, developer tooling, component libraries, each with an `atWork` line) for the day job; `DATA.projects` for the things he made; `DATA.work` and `DATA.education` for the history; `DATA.otherWork` for the evenings. Every figure in an `atWork` line must already appear in the roles in `WORK`.

A project with `featured: true` gets a card on the home page, in the order it has in `DATA.projects`; the rest are rows under Also shipped. `install` is the one-line install command a card offers to copy, `imageAlt` describes the poster, `imageFocus` is its `object-position`.

### Key Directories

- `src/app/` — Next.js App Router pages and API routes
  - `page.tsx` — The home page: hero with the street, the fluff routine, Day job, Things I made, Before this, Evenings
  - `layout.tsx` — Root layout with the four fonts, metadata and JSON-LD from `DATA`, the site header and footer, the print CV
  - `opengraph-image.tsx` — Generated share card
  - `api/send/route.ts` — Contact form handler via Resend; uses `botid` for bot protection
  - `log-dumper/` — Dev utility page using `@stevenmckinnon/log-dumper`
- `src/components/` — All React components
  - `crew/` — The home page's own parts (see The crew, below)
  - `scenes/` — The product demos (see Project scenes, below)
  - `ui/` — shadcn/ui primitives (Avatar, Badge, Button, Card, Form, Input, etc.)
  - `site-header.tsx`, `site-footer.tsx`, `project-scene.tsx`, `print-cv.tsx`
- `src/types/resume.ts` — TypeScript types for all resume data structures plus `iconMap` for project tech icons
- `src/lib/utils.ts` — `cn()` helper, `formatDate()`, `calculateYearsOfExperience()`, month and duration helpers
- `src/lib/glasgow.ts` — What time it is in Glasgow and what that means for the street: which scene, which greeting (tested)
- `src/test/` — Vitest setup (`setup.ts`) and custom render utilities (`utils.tsx`)

The page that came before this one is still in the tree and mounted nowhere: the Mixer, Foundations (`foundations.tsx`, `src/lib/foundations.ts`), the command palette, the career timeline (`src/lib/career.ts`), the Rundown, the page length toggle (`src/lib/preferences.ts`), the project dialog, tiles and pillars, the colophon and the contact form. Their tests still run. Do not build on them without asking.

### Styling

Tailwind CSS v4 with `@tailwindcss/postcss`. The `cn()` utility (clsx + tailwind-merge) is used throughout for conditional class composition.

One theme, light, on warm paper: there is no dark mode, and `ThemeProvider` is forced to light. The colours are tokens in `globals.css`: `paper`, `paper-2`, `card`, `ink`, `ink-2`, `rule`, `hivis` (the hi-vis yellow, for the one thing to press), `council`, `terra`, `night`, `stamp`. Edges are hard: `shadow-px` and `shadow-px-2` draw a 3px pixel border, `shadow-lift` and `shadow-lift-2` add the stepped drop under cards and buttons. `pixelButton()` in `crew/pixel-button.ts` is the button.

Fonts, all local in `src/app/fonts/`: `--font-sans` (Atkinson Hyperlegible Next, body), `--font-display` (Bricolage Grotesque, headings), `--font-pixel` (Silkscreen, labels and buttons, never running text), `--font-code` (Martian Mono, commands).

Print output is `print-cv.tsx`, styled in the Paper block of `globals.css`.

### The crew

The snail from Snag, the crab from Bin Man and a pixel Steve are drawn on canvases by the same sprite code as the apps: the snail from `scenes/snag/snail.ts`, the crab from `scenes/bin-man/street/crab.js`, Steve from `crew/steve.ts`. One canvas pixel is one cell, scaled up with `image-rendering: pixelated` (`canvas[data-pixel]`).

- `clock.ts` — One ticker for every sprite, 8 ticks a second. It stops when the tab is hidden, when nothing is listening and under reduced motion, where each sprite rests on `STILL_TICK`.
- `actor.tsx` — `<Actor who mood />`, one character on its own canvas.
- `street.tsx`, `street-art.ts` — The hero's street. Glasgow's clock (`src/lib/glasgow.ts`) picks the scene: at the desk on a weekday, behind the camera in the evening, asleep overnight, with a night sky after six. The clock is read on the client only, through `useSyncExternalStore` with a `null` server snapshot, because the page is prerendered. The characters are buttons that speak; the Day job and Evenings switch overrides the clock.
- `fluff.tsx` — The crab bins the filler words from a first-draft bio. Runs once when it scrolls into view, can be done by hand, and under reduced motion shows the second draft at once.
- `product-card.tsx`, `copy-command.tsx` — A featured project's card: poster or live scene, description, install command, links.

Anything read from the browser (the time, the motion preference, hover) must not change the first render, or hydration fails: read it in an effect, or hide with CSS (`motion-reduce:`), as the Play it again button does.

### Project scenes

A project with `scene` set in `DATA` plays a short demo in its card, in place of the still. `project-scene.tsx` loads the scene's chunk when the card nears the viewport and lays it over the poster `image`, which stays as the fallback (no JavaScript, reduced motion). The scenes are in `src/components/scenes/`, ported from each product's own site with their own CSS and class names, and are built on the Stageshow kit vendored unchanged in `src/stageshow/` (MIT, ignored by ESLint). Import kit parts by file, not from the kit's index, which pulls in every part's CSS.

The kit plays a stage on hover, listening on its outer `.ss-fit` element, and once when first seen on a touch screen. With `autoplay`, `project-scene.tsx` also plays it once on arrival by sending that element the pointer events, and its `replay()` handle (the Play it again button) does the same, or remounts the stage on touch.

### Testing

Vitest with jsdom, `@testing-library/react`. Tests live in `src/**/__tests__/` co-located with their component directories. Path alias `@/` maps to `src/`. Canvases have no context under jsdom (`getContext` returns `null` in `src/test/setup.ts`), so the drawing code is tested through its pure parts (`steve.ts`, `street-art.ts`, `glasgow.ts`).
