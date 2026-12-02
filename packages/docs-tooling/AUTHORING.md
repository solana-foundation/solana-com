# Authoring and tooling guide: Solana developer docs

The content in `apps/docs/content` is rendered by `apps/docs` with Fumadocs and
served at `/developers/docs` and `/developers/cookbook`. The `/learn` articles
live in `apps/web/content/learn` and are rendered by `apps/web`. This package
(`packages/docs-tooling`) holds the generators and checks for that content; keep
agent and contributor notes out of the content folder.

## Where things live

| Path                                        | What                                                                                                                  |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `apps/docs/content/docs/en/**`              | English docs, served at `/developers/docs/**` (`index.mdx` = folder URL).                                             |
| `apps/docs/content/docs/<loc>/**`           | Translations from Lingo, served at `/<loc>/developers/docs/**`. A page without a translation falls back to English.   |
| `apps/docs/content/cookbook/**`             | Cookbook (English only), `/developers/cookbook/**`.                                                                   |
| `apps/docs/content/navigation/en.json`      | The sidebar and tab navigation (edit by hand).                                                                        |
| `apps/docs/content/navigation/<loc>/`       | `labels.json`: tab and group names, link titles and tags. `en` is generated (`gen:nav-labels`); Lingo translates it.  |
| `apps/docs/content/docs.json`               | Site config read by the docs app: name, footer, `search.prompt`, `seo.metatags`, `markdown.instructions`, 404.        |
| `apps/docs/content/snippets/**`             | MDX snippets that pages import as `/snippets/...`. `examples`, `concepts`, `paths`, and `rpc/surfpool` are generated. |
| `apps/docs/content/{concepts,paths}/`       | Concept and path sources (`*.en.json`) for `gen:concepts` and `gen:paths`; `addresses.json` feeds `gen:addresses`.    |
| `apps/docs/content/legacy-anchors/`         | Old `#anchors` whose section is on another page now, or was cut (`<locale>.json`), for `gen:legacy-anchors`.          |
| `apps/docs/content/styles/*.css`            | Docs styles (theme, no-JS fallbacks, demos, and so on), imported by the docs app.                                     |
| `apps/docs/public/docs-assets/**`           | Images, video, and diagrams served at `/docs-assets/**`.                                                              |
| `apps/docs/public/docs-assets/scripts/*.js` | Page scripts (`rpc-try-it.js`, `run-examples.js`, `playground.js`, `video-chapters.js`, `agent-banner.js`).           |
| `apps/docs/src/fonts/`                      | Brand fonts (`fonts.css`).                                                                                            |
| `packages/docs-examples/`                   | Tested code examples; `blocks.json` files declare the slices pages show.                                              |
| `packages/docs-tooling/data/surfpool/`      | Surfpool JSON schemas for `gen:surfpool`.                                                                             |

Rules for `apps/docs/content`:

- Never add `.md` notes (README, CLAUDE.md, AGENTS.md) to the content folder.
  Put them in `packages/docs-tooling`.
- Folder paths are public URLs. Moving or deleting a page changes its URL and
  needs a redirect in `apps/docs/redirects.ts` (page and `.md` twin). Point
  redirects at the final page (no chains).
- Merging a duplicate page into another: move its unique content first, delete
  the English file and its locale copies, add the redirect, repoint any redirect
  that targeted the removed page, update `navigation/en.json` and inbound links,
  then run `generate` and `verify`.
- English content is not formatted by oxfmt (`.oxfmtrc.json` ignores it, because
  reformatting changes the rendered page). Keep the existing style.
- Translations come from Lingo, never from agents.

## Commands

```bash
pnpm --filter @workspace/docs-tooling verify          # every repo-side check
pnpm --filter @workspace/docs-tooling generate        # every generator, in order
pnpm --filter @workspace/docs-tooling generate:check  # every generator --check
pnpm --filter @workspace/docs-tooling test            # vitest
pnpm --filter @workspace/docs-tooling check-types
pnpm --filter @workspace/docs-tooling cli <command>   # see below
```

CLI commands (`src/cli.ts`). Unknown options are rejected before anything runs.

| Command                               | Purpose                                          |
| ------------------------------------- | ------------------------------------------------ |
| `verify [--skip-generators] [--json]` | All repo-side checks (see "Generate and verify") |
| `nav verify`                          | Navigation coverage (`src/nav/`)                 |
| `examples [--check]`                  | Build runnable example snippets                  |

Package scripts (`pnpm --filter @workspace/docs-tooling <script>`):

| Script                                                            | Entry                                          |
| ----------------------------------------------------------------- | ---------------------------------------------- |
| `verify`, `nav:verify`, `examples:build`                          | `src/cli.ts`                                   |
| `gen:surfpool [--check\|--sync --ref main]`                       | `src/generators/surfpool-rpc.ts`               |
| `gen:paths`, `gen:concepts`, `gen:addresses` `[--sync] [--check]` | `src/generators/{paths,concepts,addresses}.ts` |
| `gen:tags [--check]`                                              | `src/generators/tags.ts`                       |
| `gen:nav-labels [--check]`                                        | `src/generators/nav-labels.ts`                 |
| `gen:legacy-anchors [--check]`                                    | `src/generators/legacy-anchors.ts`             |
| `generate` / `generate:check`                                     | every generator, in dependency order           |
| `diagrams:mermaid`, `diagrams:themes`, `diagrams:fonts`           | `scripts/` (diagram rendering, see below)      |

## Generate and verify

Order (each step is idempotent; re-run from the top after any change):

1. `generate`: `examples:build`, `gen:surfpool`, `gen:paths`,
   `gen:concepts --sync`, `gen:addresses --sync` (concepts reads the path pages,
   so this order), `gen:tags` (after any tab-root title or description change,
   or a new hub), `gen:nav-labels` (after any change to a tab or group name,
   link title or tag in `navigation/en.json`), and `gen:legacy-anchors` (last:
   it reads every page's heading ids).
2. `verify` and `generate:check`, then build the docs app
   (`pnpm --filter solana-docs build`), which compiles every English and
   cookbook page (translations compile on their first request).

`verify` checks (exit 1 on any failure): page counts per collection and language
(report), navigation coverage (`nav verify`: every page in `navigation/en.json`
exists, and every English page is listed once), frontmatter (parses; `type` is
one of `conceptual`, `reference`, `tutorial`, or `guide`), assets (every
`/docs-assets/*` reference exists and every `-light` themed image has its dark
twin), RPC "Try it" (below), and every generator `--check`.

The docs app builds `/llms.txt`, `/llms-full.txt` and the per-section
`/developers/docs/<section>/llms.txt` indexes from the content when it builds;
nothing lists the pages in a committed file. Sections in `UNINDEXED_PREFIXES`
(`apps/docs/src/lib/docs/llms.ts`; Commerce Kit, which is no longer maintained)
are left out of every index but stay in the navigation, search and their `.md`
twins. `/llms.txt` and `/llms-full.txt` (and their `/developers/docs/` copies)
also list the Request for Startups briefs, read from the web messages
(`apps/docs/src/lib/startup-requests-index.ts`).

### Links and anchors

- Link docs pages as `/developers/docs/...`, cookbook pages as
  `/developers/cookbook/...`, and learn articles as `/learn/<slug>`. Other
  solana.com pages are linked as `https://solana.com/...`.
- Heading ids come from @sindresorhus/slugify (`actions.json` ->
  `#actions-json`), not github-slugger (`#actionsjson`). Write anchors in that
  form. Repeated headings are numbered `-1`, `-2`, ... as solana.com/docs always
  numbered them (the third "Output" is `#output-2`).
- Step titles get ids too. Set `id` on a `<Step>` if inbound anchor links matter
  more than the generated slug. A heading can pin its id with `[#id]` at the end
  (`### Using the Solana CLI [#using-the-solana-cli-1]`).
- Older anchors keep working: a heading whose github-slugger id (the form
  solana.com/docs published before, `#actionsjson`) differs from its id also
  answers to that id, unless another element on the page has it (`anchorAliases`
  in `src/lib/docs/rehype-docs-compat.mjs`).

Old links must keep landing on their section. Other sites, search results and AI
agents hold `#anchor` links to every heading the docs have published, in every
locale. Before you rename, move, merge or delete a section:

- **Renamed on the same page** (or merged into another section of it): keep the
  old id in the page's frontmatter, `anchorAliases:` with `old-id: current-id`
  lines. The target can be a heading or a `<Step>` id. The page then renders the
  old id next to the heading, so the link works without JavaScript (see
  `intro/coding-with-agents.mdx`). An alias that another element on the page
  already has is skipped; pin ids with `[#id]` instead.
- **Moved to another page, or cut**: add an entry to
  `apps/docs/content/legacy-anchors/en.json` under the page the old link lands
  on now (after redirects), then run `gen:legacy-anchors`:

  ```json
  {
    "/developers/docs/quickstart": {
      "install-the-solana-cli": "/developers/docs/intro/installation/dependencies#install-solana-cli"
    },
    "/developers/docs/references/terminology": {
      "supermajority": "#confirmed-block"
    }
  }
  ```

  A target is `#id` (same page), `/path#id`, or `/path` (the top of another
  page). For cut content, point at the closest section. When that is the top of
  the page the old link lands on, add no entry: the reader stays at the top, and
  the generator rejects an entry that leads nowhere. When the page has no
  element for a hash, the docs app looks the hash up there and moves the reader
  (`src/lib/docs/legacy-anchors.ts`; the map is fetched only then).

- **Moving or deleting a page**: add its redirect (above) without an `#anchor`
  when its sections went to different places. A redirect's `#anchor` replaces
  the one in the old link, so only the entries in `legacy-anchors` can send each
  old section on. Then move the page's entries to the page it lands on now, and
  repoint entries that targeted it.
- **Renaming or removing a heading that an entry targets**: `verify` fails with
  the entry. Keep the old id in that page's `anchorAliases` (it then stays a
  valid target), or update the entries.

The locale files (`legacy-anchors/<locale>.json`) hold the anchors the old
translated pages published, with the English page's ids as targets: on a
translated page, the generator uses the translated heading at the same position.
Translations come from Lingo; don't hand-edit those entries except to follow a
page move.

## Assets

Assets live in `apps/docs/public/docs-assets/` and are served at
`/docs-assets/<same path>`. Content must use `/docs-assets/...` URLs; `verify`
checks that every reference exists and that every `-light` themed variant has
its dark twin.

Diagrams: `scripts/draw-diagrams.mjs`, `scripts/draw-concepts.mjs`, and
`scripts/brand-diagrams.mjs` draw and restyle the SVGs under
`docs-assets/assets/docs`; `scripts/embed-diagram-fonts.py` embeds subset ABC
Diatype faces (from `apps/docs/src/fonts`) so labels render inside `<img>`.

## Site config and theme

`apps/docs/content/docs.json` holds the site config (keys listed under "Where
things live"). `apps/docs/content/styles/theme.css` is the brand theme. Fonts
live in `apps/docs/src/fonts` (`fonts.css`): ABC Diatype, ABC Monument Extended,
and ABC Favorit Mono. Stylesheets reference them with relative URLs; never use
root-relative `/fonts/` URLs.

Theme rules:

- **Fonts.** Code uses ABC Favorit Mono. Monument is opt-in through
  `className="solana-display"` for hub and landing headings. Image URLs in CSS
  are absolute (`/docs-assets/...`).
- **Colors.** Light mode links use `#7A2FE0` (6.3:1 on white). Dark mode links
  use `#B78AFF` (8.1:1 on black). The dark page background is `#000`, like
  solana.com.
- **Top bar.** The docs header (logo, tabs, search, theme, and language) is
  shared with the /developers landing and kept to one row at every width. Tabs
  and labels come from `navigation/en.json`, including the divider after tab 5
  (Migrate to Solana). Locale pages show the labels from
  `navigation/<loc>/labels.json` (Lingo), English where a label has no
  translation yet. Links from other solana.com pages into the docs open in a new
  tab (`isDocsHref` in `packages/ui-chrome/src/url-config.ts`).
- **RTL (`ar`).** The docs app sets `<html lang="ar" dir="rtl">`. `theme.css`
  flips the text regions (content, header, sidebar, TOC, pagination) to RTL and
  keeps code LTR. An untranslated page served in English at `/ar/...` carries
  `lang="en" dir="ltr"` on its `[data-docs]` container and lays out left to
  right.
- **Theme without JS.** A head script sets the theme class and
  `html[data-theme-preference]` before paint. Without JS neither is set; the
  theme must read in that case too.

Consent and analytics: GTM follows the solana.com cookie consent banner
(`CookieConsent`), the same as every other solana.com page, and loads on
production deployments only.

## Reading without JavaScript

Every page must read completely with JavaScript off. The docs app server-renders
inactive Tabs/CodeGroup panels but hides them
(`src/components/docs/docs-components.client.tsx`); `styles/nojs.css` un-hides
and stacks them when `html:not([data-theme-preference])` (the theme head script
sets that attribute; without JS it never appears). Patterns:

| Need                                  | Use                                                                                                                                                                                                                                                                                                                                                              | Never                                                                                         |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Hide-without-JS-only content          | `className="nojs-only"` (`div` or `span`)                                                                                                                                                                                                                                                                                                                        | raw `<noscript>` (stripped)                                                                   |
| Collapsible                           | `<Accordion>` / `<Expandable>` (native `<details>`)                                                                                                                                                                                                                                                                                                              | raw `<details>`, `<abbr>` (stripped)                                                          |
| Tooltip text                          | `<Tooltip tip="T">x</Tooltip><span className="nojs-only"> (T)</span>` (sibling, not child)                                                                                                                                                                                                                                                                       | text only in `tip`                                                                            |
| Mermaid                               | keep the fence and put a `<div className="sol-mermaid" data-fallback="mermaid" data-mermaid="<hash>">` with the pre-rendered light/dark SVGs right after it (copy one from `docs/en/payments/send-payments/verify-address.mdx`; `pnpm --filter @workspace/docs-tooling diagrams:mermaid` draws `<hash>*.svg`, then run `diagrams:fonts`); caption `.sol-caption` | a fence without the figure                                                                    |
| iframe / YouTube                      | `<Frame><iframe/></Frame>` plus a plain link right after (no iframe is in the server HTML; nojs.css hides the empty box)                                                                                                                                                                                                                                         | iframe alone                                                                                  |
| Video chapters / video cards          | chapter links in `<div className="sol-chapters" data-video="<id>">` seek the embedded player in place, cards in `<div className="sol-video-modal">` open a dialog (`video-chapters.js`, `styles/video.css`); both are plain `youtu.be` links without JS                                                                                                          | links that only work with JS                                                                  |
| Embedded YouTube video                | a server-rendered `a.sol-yt` poster (thumbnail and play button; copy one from `docs/en/tokenization/nav-strikes.mdx`) that `video-chapters.js` swaps for the autoplaying player in place; without JS it links to YouTube                                                                                                                                         | a separate "Watch on YouTube" link (the poster is the link)                                   |
| Snippets that must render server-side | default-imported MDX snippet with string props, or page-local `export const`                                                                                                                                                                                                                                                                                     | `/snippets/*.jsx` components or JSX expression children `{"…"}` inside snippets (client-only) |
| Code in several languages             | `<CodeGroup>` (titles = tab labels; without JS panels are numbered `1 · …` to match the tab row)                                                                                                                                                                                                                                                                 |                                                                                               |

`expandable` code blocks: the docs app server-renders every line but collapses a
block longer than eight lines to a window behind an expand button that needs JS
(`CodeBody` in `src/components/docs/docs-components.tsx`): lines 1–5, or, when
the block has `focus` lines (else `highlight` lines) below line 5, those lines
(up to 16 rows) with one line of context. Expanding keeps them where they are on
screen. `nojs.css` un-collapses them without JS and hides the inert button.

Known limit: stacked CodeGroup panels without JS are labelled `n · <language>`,
so match them to the numbered tab row (`2 · Kit`).

## Component and content notes

- **Frontmatter.** `"og:title"` and `"twitter:title"` set a social title that
  differs from `title`; the docs app builds `<title>` from `og:title` when set,
  else `<title> - Solana Developer Docs` (`src/lib/docs/metadata.ts`).
  `docs/tools/microscope` keeps an external `url` (sidebar link); no other page
  may have `url`.
- **RPC.** API method pages must not use `mode: wide` (RequestExample needs the
  default layout). Nested fields: the first level is `defaultOpen`. Surfpool
  snippets are generated (`gen:surfpool`) from `data/surfpool/*.json`;
  `data/surfpool/upstream.json` is the 3-way merge base for `--sync --ref main`.
- **RPC "Try it".** `/docs-assets/scripts/rpc-try-it.js` (styles
  `styles/rpc-try-it.css`) puts a "Try it" bar under the header of every
  `rpc/http/*` and `rpc/websocket/*Subscribe` page (every locale). It opens a
  dialog that sends the page's example to devnet, testnet, or mainnet-beta
  straight from the browser (POST, or a WebSocket for subscriptions). There is
  no marker: the request is read from the first `<RequestExample>` fence
  (`bash cURL` with `-d '<json>'`, or `json WebSocket`), whose `"method"` must
  match the page slug. `verify` ("RPC Try it", `src/verify/rpc-try-it.ts`) fails
  on an English page that breaks this. Mainnet-beta answers browsers only from
  allowlisted origins (solana.com): on localhost or a Vercel preview it returns
  403, which the dialog explains. On `getSlotLeaders`, whose example start slot
  goes out of range after about ten epochs, the dialog sends the selected
  network's current slot (`getSlot`) instead while the request is unedited.
- **Runnable examples.** Write code with `#region` markers in
  `packages/docs-examples`, add the block to that folder's `blocks.json`, record
  with
  `RECORD_OUTPUT=1 pnpm --filter @workspace/docs-examples exec vitest run <dir>`,
  run `pnpm --filter @workspace/docs-tooling examples:build`, then
  `import X from "/snippets/examples/<id>.mdx"` and `<X />`.
- **Walkthroughs with a code panel.** `<Steps codePanel>` shows each step's code
  in a sticky panel beside the steps, from 1280px wide while "On this page"
  shows; narrower, with Ask AI docked under 58rem, and without JS the steps read
  inline as before. The Markdown output (`.md` twins, llms-full.txt) does not
  change: `remark-docs-compat` cuts `codePanel` and the `panel` marks from it.
  Rules:
  1. Put `codePanel` on a `<Steps>` at the top level of the page, not inside
     another component and not in a snippet (no `panel` marks in snippets
     either).
  2. Unmarked block: a step's panel code is its one top-level code element (a
     fence, a `<CodeGroup>` or a `<Tabs>`). A step with no code element, or with
     several, has no panel of its own.
  3. Marked block (any fence in it ends with `panel`): only marked fences go to
     the panel and everything else stays in the text. In a step, marked fences
     must be next to each other (only blank lines between); they stack in the
     panel in source order. `panel` is the last word of the fence meta, after
     `focus=`, `expandable` and the rest. Give marked fences a title.
  4. A step without panel code keeps the most recent earlier panel.
  5. Use it for walkthroughs where the steps build or explain one file, or a few
     files; not for setup or command lists, or single-step blocks.

  ````mdx
  <Steps codePanel>
    <Step title="Add the dependency">
      Add `solana-program` to the manifest.

      ```toml Cargo.toml focus={6-7} panel
      …
      ```

    </Step>
  </Steps>
  ````

  `remark-docs-compat` enforces rules 1 and 3 at build time. The content test
  (`apps/docs/src/__tests__/lib/docs/code-panel-content.test.ts`) checks rule 2,
  that translations keep the markers, and the number of English walkthroughs
  (update it when you add one).

- **Legacy web3.js notice.** Code for `@solana/web3.js` 1.x carries
  `<LegacyWeb3jsNotice />` on a line of its own, where that code starts: under a
  `### Web3.js (legacy)` heading (after its intro sentence), first in a
  `<Tab title="Web3.js (legacy)">`, right before a `Web3.js (legacy)` fence in a
  `<CodeGroup>` (the group shows it at the top of that fence's panel), or before
  unlabelled 1.x code. Repeat it in each `##` section that has 1.x code, since
  readers arrive by deep links and search results. Not on output fences, Web3.js
  v3, Kit, or the RPC `web3.js` samples (they run on v1 and v3).
  `remark-docs-compat` expands the tag at compile time into a `<Warning>`, so
  the HTML, search and the Markdown twin carry the text; no import. The wording
  is `LEGACY_WEB3JS_NOTICE_SOURCE` in `remark-docs-compat.mjs`. Generated
  snippets add the tag themselves: `examples:build` marks a tab as legacy when
  its source imports `@solana/web3.js-legacy`, or when its title names web3.js
  and says "legacy" (`Web3.js (legacy)`) and its source doesn't import
  `@solana/web3.js-v3`; a bare "legacy" (a legacy transaction) doesn't count.
  Override with `"legacy": true|false` on the tab. A page whose blocks are all
  legacy-only sets `"legacyNotice": false` on them and places one tag itself
  (`cookbook/transactions/lookup-tables`, `durable-nonces`).
- **Open tutorial in Playground.** A tutorial has at most one Playground entry
  point: a block at the top of its intro page. Code blocks (cookbook, reference,
  tutorial steps), demo terminals, the stepper, and step pages have no
  Playground control; do not add one. `gen:paths` writes the block as
  `snippets/paths/<lang>/<key>/playground.mdx` from the tutorial's example
  folder (the folder the demo outputs live in, else the single
  `packages/docs-examples/paths/*/<key>` folder), in one of two kinds
  (`src/examples/playground.ts`); other tutorials get none. Import it on the
  intro page only, right after the first paragraph:
  `import Playground from "/snippets/paths/en/<key>/playground.mdx";` and
  `<Playground />`. The block is a purple panel (`styles/playground.css`): a
  bold lead, one line of text, and a white button. The wording is shared by
  every tutorial, in `_ui` (`playgroundLead`/`playgroundRunLead`, the note, the
  button label); a note for one tutorial (a step its file leaves out) goes in
  the page text right after the block (see `quickstart.mdx`). Both kinds open
  the new Solana Playground at one origin, `CONFIG.origin` in `playground.js`
  (`https://playground.solana.com`): `gen:paths` reads it for the generated Run
  href, so run `gen:paths` after changing it.
  - **Program tutorials get no Playground button for now.** Tested 2026-11-18:
    Playground's Anchor 1.1.2 build server ("Solana Playground links in page
    text" below) builds `programs/build-first-program` unchanged, and the
    program deploys to devnet from the Playground wallet (about 0.79 SOL). But
    the server returns no IDL: Interact shows "This program has no IDL" and
    calls `initialize` and `increment` only after the reader uploads one, and
    Playground can't build it (its terminal doesn't support `anchor idl build`;
    its "Build the IDL locally" guide needs Docker or a local Anchor toolchain).
    So the block's `playgroundNote` ("call its instructions, with nothing to
    install") isn't true yet. As of 2026-11-19, before production's pending
    rebuild, the live client also still calls the old Anchor 0.29 host, whose
    CORS list leaves out `playground.solana.com`, so nothing builds there yet.
    So `PLAYGROUND_PROGRAMS` in `src/examples/playground.ts` is `false`:
    `gen:paths` writes no block for a program tutorial (a folder kind in
    `PLAYGROUND_KINDS`: Anchor/Native), not even the Run link, and no page
    hand-writes one (the docs-tooling tests fail on any `data-pg-open` in
    `apps/docs/content`). Don't link a docs program into Playground any other
    way either: program pages use the local Anchor 1.1.2 workflow ("Solana
    Playground links in page text" below). To bring it back: (1) on
    `playground.solana.com`, signed in with GitHub, open each program folder at
    `<origin>/github/<source>/<folder>`, then build, deploy, and call its
    instructions on devnet there (Interact tab); (2) ship the IDL, unless
    Playground's `/build` returns one by then: commit the `anchor idl build`
    output (for example `programs/<name>/idl/<crate>.json`) with a test that
    keeps it in sync, and link it as a download, because the import keeps only
    `src/**.rs`, `client/**.{js,ts}` and `tests/**.{js,ts}`, so no `.json` file
    reaches Playground; (3) set `PLAYGROUND_PROGRAMS` to `true`, update the test
    that asserts it's `false`, and run `gen:paths`; (4) hand-write the block on
    single-page program tutorials (the markup `renderPlaygroundBlock` writes,
    `_ui` `playgroundLead`, `playgroundNote`, `playground`; `gen:paths` writes
    none for a page that isn't in `paths.en.json`, such as
    `build-first-program`), with a note that names the GitHub sign-in and the
    IDL upload, under a heading that names the Playground steps that page needs
    (sign in with GitHub, connect the Playground wallet, fund it, Build, Deploy,
    upload the IDL, Interact), with the labels Playground shows then.
  - **How the program button works** (for when it comes back): "Open tutorial in
    Playground" is `<a className="sol-pg-tut" data-pg-open="<folder>">`.
    `playground.js` links it (new tab) to
    `<CONFIG.origin>/github/<CONFIG.source>/<data-pg-open>`, GitHub's own path
    after `/github/`. `source` is the one owner/repo/ref value in
    `playground.js` (`CONFIG.source`, `solana-foundation/solana-com/tree/main`):
    GitHub's path without the host (never `https://` or `github.com/`), and the
    ref may not contain `/`. The old Playground's form
    (`beta.solpg.io/github.com/<source>/<folder>`) is a 404 on the new one; the
    tests fail on it. Linked folders must exist at that ref on GitHub, so a
    folder added in a pull request opens only after it merges (test it with your
    fork's `<owner>/solana-com/tree/<branch>`). Each import costs one
    unauthenticated GitHub API request for the whole repository's file list (60
    per hour per reader IP; Playground refuses the import if GitHub truncates
    the list) plus one `raw.githubusercontent.com` download per file. Playground
    keeps only `src/**.rs`, `client/**.{js,ts}` and `tests/**.{js,ts}`: no
    `Cargo.toml`, `Anchor.toml` or Rust tests, so its `test` command writes its
    own default test. The project is temporary: reloading the link imports the
    folder again and drops the reader's edits.
  - **TypeScript tutorials whose folder has a `playground.ts`** get "Run in
    Playground" (`_ui` `playgroundRunLead`, `playgroundRunNote`,
    `playgroundRun`, `playgroundNewTab`): a plain link (new tab,
    `rel="noopener noreferrer"`, its accessible name says so) that opens that
    one file in the new Playground,
    `<origin>/open#v=1&name=<key>.ts&title=<name>&from=<page>&sol=0.02&code=<file>`
    (the file as stored raw DEFLATE, base64url). The link is in the server HTML,
    so it works without JavaScript. `playground.ts` is the tutorial's steps in
    one script, with the step files' names, amounts and output, and step
    comments with the page's step names. It may import only
    `PLAYGROUND_PACKAGES` (no `@solana-program/token`), with no relative or
    Node.js imports and no `process`, never contains `window`, `globalThis`,
    `document`, `location`, `top` or `chrome` (Playground refuses a file with
    any of them anywhere, comments and words like "stop" included), and stays
    under 100 KiB (`gen:paths` fails otherwise); it connects with
    `solanaDevnetRpc()` and signs with `signerFromFile("wallet.json")`, the
    reader's Playground wallet (the docs-tooling tests check both). Its own test
    (see `paths/start/quickstart/playground.test.ts`), which CI runs on every
    change in `packages/docs-examples`, checks that the generated link carries
    the current file and that the file passes these rules, then runs it against
    Surfpool from a wallet funded with exactly the link's `sol`
    (`PLAYGROUND_SOL`) and compares each step's output with the step file's
    `.output.txt`. That run checks behaviour and the SOL budget on
    docs-examples' package versions, not on Playground's (both are listed at
    `PLAYGROUND_PACKAGES`): when either side changes them, open the generated
    link and run the file in Playground again. Its requests go from the reader's
    browser to public devnet, which limits requests per IP, so keep its
    transactions and reads few. In the Markdown output (`.md` twins,
    llms-full.txt) `remark-docs-compat` replaces the link with one line,
    `Run in Playground: open <page> in a browser.`, so the file's base64 stays
    in the HTML only. `from` is the page Playground links back to, and it
    ignores anything but https pages on solana.com: the generated href carries
    the intro page in the snippet's language, and `playground.js` replaces it
    with `https://solana.com` plus the path the reader is on (locale prefix
    included).
- **Solana Playground links in page text.** Link only the new Playground, and
  test the page's steps there end to end. The docs never link `beta.solpg.io`
  (the old Playground, which builds with Anchor 0.29) or the temporary hosts
  `solana-playground-two.vercel.app` and `solana-playground-teal.vercel.app`,
  and contain no pre-1.x Anchor code.
  - **`https://playground.solana.com`** (the new Playground, `CONFIG.origin`)
    builds with Anchor 1.1.2 (anchor-lang 1.1.2, solana-program 3.0.0;
    solana-playground master f64aaff4) and has no Anchor 0.29 CLI. It builds
    through its own `/api/build-server` route, for readers signed in with GitHub
    only: signed out, the Build stage shows **Sign in with GitHub** and the
    terminal prints "Sign in with GitHub to build." Its in-app devnet airdrop
    needs the sign-in too (its **Open the web faucet** link doesn't). The server
    returns no IDL, so Interact calls a program only after the reader uploads
    one, and Playground can't build it. Its terminal (`solana`, `spl-token`) and
    "Run in Playground" files build nothing and need no sign-in
    (`tokens/quickstart`, the quickstart's Run link). A page that sends readers
    there to build tells them to sign in with GitHub before Build, and names the
    IDL upload if it uses Interact.
  - **Program pages use the local Anchor 1.1.2 workflow** until the new
    Playground returns an IDL: `anchor init`, `anchor build`, then `anchor test`
    (or `solana-test-validator` with `anchor program deploy`), as in
    `programs/build-first-program`, with no Playground step.
    `tokens/extensions/transfer-hook` and the `cookbook/games` tutorials
    (`hello-world`, `store-sol-in-pda`, `interact-with-tokens`) run this way.
    Port older Anchor code to 1.x and test it locally before it goes on a page
    (`CpiContext::new` takes the program ID; `anchor_lang::solana_program` has
    no `native_token`; a transfer hook sets `#[instruction(discriminator = …)]`
    instead of a `fallback`).
- **Terminal panels (job paths).** A recorded output with a `<stem>.run.json`
  next to its `<stem>.output.txt` renders as a terminal panel
  (`src/lib/terminal.ts`, styles `styles/demo.css`, behaviour `run-examples.js`)
  instead of the plain Run block. `run.json`:
  `{ "title"?, "pending"?: "tx"|"http"|"call", "commands": [{ "at": <output line>, "cmd": "await payStore(customer, order)", "prompt"?: "$" }], "badges": [{ "tone": "ok"|"error"|"warn"|"info", "label": "Confirmed" }] }`.
  Commands show the call the page teaches (`payStore(...)`, `fetch(...)` with
  `X-PAYMENT`, a real shell command), never the recording harness's `demo*`
  helpers, which no page shows; badges summarize what the output shows (decoded
  errors such as `Failed: Account is frozen (Custom: 17)`, HTTP status). Never
  edit the output text itself. The whole output is in the server HTML (wrapping,
  full base58 values); with JS the screen starts at the prompt and Run streams
  the lines back in, values shorten to `F6ks…JeUg` (full value in `title`, click
  to copy). Panels show the environment as "Local test network (Surfpool)"; do
  not label them as a replay or a recorded run, and never claim the code runs in
  the reader's browser or on a live network.
- **Agents pages.** `docs/tools/ai` ("Build onchain AI agents", Resources >
  Build apps, and the "Onchain AI agents" card on `docs/tools/index`) is about
  agents that transact (SendAI Agent Kit, Eliza, GOAT, LangChain, onchain agent
  programs), not coding assistants (`intro/coding-with-agents`, "Build with AI
  agents"); the two pages link to each other. The Video tutorials tab lists the
  `video-guides` pages.
- **Cross-tab cards.** A `<Card>` on a Payments, Assets, or Markets page whose
  href is filed under another tab in `navigation/en.json` carries the `arrow`
  prop (a small ↗, server-rendered, light and dark). Update it by hand after
  moving pages between tabs.
- **Program examples.** `packages/docs-examples/programs/<name>/` holds Anchor
  workspaces whose files a page shows through `blocks.json` (for example
  `programs/build-first-program`, the "Build your first program" page). They
  have no Playground button for now ("Open tutorial in Playground" above); when
  it comes back, the button opens the program crate
  (`programs/<name>/programs/<crate>`).
- **Navigation.** Edit `navigation/en.json` by hand. A tab can list `pages`
  directly instead of `groups` (Start here does): its pages render as plain
  sidebar entries with no group header, and a nested group (the Quickstart box)
  renders as a collapsible entry. Pages that should not show in the sidebar
  (`docs/tags`) sit in `hidden: true` tabs. Then run `gen:nav-labels`: it writes
  every tab and group name, link title and tag to `navigation/en/labels.json`,
  keyed by the slug of the English label, which Lingo translates to
  `navigation/<loc>/labels.json` (`{}` until it has). Renaming a label changes
  its key, so its translations wait for the next Lingo run. Page titles in the
  sidebar come from each page's frontmatter.

## Path and concept components

Generators:
`pnpm --filter @workspace/docs-tooling gen:concepts|gen:paths|gen:addresses [--sync] [--check]`
(`src/generators/*.ts`). Output under
`apps/docs/content/snippets/{concepts,paths}/<lang>/` is generated: never edit
it, and never put hand-written files there (the generator refuses to delete
them, and `--check` fails). `--check` fails on stale, missing or orphaned output
and on pages that `--sync` would change (`--check` runs the page sync in memory,
with or without `--sync`, and never writes).

Sources: `apps/docs/content/concepts/concepts.<lang>.json`,
`apps/docs/content/paths/paths.<lang>.json`, `apps/docs/content/addresses.json`
(plus optional `addresses.<lang>.json` with `_ui.cta` and per-address `label`
overrides). A locale JSON only overrides text: keys, order, hrefs, `first`, demo
components and recorded-output paths always come from English. If the locale
page exists, links point at `/<loc>/…`. Otherwise they point at the English
page. This holds even when a locale has no concepts JSON yet: the chip text is
English, but the link goes to the translated page.

**Rule for anything that must read without JavaScript.** Never use `{…}`
expression children in an MDX snippet, or raw `<nav>`, `<details>`, `<noscript>`
and `<abbr>`: use the patterns below and under "Reading without JavaScript",
which have no-JS styles.

| Want                                     | Write                                                                                                                                                                                                                                                                                                      |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Concept card                             | `import Accounts from "/snippets/concepts/en/account.mdx"` then `<Accounts />`                                                                                                                                                                                                                             |
| "In short" on a concept's canonical page | `## In short`, then `<Short />` from `…/<key>.short.mdx`, then `<UsedIn />` from `…/<key>.used-in.mdx`                                                                                                                                                                                                     |
| Inline concept chip                      | `<span className="sol-chip" data-concept="account">accounts</span>`, then run `gen:concepts --sync`. Sync expands it into a Tooltip plus a `nojs-only` "(Accounts: …)" fallback that contains a real link. `<Tooltip data-concept="account">accounts</Tooltip>` is accepted too.                           |
| Coverage table (How Solana works root)   | `import Coverage from "/snippets/concepts/en/coverage.mdx"`                                                                                                                                                                                                                                                |
| Path stepper                             | `/snippets/paths/en/<path>/stepper-<n>.mdx`: n = 0 on the path intro page, n = step number on step pages                                                                                                                                                                                                   |
| Next-step card                           | `/snippets/paths/en/<path>/next-<n>.mdx`: n = 0 on the intro page, n = step number on step pages. The last step has one only if `after` is set.                                                                                                                                                            |
| Path card (job picker, hubs)             | `/snippets/paths/en/<path>/card.mdx`                                                                                                                                                                                                                                                                       |
| Demo (step 1 pages)                      | `/snippets/paths/en/<path>/demo.mdx`: one server-rendered terminal panel (stage, numbered steps, every step's output with the prompts and badges from its `run.json`). Without JS it reads in full; with JS it runs step by step (Next step / Run all). A demo with a missing output gets no Run controls. |
| Address mention                          | ``<span className="sol-address" data-address="EPjF…Dt1v">`EPjF…Dt1v`</span>``, then run `gen:addresses --sync`. The address must be in `addresses.json`. Never inside code or recorded output. `--report` lists unmarked prose mentions.                                                                   |

Avoid chips and address mentions inside GFM tables: syncing re-pads the whole
table (codec behaviour), so the diff is not local. The generators warn when they
find one.

Backlinks ("You've used this in") and the coverage table are computed from the
English path pages (intro and steps in `paths.en.json`). A page _introduces_ a
concept when it imports `/snippets/concepts/<lang>/<key>.mdx`. It _mentions_ the
concept when it has a `data-concept="<key>"` chip. Re-run `gen:concepts` after
editing a path page.

### Fit check (pattern, no component)

```mdx
<Columns cols={2}>
  <Card title="A good fit if" icon="check" color="#16a34a">
    - …
  </Card>
  <Card title="Not the right fit if" icon="x" color="#dc2626">
    - …
  </Card>
</Columns>
```

Styles: `styles/concepts.css` and `styles/stepper.css` (light and dark through
`html.dark`; tokens `--solui-*`). No-JS fallbacks rely on the `.nojs-only` rules
in `styles/nojs.css`.
