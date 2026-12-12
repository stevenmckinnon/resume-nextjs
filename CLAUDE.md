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

The site is organised around three pillars, `DATA.pillars` (AI, developer tooling, component libraries): each has an `atWork` line for the day job and the projects whose `pillar` matches it. A project with a `pillar` gets an image tile in that pillar's row of the Projects section; one without is a row under Also shipped. Every figure in an `atWork` line must already appear in the roles in `WORK`.

### Key Directories

- `src/app/` — Next.js App Router pages and API routes
  - `page.tsx` — Main portfolio page: hero, About (with Skills), Experience (with Education), Projects, Other job, Contact
  - `layout.tsx` — Root layout with fonts (Manrope + Archivo Narrow), metadata and JSON-LD from `DATA`, theme provider, the pre-paint page length script
  - `opengraph-image.tsx` — Generated share card
  - `api/send/route.ts` — Contact form handler via Resend; uses `botid` for bot protection
  - `log-dumper/` — Dev utility page using `@stevenmckinnon/log-dumper`
- `src/components/` — All React components
  - `ui/` — shadcn/ui primitives (Avatar, Badge, Button, Card, Form, Input, etc.)
  - `magicui/` — Custom animation/visual components (Confetti)
  - Feature components: `hero.tsx`, `career-timeline.tsx`, `rundown.tsx`, `mixer.tsx`, `length-toggle.tsx`, `foundations.tsx`, `print-cv.tsx`, `reveal.tsx`, `project-pillar.tsx`, `project-tile.tsx`, `project-scene.tsx`, `skills-section.tsx`, `contact.tsx`
- `src/types/resume.ts` — TypeScript types for all resume data structures plus `iconMap` for project tech icons
- `src/lib/utils.ts` — `cn()` helper, `formatDate()`, `calculateYearsOfExperience()`, month and duration helpers
- `src/lib/career.ts` — Turns `DATA` into the timeline's tracks and clips
- `src/lib/preferences.ts` — Page length (full or short) and the single-key shortcut setting
- `src/lib/foundations.ts` — Measures the live page for the Foundations overlay: contrast maths (tested) and the DOM survey (landmarks, type, tab order, spacing, images)
- `src/test/` — Vitest setup (`setup.ts`) and custom render utilities (`utils.tsx`)

### Styling

Tailwind CSS v4 with `@tailwindcss/postcss`. The `cn()` utility (clsx + tailwind-merge) is used throughout for conditional class composition. Fonts: `--font-sans` (Manrope) and `--font-display` (Archivo Narrow, for the name and headings). The `short:` variant styles the short version of the page, set by `data-view="short"` on `<html>`. Print output is `print-cv.tsx`, styled in the Paper block of `globals.css`.

### Foundations

`foundations.tsx` draws the page's own structure over itself: `data-foundations` on `<html>` repaints the colour tokens (the Foundations block of `globals.css`) and the overlay places marks that `survey()` reads from the DOM. Nothing in it is typed in. It is switched from the Mixer, the F key (tap to switch, hold to look), the command palette and the colophon. Opt an element in with `data-fx="type contrast size"`; headings in `main` and `footer` are always read. `data-fx-skip` keeps an image out, `data-fx-chrome` marks pinned furniture, `data-fx-column` marks the page column. Contrast is read before the repaint, since afterwards every colour has changed.

### Project scenes

A project with `scene` set in `DATA` plays a short demo in its tile, in place of the still. `project-scene.tsx` loads the scene's chunk when the tile nears the viewport and lays it over the poster `image`, which stays as the fallback (no JavaScript, reduced motion, and the dialog). The scenes are in `src/components/scenes/`, ported from each product's own site with their own CSS and class names, and are built on the Stageshow kit vendored unchanged in `src/stageshow/` (MIT, ignored by ESLint). They rest on a finished frame, play on hover and play once on touch. Import kit parts by file, not from the kit's index, which pulls in every part's CSS.

### Testing

Vitest with jsdom, `@testing-library/react`. Tests live in `src/**/__tests__/` co-located with their component directories. Path alias `@/` maps to `src/`.
