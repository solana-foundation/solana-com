# `@workspace/ecosystem-data`

Shared ecosystem company data, wallet and RPC directory data, and logo assets
for the monorepo.

## Purpose

This package stores company, wallet, and RPC provider information as atomic
records and lets apps compose those records into event sponsors, wallet
directories, or other ecosystem listings.

The package owns:

- canonical company records
- canonical wallet records and wallet filter tags
- canonical RPC provider records, per-feature evidence, and filter IDs/groups
- canonical imported company assets
- canonical imported wallet icon assets
- selectors for reading company data and logos
- audit tooling for registry and asset completeness

The package does not own app-specific augmentation.

## Package model

The model separates canonical records from consuming-app composition:

1. atomic company data
2. atomic wallet data
3. atomic RPC provider data
4. composable app-level references

Atomic company data lives in a single company record and includes:

- company identity
- optional package profile enrichment
- logo variants
- reusable URLs and descriptions

Each company record is stored as its own module:

```text
packages/ecosystem-data/src/companies/records/<company-slug>.ts
```

The registry composes those atomic modules into the exported lookups and
selectors.

Atomic wallet data lives in:

```text
packages/ecosystem-data/src/wallets/
├── wallet-data.ts   # canonical wallet records, keyed by slug (single source of truth)
├── taxonomy.ts      # category/platform/feature metadata (labels + descriptions)
└── index.ts         # data-only re-exports
```

Wallet records include researched wallet identity, optional short taglines,
descriptions, website URLs, platforms, categories, feature tags, and icon
assets. There are no override layers or standalone alias maps: each record
carries its own optional `companyId` (link into `src/companies`) and `aliases`
(alternate product names). This module exports data and types only — directory
entry building, filtering, label lookup, and icon fallback logic live in the
consuming app (`apps/web/src/app/[locale]/wallets/`). Apps should load wallet
directory entries from these shared wallet records instead of fetching,
hydrating, or displaying external discovery metadata at runtime. Wallet research
starts from these canonical records and uses current web research to discover
and cross-check candidates before reviewed fields are published back into the
package. The live wallet page uses package-owned data only; it does not fetch or
merge an external wallet dataset at runtime.

Atomic RPC data lives in:

```text
packages/ecosystem-data/src/rpc/
├── provider-data.ts # canonical providers, company links, and nested feature evidence
├── taxonomy.ts      # stable filter IDs and groups
└── index.ts         # data-only exports
```

Import `@workspace/ecosystem-data/rpc` for providers, evidence types, and filter
IDs/groups, or `@workspace/ecosystem-data/rpc-taxonomy` for taxonomy only. Each
provider owns its `id`, `name`, human-facing `url`, optional `companyId`, and
feature evidence (`sourceUrl`, `checkedOn`). An absent feature means unknown.
Provider identities and affirmative evidence must be edited here, without
app-owned override maps. Company links reference existing company records;
product-specific URLs remain on provider records.

The web app composes these records with its own `/data` benchmark mappings and
latency helpers. Rendering, alphabetical/default and randomized presentation,
URL state, filtering, comparisons, localized labels/definitions, and translated
source notes stay in the app/i18n layer. The package does not import the web app
or contain benchmark URLs, metrics, or React components. Research audits are
historical evidence, not a second live publishing registry.

Use the package-owned research and validation commands:

```bash
pnpm --filter @workspace/ecosystem-data rpc:research-queue
pnpm --filter @workspace/ecosystem-data rpc:research-queue -- --id helius
pnpm --filter @workspace/ecosystem-data rpc:research-queue -- --stale-before 2026-01-01
pnpm --filter @workspace/ecosystem-data rpc:validate
pnpm --filter @workspace/ecosystem-data test
```

The stale filter checks each affirmative claim's date and also includes records
with no evidence. Missing filters remain explicitly unknown; a fresh date on one
claim does not refresh the whole provider. Research follows
[`rpc-filter-research`](../../skills/rpc-filter-research/SKILL.md). Run web
integration checks after changing canonical RPC data as documented there.

Composable event or campaign data should live in the consuming app and reference
those company records by `companyId`. For `apps/accelerate`, the JSON files
remain the source of truth for sponsor augmentation.

## Asset layout

Each company gets its own asset folder:

```text
packages/ecosystem-data/assets/companies/<company-slug>/
```

Example:

```text
packages/ecosystem-data/assets/companies/jito/
  logo-light.svg
  logo-dark.svg
  logo-monotone.svg
```

Do not add new files to a shared flat logo directory.

Wallet icons live under:

```text
packages/ecosystem-data/assets/wallets/
```

## Logo naming rules

Use explicit variant names:

- `logo-light.svg`
- `logo-dark.svg`
- `logo-monotone.svg`
- `wordmark-light.svg`
- `mark-dark.png`

Guidelines:

- prefer SVG first
- add PNG/WebP only when needed
- keep filenames descriptive, not positional
- use lowercase kebab-case
- use `-monotone` for a single-color SVG intended to be recolored at render time
  with CSS
- monotone variants should stay visually flat and avoid embedded gradients,
  shadows, or baked background fills

## Authoring a company record

Each company should have:

1. one stable `id`
2. one canonical `slug`
3. one or more logo variants
4. optional event participation via separate event files

The company record should remain useful outside any single event.

## Populating registry companies with enrichment data

Company records can include an optional `profile` object with package-owned
ecosystem metadata such as:

- `tagline`
- `summary` and `description`
- `sector`, optional `status`, and `type`
- `links.website`
- `socials.x`, `socials.linkedin`, `socials.discord`, `socials.telegram`,
  `socials.github`

Use the enrichment workflow in:

```text
packages/ecosystem-data/skills/enrich-ecosystem-data.md
```

That workflow is the source of truth for how to research and populate missing
`profile` data in:

```text
packages/ecosystem-data/src/companies/registry.ts
```

Expected process:

1. read the registry and identify companies where `profile` is `null`
2. run the audit script to see which companies are missing enrichment or have
   asset mismatches:

```bash
pnpm --filter @workspace/ecosystem-data audit:data
```

3. research each company using publicly available sources, starting with the
   official website
4. populate only the `profile` field with neutral, factual copy and verified
   URLs using the flat package schema
5. omit socials that cannot be confidently verified
6. validate the package with:

```bash
pnpm --filter @workspace/ecosystem-data exec tsc --noEmit
```

Rules:

- only modify `profile`
- do not change `id`, `slug`, `name`, `logos`, `defaultLogoId`
- match the tone of existing enriched records
- leave `profile: null` when reliable information is not available

Recommended profile shape:

```ts
profile: {
  tagline: "Infrastructure that moves billions at scale.",
  summary: "Web3 development platform providing blockchain infrastructure and developer tooling.",
  description: "Longer durable description with Solana-specific context.",
  sector: "Infrastructure",
  type: "Platform",
  links: {
    website: "https://www.alchemy.com/",
  },
  socials: {
    x: "https://x.com/Alchemy",
    linkedin: "https://www.linkedin.com/company/alchemyinc/",
    github: "https://github.com/alchemyplatform",
  },
}
```

## What not to put here

Do not put context-specific fields into this package.

Examples:

- sponsorship level
- event-specific sponsor URL
- sort order for a specific page
- curated logo choice for one page or one theme treatment
- app-only marketing copy
- external wallet discovery metadata

## Using ecosystem assets

Consumers should use exported selectors instead of constructing asset paths
manually. Assets should be imported from this package, not copied into app
`public/`.

Preferred usage:

```ts
import {
  getCompanyLogo,
  getCompany,
  resolveImportedAssetSrc,
} from "@workspace/ecosystem-data";
```

Patterns:

- use `getCompany(id)` when rendering a single ecosystem company
- use `getCompanyLogo(id, options)` when you need a theme-aware logo
- use `getCompanyLogo(id, { treatment: "monotone" })` when the consuming UI
  applies color in CSS
- use `resolveImportedAssetSrc()` to convert an imported asset module into a URL
  string when needed
- use `getCompanyLogoSrc()` when an app needs a plain string URL for a
  translated or serialized payload
- compose app-specific sponsor objects in the consuming app from app JSON plus
  package data

Do not:

- hardcode paths into `assets/companies/...`
- duplicate company names or URLs in app-local JSON
- copy package logo assets into app-local asset folders
- move app-level augmentation into this package

## Contribution rules

When adding a new company:

1. create the company asset folder
2. add the logo files
3. add the company record
4. add any event references separately in the consuming app
5. run `pnpm --filter @workspace/ecosystem-data audit:data`
6. verify that selectors resolve a primary logo

When updating an existing company:

1. update the atomic company record first
2. only change event files if sponsorship participation changed

## Intended consumer pattern

Apps should compose data like this:

```ts
const sponsors = sponsorsJson.sponsors.map((entry) => {
  const company = getCompany(entry.companyId);
  const logo = getCompanyLogo(entry.companyId);
  return composeSponsor(company, entry, resolveImportedAssetSrc(logo.source));
});
```

That keeps:

- company ownership centralized
- app augmentation local
- logo handling consistent

## i18n integration

Locale files such as `packages/i18n/messages/web/en/common.json` should keep
translated copy and reference canonical companies by ID.

Preferred locale shape:

```json
{
  "alt": "Phantom",
  "companyId": "phantom"
}
```

Then resolve the image source in app code:

```ts
const src = getCompanyLogoSrc("phantom");
```

This keeps:

- translated text in locale files
- canonical assets in `@workspace/ecosystem-data`
- image path generation in code instead of hardcoded locale strings

## Accelerate rule

For `apps/accelerate`:

- keep sponsor augmentation in JSON
- keep canonical company data and logos in `@workspace/ecosystem-data`
- import logos from the package during composition
- do not mirror canonical assets into `apps/accelerate/public`
