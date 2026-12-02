# Builder App Agent Guide

Use this guide after the root `AGENTS.md` when working in `apps/builder`.

## Overview

Landing page for BLDR Epoch//01 (San Francisco, March 9–10, 2027), served at
`solana.com/builder`. The public name is "BLDR"; the URL spells out "builder".

**Package name**: `solana-com-builder` **Default port**: 3007

Design source: Figma file "SOLANA - BUILDER EVENT", page "Landing Page" (Black
and White desktop frames).

## Structure

```
apps/builder/
├── src/
│   ├── app/[locale]/        # layout, page, not-found
│   ├── app/globals.css      # palette tokens, surface classes, chamfer utility
│   ├── assets/              # themeable inline SVGs (*.inline.svg)
│   ├── components/          # one file per page section, plus motion parts
│   ├── content/links.ts     # Luma and sponsor URLs
│   └── fonts/               # display and body font files
└── public/images/           # logos and the social card
```

Copy lives in `packages/i18n/messages/builder/en/common.json`.

## How it is served

- `assetPrefix` is `/builder-assets`. Use `getImagePath()` from `src/config.ts`
  for anything in `public/`.
- `apps/web/rewrites-redirects.ts` proxies `/builder`, `/:locale/builder` and
  `/builder-assets/*` to this app (`BUILDER_APP_URL` in `apps/web/apps-urls.ts`,
  Vercel project `solana-com-bldr`; the pnpm package stays
  `solana-com-builder`).
- On production, `src/middleware.ts` redirects direct visits to the
  `*.vercel.app` host to `solana.com/builder` (308). Proxied requests and
  preview deployments are served as is. Assets are not redirected.

## SEO

- Title, description and social image alt are `builder.metadata.*` in the copy
  file; `src/app/metadata.ts` builds the tags.
- `src/lib/structured-data.ts` emits one JSON-LD graph: Event, organizer and
  FAQPage. The FAQ node reads the rendered FAQ strings. Add the venue's street
  address and ticket offers there when they are announced.
- Crawlers find the page through `solana.com/sitemap.xml`:
  `packages/sitemap/src/routes/builder.ts` reads `src/app/sitemap-routes.json`.
  Add new routes to that JSON file.
- The copy is English only, so every locale canonicalizes to `/builder`, there
  is no hreflang, and the sitemap lists the English URL alone. When translations
  ship, switch to per-locale canonicals with `languages` alternates and
  `createLocalizedEntries` in the sitemap route.

## Palettes

The design has a Black and a White version. They are the same layout with
surfaces A and B swapped, so sections pick a surface class (`surface-a`,
`surface-b`, `surface-accent`, `surface-black`, `surface-white`) and children
use the Tailwind colors `surface` and `ink`. The site ships in Black only:
`data-bldr-theme="black"` is fixed on `<html>` and there is no palette control.
The White tokens stay in `globals.css`; set the attribute to `white` to see
them.

## Fonts

- **Display ("Solana Builder SF")**:
  `src/fonts/bldr-slab/BLDRSlab-Regular.woff2`, taken from the design studio's
  prototype and exposed as `font-display`. Replace it with the supplied file
  when the asset toolkit arrives. Headings are live text (`TurnHeading`); the
  outlined heading SVGs in `public/images/headings/` are no longer used.
- **Body ("Suisse Int'l")**: not in the repo. ABC Diatype stands in. To switch,
  replace the `src` paths in `src/app/[locale]/layout.tsx`. The studio's
  prototype embeds Suisse, but it is a licensed face and this repo is public, so
  do not copy it in without confirming the licence.

## Motion

Motion follows the design studio's prototype ("Buildr Landing Page" artifact).
The rule is steps, not fades: the page is built, not faded in. There is no
animation library: sections use CSS transitions that start when a `data-on`
attribute is set on first view (`useSeen` in `components/motion.tsx`), the FAQ
uses the Web Animations API, and the hero is a Three.js scene.

- `TurnHeading` (`components/motion.tsx`): each letter turns a quarter into
  place on a tile, 45ms apart (70ms in the call to action).
- `Build`: a block's outline is drawn in six steps, its fill comes in from the
  left in four, then its content appears. Give each block the delay the
  prototype gives it.
- `ForgeWeldHero` (`components/forgeWeld/`): Forge flies in and welds the
  lock-up into being, piece by piece, in a Three.js scene behind it (`scene.ts`,
  loaded in its own chunk). The look is flat vector: nothing is lit, every slab
  is a face colour and a darker side, heat is hard bands of colour and sparks
  are flat diamonds (`fx.ts`). The camera puts the plane z = 0 exactly on the
  SVG lock-up (one world unit is one lock-up unit), so when the build ends
  straight on, the canvas and the SVG are the same picture and the page swaps to
  the SVG. `pieces.ts` holds the weld order and timings; the build takes about
  9s and must stay under 12s. `robot.ts` builds Forge from the footer robot's
  SVG parts. Afterwards he stands in the empty cell above the H, watches the
  pointer, re-welds a letter when clicked, and flies off while the page is
  scrolled away. A click during the build fast forwards it; `?speed=2` (or
  `0.5`) changes its speed. The server draws the blueprint (dashed outlines,
  `data-bldr-poster`) so the first screen is not empty while the scene loads.
  Without WebGL 2, without script or under reduced motion the finished SVG shows
  at once. On phones it adds Apply, "Rebuild the logo" (replays the build) and
  the date row. Verify it in a headed browser: headless Chromium has no WebGL 2.
- `Program` / `ProgramTabs`: the Figma schedule's block system carrying each
  day's theme (large violet block) and what happens that day (smaller blocks).
  Both days are in the HTML; the day tabs hide the other, and a day's blocks are
  built the first time it is shown. Without script the tabs are hidden and the
  days stack. The design's timed sessions and category filters are not built
  until the schedule is announced.
- `SlashField`: the pattern is generated on a canvas, scrubbed in by scroll; a
  click deals a new one. It is generated only once it is within a screen of the
  viewport.
- `FaqList`: native `<details>`; the marker turns and the answer fills in four
  steps.
- `CtaLink`: live links cut their lower-right corner on hover (`btn-cut`) and
  change colour at once (`hoverClassName`): a violet button turns white on a
  black ground and stays violet on a white one (`--bldr-btn-hover`). The outline
  button (`btn-ghost`) closes its line around the cut.

- `Forge`: the easter egg at the end of the page. When the page comes to rest at
  its bottom (after the hero intro has played) the robot peeks up from the
  bottom of the screen in front of the footer, lifts his visor, blinks, climbs
  up and flosses. A scroll, resize, click or key press sends him down; pointer
  moves do not. He comes in one dress only, white on black with a violet head,
  which is why he keeps to the footer's black ground, and he only takes a place
  where nothing is drawn, so he stays away where the footer is full (phones) or
  the cookie notice is in the way. He dances once per page load, and not at all
  under reduced motion. It is one inline SVG moved in steps by the Web
  Animations API. To test him, add `?peek=true`: he returns every time the page
  reaches its bottom.

Anything that starts hidden carries the `bldr-anim` class so the `<noscript>`
rule in the layout can show it. Reduced-motion users get the end state at once.

## Load performance

Measured on a throttled phone, the first screen depends on how much script and
HTML arrive before the hero can start. Keep these in place:

- **Client messages**: `pickClientMessages` in the layout passes only the
  namespaces client components read. The merged catalog includes all of
  solana.com's copy (about 900 KB) and would be written into every page. Add a
  namespace there when a client component starts using `useTranslations`.
- **Solana menu**: `DeferredFabMenu` loads the FAB in its own chunk after the
  intro has played (`INTRO_DONE_EVENT`), or when idle on a page with no intro.
- **Shared packages**: `optimizePackageImports` in `next.config.ts` covers
  `@solana-com/ui-chrome` and `@workspace/ui`. Without it their whole indexes
  (site header and footer, dialogs, Radix) ship with the layout.
- **Tailwind**: `content` lists only the shared components this app renders.
- **Cookie banner**: stays in the layout's own script. It is the largest paint
  for a first-time visitor, so deferring it delays LCP.

Not built from the prototype: its two alternative intros (Lock-up and Block,
review options only), the Program section's timed sessions and category filters,
and the Speakers section.

## Launch scope

Homepage only, with the sections the copy doc covers: hero, overview, Program
(each day's theme), Get involved (a sponsor card), FAQ and the closing call to
action. The timed schedule and Speakers exist in the design but are not built
until that content is announced. `components/Campus.tsx` (the three venues) is
built but not rendered: the copy doc has no venue copy and its figures differ.
"Get involved" is not in Figma; it is composed from the design's existing card
styles.

Before launch:

1. Set the three URLs in `src/content/links.ts` (buttons are inert while
   `null`).
2. Replace the FAQ questions and answers, which are still placeholders; the copy
   doc lists the FAQ heading only.
3. Confirm `solana.com/builder` reaches the `solana-com-bldr` Vercel project.
   The web app allows three related projects and all three are taken, so
   `/builder` resolves to `https://solana-com-bldr.vercel.app` (as Accelerate
   and Breakpoint do) unless `NEXT_PUBLIC_BUILDER_APP_URL` is set.

## Commands

```bash
pnpm dev --filter solana-com-builder
pnpm --filter solana-com-builder check-types
pnpm --filter solana-com-builder lint
```

The FAB menu package must be built once before type-checking or running:
`pnpm --filter @solana-foundation/fab-menu build`.

## Conventions

- Tailwind utilities only; no CSS modules or page-level CSS imports.
- Square corners throughout. Cut corners use the `chamfer` utility with
  `--chamfer` set per element.
- Locales fall back to English until the copy is final and the app is added to
  the Lingo scopes.
