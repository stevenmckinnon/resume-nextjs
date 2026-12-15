# stevemckinnon.co.uk

Steve McKinnon's portfolio and CV. A pixel street with the snail from
[Snag](https://thesnag.app) and the crab from [Bin Man](https://thebinman.app)
on it, drawn by the same sprite code as their apps.

## What it is built with

- Next.js 16 (App Router), React 19 and TypeScript
- Tailwind CSS v4, with the colours and pixel edges as tokens in `src/app/globals.css`
- Canvas sprites, one canvas pixel to a cell, on one shared ticker
- Vitest and Testing Library
- Deployed on Vercel

## What is in it

- **The headline.** It opens as a CV sentence's first draft, and the crab on the street bins the fluff until the headline is what is left. Without JavaScript, or with reduced motion, it is the finished headline from the start.
- **The street.** Glasgow's clock picks the scene: at the desk on a weekday, behind the camera in the evening, asleep overnight.
- **Day and evenings.** The whole page has two scenes, the day job on warm paper and the evenings at night. The clock picks one, and the switch under the street picks the other and remembers it.
- **The day job, drawn.** It has no screenshots, so it is a pixel drawing in three parts, with the figures under it.
- **The product demos.** Snag, Bin Man and Dashbar play short demos in their cards, ported from each product's own site.
- **One source of content.** Everything on the page comes from `src/data/resume.tsx`. The print CV, `/api/markdown` and the MCP server at `/mcp` read the same data.
- **No dark mode, no contact form.** The night scene is not a dark mode: it is the same colour tokens with other values. The footer gives the email address, the CV, LinkedIn and GitHub.

## Running it

```bash
pnpm install
pnpm dev          # dev server
pnpm test         # tests, once
pnpm lint         # ESLint
pnpm build        # production build
```

`CLAUDE.md` describes how the parts fit together.

## Licence

[MIT](LICENSE).
