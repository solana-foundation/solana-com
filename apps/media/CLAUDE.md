# Solana Media - Blog & News

> See root `/CLAUDE.md` for monorepo-wide configuration and shared tooling.

## Overview

The Solana blog and media site, powered by Keystatic for content management.
Includes blog posts, podcasts, and marketing content with a visual CMS editing
experience.

**Package name**: `solana-com-media` **Default port**: 3002 **Asset prefix**:
`/media-assets`

## Tech Stack

- **Framework**: Next.js 15 (App Router) with next-intl
- **CMS**: Keystatic (Git-backed headless CMS)
- **Styling**: Tailwind CSS 4.x (latest), tw-animate-css
- **Animation**: Motion (formerly Framer Motion)
- **Code Highlighting**: Shiki
- **Diagrams**: Mermaid
- **UI Components**: Radix UI, Headless UI

## Project Structure

```
apps/media/
├── app/
│   ├── [locale]/              # Locale-based routing
│   │   ├── news/              # Blog posts listing
│   │   ├── podcasts/          # Podcast shows and episodes
│   │   ├── changelog/         # Product changelog
│   │   ├── reports/           # Report pages
│   │   └── upgrades/          # Network upgrade articles
│   ├── keystatic/             # Keystatic admin interface
│   └── api/                   # Keystatic and content metadata APIs
├── components/
│   ├── blocks/                # Content block components
│   ├── layout/                # Layout components
│   ├── podcast/               # Podcast components
│   ├── post/                  # Blog post components
│   ├── ui/                    # UI primitives
│   ├── magicui/               # Magic UI effects
│   └── motion-primitives/     # Animation primitives
├── content/                   # Keystatic content (MDX/JSON)
│   ├── authors/               # Author profiles
│   ├── categories/            # Post categories
│   ├── ctas/                  # Call-to-action blocks
│   ├── global/                # Global settings
│   ├── links/                 # Link collections
│   ├── podcasts/              # Podcast episodes
│   ├── posts/                 # Blog posts (MDX)
│   ├── releases/              # Protocol version records for upgrade content
│   ├── reports/               # Ecosystem research reports
│   ├── upgrades/              # Network upgrade articles
│   ├── switchbacks/           # Switchback sections
│   └── tags/                  # Content tags
├── keystatic.config.tsx       # Keystatic configuration
├── lib/                       # Utility libraries
│   └── keystatic/             # Keystatic component blocks
├── i18n/                      # i18n configuration
├── scripts/                   # Build scripts
├── public/                    # Static files
│   └── uploads/               # Media uploads
```

## Local Development

```bash
# Development
pnpm dev

# Build for production
pnpm build

# Lint and format
pnpm lint:fix

# Clean generated files
pnpm clean
```

## Keystatic Configuration

### Collections

Defined in `keystatic.config.tsx`:

- **Post** - Blog posts with rich content blocks
- **Podcast** - Podcast episodes with audio links
- **Author** - Author profiles
- **Category** - Post categories
- **Tag** - Content tags
- **CTA** - Call-to-action blocks
- **Switchback** - Alternating content sections
- **Link** - Reusable link collections

### Singletons

- **Global** - Site-wide settings

### Admin Interface

Access the CMS at `/keystatic`:

- Visual editing interface
- Media management (uploads to `public/uploads/`)
- **Local mode** for development (filesystem storage, no auth needed)
- **GitHub mode** for production (users authenticate via GitHub OAuth)

### Authentication

Keystatic uses a **GitHub App** (not an OAuth App) for production access:

1. Deploy with GitHub storage enabled (`NEXT_PUBLIC_KEYSTATIC_LOCAL` unset or
   false)
2. Visit `/keystatic` and click "Create GitHub App"
3. Keystatic walks you through GitHub's app creation wizard
4. Env vars (`KEYSTATIC_GITHUB_CLIENT_ID`, etc.) are auto-generated
5. Users with repo write access can edit directly; others create PRs via forks

### Environment Variables

```bash
NEXT_PUBLIC_KEYSTATIC_LOCAL                          # Set "true" for local mode (filesystem storage)
KEYSTATIC_GITHUB_CLIENT_ID               # GitHub App client ID (auto-generated)
KEYSTATIC_GITHUB_CLIENT_SECRET           # GitHub App client secret (auto-generated)
KEYSTATIC_SECRET                         # Session signing secret (auto-generated)
NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG    # GitHub App slug (auto-generated)
```

## Content Authoring

### Blog Posts

Posts are MDX files in `content/posts/`:

```mdx
---
title: Post Title
date: 2024-01-15
author: content/authors/name.json
category: content/categories/tech.json
tags:
  - content/tags/solana.json
heroImage: /uploads/hero.jpg
---

Content here with **markdown** support.
```

### Content Blocks

Posts can include rich content blocks:

- Code blocks with Shiki highlighting
- Embedded tweets (react-tweet)
- Video embeds (react-player)
- Mermaid diagrams
- Custom CTA blocks

### Podcasts

Podcast episodes link to Simplecast:

- `SIMPLECAST_API_KEY` - API access
- `SIMPLECAST_PODCAST_ID` - Podcast identifier

### Upgrade Articles

Articles in `content/upgrades/` follow a specific voice, structure, and
Keystatic frontmatter shape. See
[`content/upgrades/AGENTS.md`](./content/upgrades/AGENTS.md) before drafting or
editing one.

## Content Security

Editor MDX is compiled and executed on the server by `next-mdx-remote/rsc`, so a
post body is code. The content pipeline therefore enforces a markup-only
authoring surface; keep these rules when adding components or options:

- `lib/mdx-security.ts` `remarkRejectMdxCode` runs on every `MDXRemote` call. It
  fails compilation for `import`/`export` and for any `{expression}` or
  `prop={expression}` that is not a plain literal (`autoPlay={false}` and
  `width={600}` are fine; `{process.env.X}` is not). Never render content
  without it, and never add `rehype-raw`.
- `__tests__/mdx-security.test.ts` compiles every file under `content/` with the
  guard. A new post that fails it should be rewritten, not exempted.
- Legacy `<gallery images={…}>` props are rewritten to a string by
  `lib/mdx-preprocess.ts` and parsed back with `parseLiteral`, never evaluated.
- Iframe embeds accept only `https:` URLs on `EMBED_HOST_ALLOWLIST`, run
  sandboxed with a fixed `allow` policy. Add a host to the allowlist rather than
  loosening the check.
- Editor-supplied URLs (links, CTA buttons, report PDFs) pass through
  `safeHref`; `javascript:`, `data:` and protocol-relative values render without
  an href.
- `/api/link-image` and `/api/link-metadata` were removed: the media host also
  serves `/keystatic`, so nothing on this origin may proxy arbitrary remote
  content. Keep `/keystatic` off solana.com.
- Content changes are reviewed as code (`apps/media/content/` has code owners);
  preview deployments render unreviewed content, so preview environments must
  not hold production secrets. Decisions and status live in Linear ECO-957.

## Key Dependencies (App-Specific)

- `@keystatic/core`, `@keystatic/next` - CMS framework
- `shiki` - Code syntax highlighting
- `react-tweet` - Twitter/X embeds
- `react-player` - Video playback
- `mermaid` - Diagram rendering
- `feed` - RSS feed generation
- `rss-parser` - RSS parsing
- `motion` - Animations
- `usehooks-ts` - React hooks collection

## API Routes

- `/news/rss.xml`, `/news/google-news.xml`, `/news/sitemap-news.xml` - News
  feeds and sitemap
- `/changelog/rss.xml` and `/podcasts/sitemap.xml` - Changelog feed and podcast
  sitemap
- `/api/posts/latest`, `/api/reports/latest`, `/api/links/latest` - Content
  metadata APIs
- `/api/developer-updates/latest` - Runtime feed for the developer hub,
  aggregating the latest developer news, changelog, upgrade, and protocol
  version records
- `/api/podcasts/[slug]/episodes` - Podcast episode API
- `/api/keystatic/[...params]` - Keystatic API (GitHub OAuth callbacks, content
  operations)

## Build Process

The build runs:

1. Next.js build (includes Keystatic)
2. Conditional local vs GitHub mode based on `NEXT_PUBLIC_KEYSTATIC_LOCAL`

## Lint-Staged Configuration

Pre-commit formatting:

- JS/TS files: oxlint + oxfmt
- MDX/MD files: oxfmt
- JSON/YAML files: oxfmt

## Image Handling

- Local uploads: `public/uploads/`
- Remote images allowed only from the hosts in `next.config.ts`
  `images.remotePatterns` (podcast CDNs, two CloudFront distributions and the
  Foundation's Cloudinary path); multi-tenant hosts such as `*.vercel.app` are
  deliberately not allowed

## Gotchas

1. **Local Mode**: Set `NEXT_PUBLIC_KEYSTATIC_LOCAL=true` to use filesystem
   storage (no GitHub auth needed)
2. **GitHub Mode**: Requires a GitHub App — run the setup flow at `/keystatic`
   to auto-generate env vars
3. **Public Repo**: Since the repo is public, any GitHub user can authenticate.
   Users with write access edit directly; others fork and create PRs
4. **Asset Prefix**: All assets served from `/media-assets/` path
