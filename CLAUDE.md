# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

- `npm run dev` — start dev server (localhost:3000)
- `npm run build` — production build
- `npm run lint` — run ESLint (flat config, `eslint.config.mjs`)
- No test framework is configured

## Architecture

This is a **Next.js 16** app (App Router) with React 19, TypeScript, and Tailwind CSS v4. There are no tests, no API routes, and no database.

The entire UI lives in a single client component in `app/page.tsx` (~1240 lines). The page has two distinct sections:

**Main carousel** (top) — 4 swipeable cards controlled by `cardIndex` (0-3):
- Card 0: Recommendations with per-avatar recs and per-avatar goal list (`goalLists2`)
- Card 1: Personal Journal with shared goal list (`sharedGoals`)
- Card 2: Personal Journal variant (shared goals, avatar-independent)
- Card 3: Locked/blurred recommendations prompting a first scan
- **Avatar selector** — 5 color-coded slots; switching avatars triggers a loading overlay and swaps per-avatar data

**Face Progress section** (below, after `80vh` spacer) — 2 swipeable journal cards controlled by `journalCardIndex`:
- Card 0: Empty upload prompt
- Card 1: Uploaded image viewer with weekly scan timeline and stats sidebar

**State persistence**: `sharedGoals`, `goalLists2`, `cardIndex`, and `selectedAvatar` are saved to `localStorage` and restored on hydration. Image uploads (blob URLs) and other UI state do not persist.

Card transitions use CSS keyframe animations driven by a phase state machine (`idle`/`exit`/`enter`). Each carousel has its own independent phase/direction state.

`app/layout.tsx` sets up Geist fonts and the root HTML structure.

## Key Conventions

- Path alias: `@/*` maps to project root
- Styling: Tailwind utility classes only (no CSS modules, no component library)
- PostCSS configured via `postcss.config.mjs` with `@tailwindcss/postcss` plugin
- Next.js 16 has breaking changes vs. prior versions — consult `node_modules/next/dist/docs/` before using Next.js APIs
