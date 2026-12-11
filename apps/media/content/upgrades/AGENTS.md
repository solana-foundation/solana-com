# Upgrades Article Guide

Read this before drafting or editing any file in `content/upgrades/`. It covers
voice, required structure, Keystatic frontmatter, and sourcing expectations for
`/upgrades` articles.

## Voice & Tone

- Technical but accessible — assume a reader who understands Solana basics but
  not the specific mechanism being described.
- Impact-focused: explain WHY a change matters, not just WHAT changed.
- Use specific metrics and timelines instead of vague claims (`150ms finality`,
  `Q3 2026` — not "much faster" or "soon").
- Use "This means..." style statements to translate a technical fact into a
  concrete consequence for validators, developers, or users.
- Use analogies for complex mechanisms (e.g. XDP as "a shortcut that bypasses
  normal network processing").
- Active voice. No marketing hype or unsupported superlatives.
- Establish the status quo before the change. One sentence naming the current
  mechanism and its number, then the new one. Alpenglow defines consensus and
  TowerBFT's 12.8 seconds before introducing 150ms; Larger Transaction Sizes
  explains that 1232 came from a 1280-byte MTU before giving 4096.
- Say who has to do nothing, and say it early. Most readers are unaffected, and
  telling them so is what earns their attention for the rest: "If your
  application only sends transactions and reads account state, there is nothing
  to migrate."
- Mark a metric as an expectation or a constant. Any number a reader might
  hard-code needs its contingency stated: "The 150ms is an expectation, not a
  constant: it was measured against the stake distribution at the time of
  testing." Prefer "check the SIMD before hard-coding any number" to implying a
  guarantee.
- Quote literal errors, codes, and output — `-32015`,
  `MaxLoadedAccountsDataSizeExceeded`, `still running tower`, `block: null` —
  the exact string the reader will search for, not a description of it.
- Answer the obvious objection. When a reader would reasonably ask "why not just
  X?", say why not: "The ceiling stays at 4096 rather than going larger as this
  matches the standard 4 KiB memory page"; "Anza did not redefine `confirmed` as
  first-round notarization. That would break the guarantee `confirmed` carries
  today."
- State what is unresolved. "We are evaluating additional options." "There is no
  way around it." "SDKs other than Kit do not expose the method yet." A named
  gap is more useful than a smooth surface.

## House Style

- **onchain**, not "on-chain" — the repo standard (roughly 540 uses to 27 in
  `content/posts/`). Four files in this folder still use the hyphen; do not copy
  them.
- Cluster names lowercase mid-sentence: mainnet, devnet, testnet. Client and
  release names capitalized: Agave 4.3, Firedancer.
- Say when something ships by protocol version, not client release: "ships in
  Solana 1.0", not "ships in Agave 4.4". Write the version as `Solana 1.0` in
  prose, not "v1.0" or "protocol 1.0". Name a client release only when the
  reader has to run it, and then give the exact release: "Agave v4.4.1 or
  Firedancer v26.10.8 or later." See [Protocol Versions](#protocol-versions).
- Backtick anything a reader would type or grep: field names, error codes, RPC
  methods, CLI commands, feature-gate addresses. Headings are the exception:
  keep them plain text ("Nested ATA Recovery", not "`RecoverNested` Extensions")
  and name the identifier in the first sentence below.
- SIMDs as `SIMD-0296` — four digits, hyphenated.

## Required Structure

Every article follows one structure, whether or not it breaks anything.
`sbpfv3-programs.mdx` is the reference: copy its shape. A breaking change does
not get a different skeleton; it gets a breaking-change table inside the
affected audience's panel and fuller detail under `## Technical Details`.

1. **H1 title**
2. **Byline**: `<Timeframe> • Solana Foundation`, or
   `**Updated <Month Year>** • Solana Foundation` once revised (see
   [Keeping an Article Current](#keeping-an-article-current)).
3. **Intro**, one to three short paragraphs. Name the status quo and its number,
   then the change, then what it means. End by saying, in a sentence, who has to
   act and what the action is ("For developers, the change is mostly a
   build-tool update.").
4. **Key-facts table** (see [Key-Facts Table](#key-facts-table)). When the
   upgrade has a feature gate, follow the table with:

   ```mdx
   Current feature gate activation status:

   <FeatureActivationStatus featureAddress="<gate address>" />
   ```

   Repeat the component once per gate for an upgrade with several, and name each
   with `label` instead of a caption above it:
   `<FeatureActivationStatus featureAddress="<gate address>" label="SIMD-0670, invoke_signed_v2" />`.
   Labels are plain text: no backticks or links. Each gate renders as one line.
   The component reads live cluster state, so do not restate per-cluster
   activation status in prose ("As of December, the gate is not active on
   mainnet"); it goes stale within days.

5. **`## Does This Affect Me?`**: an `<AudienceGroup>` with one `<Audience>`
   panel per role, in this order: `For Users`, `For Developers`,
   `For Validator Operators`. Add a panel only for another role the change
   actually reaches (`For Indexers and RPC Providers`, `For Exchanges`), and
   keep a panel that says "No action needed." rather than dropping a standard
   role. Each `summary` is the whole answer on its own, because panels render
   collapsed: "No action needed." or "Yes, if you deploy or upgrade programs.
   Update your build tools before activation."

   When the change breaks something for a role, put this table in that role's
   panel, one row per thing the reader might do, linking to the detail:

   ```mdx
   | If you                  | Breaking? | What you have to do                        |
   | ----------------------- | --------- | ------------------------------------------ |
   | **Deploy or upgrade** … | **Yes**   | <the action>. [Details](#<detail-section>) |
   | **Only call** …         | **No**    | Nothing to do.                             |
   ```

6. **Optional hands-on sections**, as `##`, when the reader has something to run
   before the theory: `## Quick Check: …`, `## Test It Locally`,
   `## SDK Cheat Sheet`, or a version-support matrix such as
   `## Support for V1 Transactions`. An upgrade with several breaking changes
   for several roles may add `## Breaking Changes in Detail`, an
   `<AudienceGroup>` whose panels each hold
   `### Breaking Change: <what changes>` sections that the tables in step 5 link
   to.
7. **`## Technical Details`**, with `###` subsections, one per sub-topic: what
   the error looks like, step-by-step migration per framework, why the change
   was made, how it works, rollout status, and related SIMDs.

The article ends with the last `## Technical Details` subsection. Do not add an
`## About This Upgrade` section or a closing `**Learn more:**` line: the intro
already says why the upgrade matters, and the page links back to `/upgrades`
above the title.

Overview articles for a protocol version follow the same structure. Their
`## Does This Affect Me?` panels summarize, per role, which of the version's
upgrades need action and link to those articles.

### Key-Facts Table

Two columns, with an empty header row. Which rows to include depends on whether
the upgrade has shipped:

| Row                                | Notes                                                                                                                       |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `Protocol Version`                 | Once assigned: `Solana 1.0, supported by Agave v4.4.1 and Firedancer v26.10.8`.                                             |
| `Mainnet Adoption`                 | Before activation: `~<date>` when the client release is recommended for general adoption. Removed once the upgrade is live. |
| `Expected Mainnet Activation Date` | Before activation. Becomes `Mainnet Activation` once the upgrade is live.                                                   |
| `Devnet Activation`                | Devnet, or devnet and testnet together.                                                                                     |
| `Breaking Change?`                 | `Yes` or `No`, plus a short qualifier.                                                                                      |
| `Indexing Changes Required?`       | `Yes` or `No`, plus what has to change.                                                                                     |
| `Feature Gate`                     | The gate address, for upgrades that ship behind one.                                                                        |

Take both mainnet dates from the Anza release schedule for the release the
feature first ships in, such as the
[v4.5 Release Schedule](https://github.com/anza-xyz/agave/wiki/v4.5-Release-Schedule),
and link each date to that schedule:

- `Mainnet Adoption`: the "Recommend vX for general adoption" milestone, when
  the implementation should be ready. The date is approximate, so prefix it with
  a tilde: `~[December 7, 2026](<schedule>)`.
- `Expected Mainnet Activation Date`: the mainnet "Begin vX feature activation"
  (or "Resume feature activation") milestone, written as
  `Not before [December 14, 2026](<schedule>)`. The gate may activate on any
  epoch from that date on.

Once the gate activates on mainnet, replace both rows with a single
`Mainnet Activation` row giving the real epoch, date, and approximate UTC time
(see [Keeping an Article Current](#keeping-an-article-current)).

## MDX Skeleton

Start every new article from this template.

```mdx
---
title: <Article Title>
description: >-
  <1-3 sentence SEO/meta description summarizing the upgrade and its impact.>
subtitle: <Short subtitle shown in the hero section>
publishedAt: <YYYY-MM-DDT00:00:00.000Z>
status: draft
author: solana-foundation
stage: in_development # planned | in_development | pending_activation | partially_active | live
release: <protocol version slug, e.g. solana-1-0> # optional, omit for Unscheduled
order: <integer, e.g. 1> # optional, manual sort within the protocol version
metrics:
  - value: <e.g. "150ms">
    label: <e.g. "Target finality">
simds: # the proposals this article covers, shown behind a button on /upgrades
  - number: <e.g. SIMD-0648>
    title: <e.g. Unbound LoaderV3 instruction data>
    url: <proposal path, or its pull request while open>
additionalResources: # optional, renders as link cards in the hero
  - label: <e.g. "SIMD-0500 — Disable Deployment of sBPF v0, v1, and v2">
    url: <relative solana.com path or absolute URL>
categories:
  - category: upgrades
tags:
  - tag: announcements
---

# <Article Title>

<Timeframe> • Solana Foundation

<Status quo, then the change, then what it means.>

<Who has to act, and what the action is.>

|                                  |     |
| -------------------------------- | --- |
| Protocol Version                 |     |
| Expected Mainnet Activation Date |     |
| Devnet Activation                |     |
| Breaking Change?                 |     |
| Indexing Changes Required?       |     |
| Feature Gate                     |     |

Current feature gate activation status:

<FeatureActivationStatus featureAddress="<gate address>" />

## Does This Affect Me?

<AudienceGroup>
<Audience title="For Users" summary="<the whole answer, e.g. No action needed.>">

<What changes for them, or that nothing does.>

</Audience>

<Audience title="For Developers" summary="<the whole answer>">

<What changes, and the If you / Breaking? / What you have to do table when
something breaks.>

</Audience>

<Audience title="For Validator Operators" summary="<the whole answer>">

<Which client release to run, and any configuration change.>

</Audience>
</AudienceGroup>

## Technical Details

### <Subsection Title>

<Content>
```

## Writing a Breaking Change

An article about a breaking change has one job: stop the reader shipping a bug.
Three rules carry most of that weight.

**Say whether it fails loudly or silently.** This is the most important sentence
in any breaking-change section. If it errors, give the code. If it does not,
name the wrong value the reader will see instead:

- "A stale consumer does not error on v1; it silently misreads it as v0 with an
  empty compute budget."
- "ComputeBudget scanning ... will report zero for every v1 transaction, without
  erroring. This is the most likely path to quietly wrong analytics rather than
  a loud failure."
- "Feeding both streams into one buffer compiles and runs. It also splices
  connection B's `bank_id = 7` onto connection A's data."

**Include the wrong-but-tempting action.** Readers reach for the obvious fix, so
say when it is wrong and what to do instead. "Do not switch before then: on
TowerBFT, `finalized` still means a 12.8-second wait." "The only thing you may
do with two `bank_id`s from the same stream is test whether they differ."

**Separate an accounting change from a real one.** When a metric moves without
the underlying reality moving, say so in those words and tell readers to
re-baseline: "Removing it is an accounting change, not a throughput regression,
but every dashboard, benchmark, alert threshold, and historical comparison whose
baseline included votes needs re-baselining."

Give every change a **when**, too. "Nothing breaks on activation day" and
"migrate only after Alpenglow is live" are different instructions, and readers
act on both.

`<Audience>` panels render collapsed, so the `summary` has to carry the takeaway
on its own — write it as a full instruction ("Register a BLS pubkey, then run a
client release that supports Solana 1.0."), not a label.

## Keystatic Frontmatter Reference

Fields defined in `apps/media/keystatic.config.tsx`, `upgrades` collection:

| Field                 | Type                                  | Notes                                                                                                                                                                                                                                                                                                                                                    |
| --------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`               | slug/text                             | Required, becomes the URL slug                                                                                                                                                                                                                                                                                                                           |
| `status`              | select                                | `draft` \| `published`, defaults to `draft`                                                                                                                                                                                                                                                                                                              |
| `description`         | text                                  | SEO meta description                                                                                                                                                                                                                                                                                                                                     |
| `subtitle`            | text                                  | Shown below title in hero                                                                                                                                                                                                                                                                                                                                |
| `stage`               | select                                | `planned` \| `in_development` \| `pending_activation` \| `partially_active` \| `live` — use `pending_activation` instead of `in_development` once the article's protocol version has shipped but this specific feature hasn't activated yet, and `partially_active` for a staged rollout where some feature gates are live on mainnet and others are not |
| `metrics`             | array of `{value, label}`             | Key stat cards                                                                                                                                                                                                                                                                                                                                           |
| `additionalResources` | array of `{label, url}`               | Optional link cards in the hero. `url` is a relative solana.com path or an absolute URL.                                                                                                                                                                                                                                                                 |
| `author`              | relationship                          | Author entry                                                                                                                                                                                                                                                                                                                                             |
| `publishedAt`         | datetime                              | Required                                                                                                                                                                                                                                                                                                                                                 |
| `release`             | relationship → releases               | Optional protocol version (`solana-1-0`); unset = Unscheduled                                                                                                                                                                                                                                                                                            |
| `order`               | integer                               | Optional; manual sort position within the version                                                                                                                                                                                                                                                                                                        |
| `phases`              | array of `{release, stage, subtitle}` | Optional. For an upgrade that rolls out across versions; see [Rollout Phases](#rollout-phases)                                                                                                                                                                                                                                                           |
| `categories`          | array → categories                    | Typically just `upgrades`                                                                                                                                                                                                                                                                                                                                |
| `tags`                | array → tags                          | Typically `announcements`                                                                                                                                                                                                                                                                                                                                |
| `body`                | MDX                                   | The article content itself                                                                                                                                                                                                                                                                                                                               |

There is no `heroImage` field on this collection. The `og:image` for an upgrade
is generated from the entry at
`app/[locale]/upgrades/[slug]/social-image/route.tsx`, so there is nothing to
set in frontmatter.

### Rollout Phases

An upgrade whose feature gates ship in more than one version (Reduced Rent's
steps 1–2 in Agave 4.2, steps 3–5 in Solana 2.0) lists each part with `phases`.
Each phase is its own row on `/upgrades`, under its own version, with its own
stage and a subtitle saying what that part delivers. Every row links to the same
article.

```yaml
release: agave-4-2
stage: partially_active
phases:
  - release: agave-4-2
    stage: live
    subtitle: Steps 1–2 cut rent 27%, from 6,960 to 5,080 lamports per byte
    metric:
      value: 27%
      label: Rent reduction from steps 1–2
  - release: solana-2-0
    stage: pending_activation
    subtitle:
      Steps 3–5 cut rent to 696 lamports per byte, 90% below the original
    metric:
      value: 90%
      label: Rent reduction once steps 3–5 land
```

When `phases` is set, it replaces the single row that `release` and `stage`
would place. Keep `stage` for the article as a whole: it is the badge on the
article page, and the article's `metrics` show only there, because they describe
the whole rollout. Give each phase its own `metric` for the number in its row,
true for that phase alone; leave it out and the row shows none. A version
collapses as done once its own phase is `live`, while the later phases stay
listed as in flight under their versions.

## Protocol Versions

`/upgrades` groups articles by Solana protocol version, not by client release. A
protocol version (Solana 1.0, 2.0, ...) is a set of feature activations that
every client supports. Solana 1.0 corresponds to Agave 4.4, Solana 2.0 to Agave
4.5, and the major version goes up with each new protocol change.

The set is not fixed. A feature that slips from one client release to the next
slips from one protocol version to the next too: move the article by changing
its `release` field, and say so in the article.

Each version is a record in `content/releases/` (labelled "Protocol Versions" in
Keystatic):

| Field          | Notes                                                                                                                                               |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`         | `Solana 1.0`. The slug becomes `solana-1-0`.                                                                                                        |
| `kind`         | `protocol`. `client` is only for the Agave 4.1–4.3 records that predate protocol versioning.                                                        |
| `expectedDate` | When the version is expected to ship, or shipped.                                                                                                   |
| `status`       | `planned` or `shipped`.                                                                                                                             |
| `overview`     | Slug of the version's overview article. That article's own `release` must point back at this version (`release-overview-consistency.test.ts`).      |
| `clients`      | One `{name, version, url}` entry per client: the first release of that client that supports the version. Leave `version` blank while it is unknown. |

`clients` is free text, so adding a new validator client needs no code change.
The list renders in the version's overview panel on `/upgrades` and in the hero
of its overview article.

### Overview Articles

Name a version's overview after the protocol version, not a client:
`Solana 1.0 Overview` (`solana-1-0-overview.mdx`). Do not list client versions
in the body; they come from the protocol version record and render above it.
`agave-4-2-release-overview.mdx` predates protocol versions and keeps its name.

### SIMDs and Undecided Versions

`/upgrades` is written for people who are not protocol engineers, so it never
lists a SIMD as a row of its own. One article can cover several related SIMDs
when they add up to one change a reader would care about (cheaper program
deploys, faster disinflation). Give the article a plain-language title and
subtitle, and lead with what changes for the reader, not with the proposals.

List the SIMDs an article covers in its `simds` frontmatter: `number`
(`SIMD-0648`), a short `title`, and `url`, following the linking rules under
[Accuracy](#accuracy). Quote a title that contains a colon. The article's row on
`/upgrades` does not show them: they appear in the version's "All SIMDs" list,
linked to the article, so the article body must link each SIMD itself.

A SIMD in a version that no article covers goes in the protocol version record's
`simds` (labelled "Other SIMDs" in Keystatic). Every version ends with an "All
SIMDs in <version>" list: its articles' SIMDs, each linking to its article, and
the version's own. When an article picks up a SIMD from that list, remove it
from the version record in the same change.

Set `tentative: true` on a protocol version record while its scope is still
undecided. `/upgrades` dims the whole version and replaces its Planned badge
with "To be decided".

## Keeping an Article Current

These articles are revised as a feature moves toward activation, not rewritten.
When the state changes:

- Update `stage`, and switch the byline to
  `**Updated <Month Year>** • Solana Foundation`. The plain
  `<Timeframe> • Solana Foundation` form is for an article not revised since
  publication. Do not change `publishedAt`.
- Move the tense with the feature. Before: "Solana is reducing slot times."
  After: "Solana's maximum transaction size is now 4096 bytes, up from 1232."
  Leave no future-tense sentence describing something that has shipped.
- Rename the key-facts row from `Expected Mainnet Activation Date` to
  `Mainnet Activation`, and give epoch, date, and approximate UTC time: "at the
  start of epoch 1035 on September 15, 2026 at approximately 01:00 UTC."
- For a staged rollout, keep a `### Rollout Status` subsection saying which
  gates are live on which clusters, and set `stage: partially_active`.
  `reduced-rent.mdx` and `reduced-slot-times.mdx` both do this.
- When a feature slips to the next protocol version, change its `release` field
  and its `Protocol Version` row, and say in the body that it moved: "Originally
  planned for Solana 1.0, this now ships in Solana 2.0."
- When a protocol version ships, move each of its articles from `in_development`
  to `pending_activation` (or `live`, if the gate is already active). Shipping a
  protocol version does not activate its features; each gate keeps its own
  activation date.

## Accuracy

Double-check SIMD numbers, metrics, and activation timelines before publishing.

Link a primary source for anything a reader will act on: SIMD proposals,
Anza/Firedancer release notes, the commit that fixed a bug, the explorer's
feature-gate page, the first package version that supports a change. A claim a
reader has to take on trust should be the exception.

- Link a merged SIMD at its `blob/main/proposals/NNNN-*.md` path. Use a `pull/N`
  URL only while it is unmerged, and say it is a draft — the `proposals/` path
  404s until merge. "A draft proposal, SIMD-0596, would raise the account limit
  to 96."
- Give minimum versions, not "latest": "`@solana/kit` 8.0.0 or later", "Agave
  v4.2.2". Note when a version can read a change but not write it.
- Distinguish what is specified from what is deployed. A SIMD merging, a
  protocol version shipping, and a feature gate activating are three separate
  events, and the article has to say which have happened.
- Check each gate's state onchain before writing it down. An upgrade with more
  than one gate can be partly live: the explorer's feature-gate page, or Anza's
  [Feature Gate Tracker](https://github.com/anza-xyz/agave/wiki/Feature-Gate-Tracker-Schedule),
  shows which have activated and at what epoch.
