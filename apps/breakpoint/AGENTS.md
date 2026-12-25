# Breakpoint App Agent Guide

Use this guide after the root `AGENTS.md` when working in `apps/breakpoint`.
Breakpoint is a Solana event microsite with its own visual system, route prefix,
asset prefix, local fonts, and app shell. Treat those as product structure, not
as incidental implementation details.

The Breakpoint theme is the source of truth for the design system. All visual
updates must honor `tailwind.config.ts` and `src/app/globals.css` before Figma
output, one-off CSS, copied values, or new component styling.

## Read First

- `package.json`
- `next.config.ts`
- `tailwind.config.ts`
- `src/app/globals.css`
- `src/config.ts`
- `src/app/layout.tsx`
- `src/app/[locale]/layout.tsx`
- `src/app/DefaultLocaleShell.tsx`
- `src/components/PageShell.tsx`
- `src/components/Navigation.tsx`

## Figma MCP Workflow

When using Figma MCP output, treat generated code as design reference only.
Adapt spacing, layout, and visual intent into the existing Breakpoint app
structure and theme instead of replacing core files with generated custom
scaffolding.

- Reuse existing components before creating new primitives.
- Prefer editing section/page components under `src/components/sections` and
  `src/components/pages`.
- Keep route files in `src/app` thin; avoid moving page composition, shell
  behavior, metadata, or i18n wiring into generated components.
- Do not replace `PageShell`, `Navigation`, `MenuOverlay`, `Footer`,
  `DefaultLocaleShell`, app layouts, middleware, or config unless the user
  explicitly asks for structural changes.
- Translate Figma color, type, spacing, breakpoint, and grid values through the
  Breakpoint theme. If Figma output conflicts with the theme, the theme wins
  unless the task is explicitly to change the design system.
- Do not paste large generated CSS blocks when existing Tailwind tokens, CSS
  variables, or component classes can express the design.
- If a Figma design introduces a variant of an existing pattern, extend the
  existing component API narrowly rather than creating a parallel component.

## App Structure Guardrails

- Preserve the `NEXT_PUBLIC_APP_NAME: "breakpoint"` behavior in
  `next.config.ts`.
- Preserve the `/breakpoint` route rewrites and `/breakpoint-assets` asset
  prefix behavior.
- Preserve localized routes under `src/app/[locale]` and shared i18n setup in
  `src/i18n`.
- Keep event/site constants in `src/config.ts`.
- Keep editable page and event copy in `src/content` where that pattern already
  exists.
- Use assets from `public/assets`, `public/img`, `public/live`, and
  `public/fonts` before adding new assets.
- Do not change shared package contracts in `packages/*` for a Breakpoint-only
  design edit unless the user explicitly asks for a shared-system change.

## Theme And Design System

Use the Breakpoint Tailwind theme and CSS variables as the design-system
authority for every visual update.

- `tailwind.config.ts` defines the public Tailwind API: screens, container
  sizing, colors, font families, typography, spacing, grids, and animation
  tokens.
- `src/app/globals.css` defines the matching CSS custom properties, base
  typography, semantic aliases, and app-level utilities.
- Keep `tailwind.config.ts` and `src/app/globals.css` aligned when changing or
  adding reusable tokens. Do not add a token in only one place when both
  Tailwind utilities and CSS variables need to express it.
- Prefer semantic tokens like `background-primary`, `background-secondary`,
  `text-primary`, `text-secondary`, `stroke-primary`, `stroke-card`, and
  `button-fill`.
- Brand colors include `core-purple`, `core-green`, `core-blue`, `core-yellow`,
  and `core-pink`. Use them as intentional brand accents, not replacements for
  semantic surface, text, stroke, or button tokens.
- Preserve the dark event-site visual language unless the task is explicitly a
  redesign.
- Use the configured screens, container sizing, spacing scale, grid templates,
  and typography scale. Do not introduce parallel breakpoint values, spacing
  ramps, type ramps, or grid systems in components.
- Avoid direct hex, RGB, HSL, or named CSS color values in components when a
  token exists. Add or adjust theme tokens only when the change is genuinely
  reusable and part of the Breakpoint design system.
- Avoid one-off arbitrary values when an existing token or local pattern fits.
  Arbitrary values are acceptable only for isolated Figma matching inside a
  specific section; repeated arbitrary values should be promoted into the theme.
- Use local Breakpoint fonts from `public/fonts` through the configured
  `next/font/local` setup. Do not add external font providers or new font
  stacks.
- The approved font assets are `public/fonts/bp26-extended/BP26-Extended.woff2`,
  `public/fonts/abc-favorit/ABCFavorit-Regular.woff2`,
  `public/fonts/abc-favorit/ABCFavorit-Bold.woff2`,
  `public/fonts/abc-favorit-mono/ABCFavoritMono-Regular.woff2`, and
  `public/fonts/abc-favorit-mono/ABCFavoritMono-Bold.woff2`.
- These fonts are exposed as `--font-bp26`, `--font-abc-favorit`, and
  `--font-abc-favorit-mono`. Use `font-bp26` or `font-display` for BP26 display
  type, `font-sans` or `font-abc-favorit` for body copy and most headings, and
  `font-mono` or `font-abc-favorit-mono` for eyebrow text, metadata, buttons,
  and navigation-style text.
- Preserve the font loading setup in the app shells and layouts. Do not remove
  the font variables from rendered page roots.

## Component Patterns

- `src/components/Button.tsx` owns primary button behavior and visual variants.
- `src/components/Card.tsx` owns card-like repeated content.
- `src/components/SectionHeadline.tsx` and `src/components/SubpageHero.tsx`
  provide reusable heading patterns.
- `src/components/ImageTreatment.tsx`, `GlitchOverlay.tsx`, `TextScramble.tsx`,
  `WordReveal.tsx`, and `Marquee.tsx` carry Breakpoint-specific visual effects.
- `src/components/sections` contains homepage sections.
- `src/components/pages` contains subpage-specific page sections.

Before adding a new component, check whether one of these can be reused or
narrowly extended.

`@boxicons/react` icons default to the `basic` outline pack. Prefer the filled
style: pass `pack="filled"`, as in `<Robot pack="filled" aria-hidden />`.

## Live Event State

The home page has three editions, chosen by `CONFERENCE_STATE` in
`src/content/conference-state.ts` (`pre` | `live` | `post`). Flipping the
constant and merging is the release; there is no runtime toggle.

- `post` leads with BP27 registration and the next-edition announcement, then
  the 2026 Main Stage recording, a selection from the published agenda, past
  highlighted November community events, announcements, speakers and sponsors.
  It omits the expired ticket prompts, venue map, FAQ and countdown. Recap
  selection lives in `src/content/post-conference.ts`; homepage copy is in the
  `post` message namespace. Past events use a separate Luma cache and the past
  calendar period. The post edition suppresses pre-event announcement fallbacks
  when Media is unavailable.
- `live` renders `src/components/sections/live/LiveEventSection.tsx` (stream
  hero plus today's sessions), the venue map, sponsors, speakers, side events
  and FAQ. `pre` renders the marketing page with the venue map after tickets and
  before Why Attend, replacing Get Involved.
- The home page loads the agenda once and wraps the live hero and the venue map
  in `LiveScheduleProvider`, so both read the same schedule and the map's stage
  zones (Main Stage, Royal Exchange) show what is on now and next. The homepage
  agenda shows up to eight recent and upcoming sessions for the selected stage,
  keeping sessions for 30 minutes after their scheduled end to allow overruns.
  Rows use scheduled times without live/next/finished claims or highlights.
- The agenda and the map link to each other with hash fragments defined in
  `src/lib/live-links.ts`: `#map/<zone id>` opens the map on a zone and
  `#today/<stage slug>` opens today's sessions on a stage. Both work from other
  pages too, e.g. `/#map/royal-exchange`. A stage finds its zone by name, so a
  new stage needs a zone with the same name in `map-data.ts`.
- Visitors outside London see a note saying where they are viewing from and how
  far their clock is from London's, with each session's time repeated in their
  zone (`src/lib/viewer-time.ts`). The zone comes from the browser after mount,
  so the server render only shows London times.
- Home page metadata comes from `getHomeMetadata` in `src/app/metadata.ts`,
  which switches to the `metadata.live` copy while the conference is live so
  shared links read as "watch live". Other pages keep their own metadata.
- Today's sessions come from the agenda loader (`src/content/live/agenda.ts`)
  and are placed on the clock by `src/lib/live-sessions.ts` in Europe/London.
  Sessions need a `HH:mm` time and a day tab (`Day 1` = 16 Nov, `Day 2` = 17
  Nov, `Pre-Event` = 15 Nov); rows with `TBC`/`TBD` times are skipped.
  `/api/live-sessions` refreshes the client every two minutes and five seconds
  before each session boundary.
- Set the YouTube live id in `src/content/live/streams.ts`
  (`MAIN_STAGE_STREAM.youtubeVideoId`). Until it is set the hero shows a
  placeholder naming the next session.
- Outside the production deployment (`VERCEL_ENV !== "production"`, so local dev
  and Vercel previews), `/?preview=live` renders the live edition while the
  constant still says `pre`, and `&now=2026-11-16T10:05` freezes the clock so
  the live layout can be checked on any date (London time unless the value names
  a zone). Production ignores both parameters. `?preview=pre` shows the
  marketing page once the constant has flipped.
- The next-edition (BP27) announcement is a full-width bar under the hero on
  both editions (`src/components/sections/NextEditionBar.tsx`). Its facts and
  the `published` switch live in `src/content/next-edition.ts`; `null` facts are
  not rendered. With `published: false` the bar shows only outside production
  with `?preview=bp27`, which can be combined with an edition, e.g.
  `?preview=pre&preview=bp27`.

## Venue Map

`src/components/venue/InteractiveMap.tsx` draws the Olympia floor plan from
`src/content/venue/map-data.ts`. Positions are viewBox units (x 0–1000, y
0–floor height) over the floor images in `public/img/venue`. To move a marker or
add a booth, edit the data file only; icons and sponsor logos live in
`public/img/venue/icons` and `public/img/venue/logos`.

## Validation

Prefer targeted validation from the repo root:

```bash
pnpm --filter solana-com-breakpoint lint
pnpm --filter solana-com-breakpoint check-types
pnpm --filter solana-com-breakpoint test
pnpm --filter solana-com-breakpoint dev
```

For visual design changes, run the app locally on port `3005` and inspect the
affected `/breakpoint` route at desktop and mobile widths.
