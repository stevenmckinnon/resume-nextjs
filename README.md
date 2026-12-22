# stevemckinnon.co.uk

Steve McKinnon's portfolio and CV: one ruled sheet, with a button that labels
the page with its own measurements.

## What it is built with

- Next.js 16 (App Router), React 19 and TypeScript
- Tailwind CSS v4, with the colours and type as tokens in `src/app/globals.css`
- Vitest and Testing Library
- Deployed on Vercel

## What is in it

- **The measurements.** A button in the side column outlines what is on the page and labels it with its type token, size and line height, or its width and height. It reads them from the browser as you press it.
- **The product demos.** Snag, Bin Man and Dashbar play short demos in their cards, ported from each product's own site.
- **One source of content.** Everything on the page comes from `src/data/resume.tsx`. The print CV, `/api/markdown` and the MCP server at `/mcp` read the same data.
- **No dark mode, no contact form.** The footer gives the email address, the CV, LinkedIn and GitHub.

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
