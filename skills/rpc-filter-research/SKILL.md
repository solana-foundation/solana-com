---
name: rpc-filter-research
description: >-
  Discover, verify, security-screen, and maintain the Solana.com /rpc provider
  directory and its evidence-backed filters using current web research. Use to
  refresh provider listings, find new Solana RPC services, correct names or
  links, audit capabilities and plan limits, investigate provider concerns, or
  update directory source evidence and feature notes. Not for wallet research or
  general RPC debugging and endpoint configuration.
---

# RPC Filter Research

Maintain `/rpc` with the same evidence discipline as the wallet research skill,
using the canonical records and taxonomy in `packages/ecosystem-data/src/rpc/`.
Research happens offline; publish reviewed facts in the checked-in directory
rather than adding runtime enrichment. Creating or invoking this skill does not
authorize provider account creation, purchases, outbound messages, or production
endpoint changes.

## Full runs require the deep research protocol

A “full run,” “full refresh,” or complete directory/all-provider audit uses
[references/full-run-quality.md](references/full-run-quality.md). Read it before
research and apply its evidence, adversarial review, reconciliation, and
completion gates. This is the default depth for a full run, even when the user
does not repeat that the information is mission critical. Do not silently
substitute a homepage sweep, sampled review, or time-boxed discovery. A narrower
user-requested audit keeps its stated scope and uses the same claim standards.

## Start from the local directory

Read the root and web app `AGENTS.md` and the ecosystem-data package README,
then inspect:

- `packages/ecosystem-data/src/rpc/provider-data.ts`: canonical provider IDs,
  names, human-facing URLs, optional company links, and per-feature
  `{ sourceUrl, checkedOn }` evidence within each record.
- `packages/ecosystem-data/src/rpc/taxonomy.ts`: stable filter IDs and groups.
- `packages/ecosystem-data/src/companies/registry.ts`: company identities,
  profiles, links, and brand assets used by provider cards.
- `apps/web/src/app/[locale]/rpc/providers.ts`: app-only `/data` benchmark
  mappings, directory composition, and latency helpers.
- `packages/i18n/messages/web/en/common.json`: `rpc.directory.featureLabels`,
  `featureDefinitions`, and `featureNotes.<provider-id>.<feature-id>`.
- `apps/web/CONTRIBUTING.md`, RPC providers section: listing criteria, including
  Solana Foundation review. Research alone does not establish that this review
  occurred; prepare verified candidates for that review when it is outstanding.
- `docs/research/eco-859-rpc-directory.md`: earlier decisions, held candidates,
  removals, and conflicting claims. Treat it as historical context, not current
  proof of a capability.

Build a baseline queue from the canonical package, including providers with an
empty feature map:

```bash
pnpm --filter @workspace/ecosystem-data rpc:research-queue
pnpm --filter @workspace/ecosystem-data rpc:research-queue -- --id helius
pnpm --filter @workspace/ecosystem-data rpc:research-queue -- --stale-before 2026-01-01
```

The stale filter includes providers with any older published claim or no
published evidence. It does not treat the newest feature date as a provider-wide
review date. Missing feature evidence is reported separately from staleness. For
a full refresh, review every entry and run the discovery pass. For targeted
work, review the requested providers and directly related renames, replacements,
and product-family changes.

Respect deliberate maintainer removals and holds documented in the repository.
For example, the source audit records Syndica's removal after a report that it
left the RPC business. Do not re-add a deliberately removed provider merely
because old product pages still rank in search. Surface fresh contrary evidence
for a maintainer decision. Do not invent an RPC exclusion file or reuse wallet
exclusions; maintainer decisions remain in the dated audit trail.

## Discover and qualify candidates

Use current web search across hosted shared RPC, dedicated nodes, specialist
Solana infrastructure, and streaming/data providers that also offer Solana RPC.
Useful query families include:

```text
"Solana RPC provider"
"Solana" "dedicated nodes"
"Solana RPC" "free plan"
"Solana" "Yellowstone gRPC" provider
"Solana RPC" archive regions SLA
```

Directories, aggregators, community discussions, repositories, and public
datasets can expose gaps; follow leads to current first-party sources. Before
proposing a listing, establish a distinct, available Solana RPC offering, an
identifiable operator, and an official human-facing product or documentation
URL. A validator, staking service, streaming-only product, or network endpoint
alone does not establish a hosted RPC service. Keep official shared cluster
endpoints separate from commercial provider cards.

Check candidates against existing IDs, operator names, aliases in the source
audit, acquisitions, and rebrands. Preserve stable IDs where the product remains
the same. Avoid duplicate listings for a company's product and former name. Do
not infer inactivity from missing search results or a blocked fetch.

## Verify fields and filter claims

The contributor-facing
[RPC directory claim criteria](../../docs/rpc-directory-criteria.md) explain the
evidence requirements, all nine filters, and how to dispute a finding. Use that
document when communicating criteria to providers and contributors; keep it
aligned with this workflow and the taxonomy reference.

Read [references/filter-taxonomy.md](references/filter-taxonomy.md) before
mapping capabilities. Inspect current product pages, Solana-specific docs,
supported-method and chain tables, pricing, plan details, service terms,
changelogs, and status pages. Follow redirects and actual documentation links;
HTTP success and search snippets do not verify an offering.

Keep a dated evidence matrix in working notes:

| Provider ID | Field or filter | Product / network / plan | Existing value | Verdict | Source URL | Checked date | Proposed change and limits |
| ----------- | --------------- | ------------------------ | -------------- | ------- | ---------- | ------------ | -------------------------- |

Review `id`, `name`, `url`, optional `companyId`, the app-owned `dataProvider`
mapping, and each published feature with its `sourceUrl`, `checkedOn`, and
reader-facing note. For a full refresh or an “all filters” audit, cover every
current taxonomy feature ID for every provider, including currently absent tags.
Assign `supported`, `unsupported`, or `uncertain` to each claim and track
coverage as `verified_current`, `corrected`, `carried_forward`, or `unresolved`.
Explain carry-forwards and access gaps.

Apply this attribution gate before publishing any feature:

1. Identify the exact provider product, Solana network, plan, and user action
   the source describes. A multi-chain company's generic feature table does not
   prove Solana availability.
2. Match the action to the taxonomy definition, rather than a related keyword.
3. Verify current availability. Roadmaps, waitlists, “coming soon,” and private
   previews do not establish general availability. State public-beta limits when
   an available beta qualifies.
4. Capture restrictions: network, retention range, paid tier, separate product,
   add-on, activation, region, and contractual eligibility. A feature can be
   published for a qualifying paid offering; the note must retain its limits.
5. Resolve contradictory pages against current product docs, pricing, terms, and
   release evidence. Preserve both URLs and the decision rationale. Leave the
   feature unpublished when the conflict remains material.

Only affirmative, first-party, product-matched evidence earns a feature entry.
Missing entries mean **unknown**, not proof that a provider lacks a capability.
Third-party reports can identify concerns or contradict claims but do not alone
qualify a published filter. Do not convert unknowns into negative UI claims.

Set `checkedOn` per feature only after checking the supporting claim during this
pass. Do not stamp all entries with today's date after a homepage sweep. Remove
or correct claims disproved by current evidence. When access prevents
re-verification, retain the older checked date and report the gap; withhold a
claim when credible contrary evidence makes it unreliable. The model has no
provider-wide `lastVerified`, description, icon, category, or platform fields;
do not add wallet fields or migrate data ownership as part of a research pass.

## Check identity, security, and operational concerns

For every new candidate, every provider in a full refresh, and targeted trust
reviews, match domains, operator identity, official repositories, docs, and
status pages. Search the provider, domain, and former names with terms such as
`scam`, `phishing`, `malware`, `breach`, `incident`, `outage`, `shutdown`, and
`regulatory warning`. Inspect underlying disclosures, incident postmortems,
credible security research, reporting, and corroborated complaints.

Record the affected product, incident date, decisive URLs, corroboration,
remediation, and remaining uncertainty. Distinguish official infrastructure
compromise from impersonation, unrelated company products, malicious dApps,
customer key exposure, ordinary outages, and service disputes. Availability
history is not a guarantee of future uptime or proof of an SLA.

Use `confirmed harmful`, `heightened concern`, `monitor`,
`insufficient history`, or `no material signal found` as working assessments.
The last assessment means only that the completed search found no material
adverse evidence; do not call it “safe” or “trusted.” Hold new candidates with
confirmed harmful behavior or unresolved material concerns; prominently
recommend review/removal for affected existing listings with supporting
evidence. Isolated anonymous complaints or an impersonator do not establish
misconduct by the official provider.

Use verified first-party HTTPS destinations for listings and evidence. Link to
human-facing service pages, not raw JSON-RPC endpoints, affiliate links, or
credential-bearing URLs. Do not add public risk badges or accusations to a data
model with no reviewed risk-disclosure field.

## Update the directory and preserve integration

Edit the single provider record and its nested affirmative evidence in
`packages/ecosystem-data/src/rpc/provider-data.ts`. Consumers import
`@workspace/ecosystem-data/rpc`; do not create app-owned records or feature
overrides. The package owns records, evidence, types, taxonomy, research queues,
and validation; it does not own React components, query state, translations,
latency metrics, or benchmark identity mappings. An empty map is valid for an
existing provider whose features remain unknown. Do not infer listing
eligibility solely from having at least one verified filter.

When adding a provider, verify which company operates the service. Follow
[Enrich Ecosystem Company Data](../../packages/ecosystem-data/skills/enrich-ecosystem-data.md)
for that company. Reuse its canonical record or add and register one, then
complete the profile with sourced company details, documentation, and official
social links where available. Store official logo variants in the company's
asset folder and declare a square brand mark with `kind: "mark"` for the
directory card. Set the RPC record's `companyId` to that verified company
identity. If an official profile detail or brand asset is unavailable, record
the gap in the audit. For updates to existing listings, check the linked profile
and artwork when the provider's identity, links, or branding change.

For each changed claim, synchronize its note under
`rpc.directory.featureNotes.<provider-id>.<feature-id>` in the web message
catalogs. Inspect existing translations so stale notes do not contradict the new
evidence; use the repository's localization workflow and established English
fallback for missing translations. Read `skills/solana-tone-of-voice/SKILL.md`
before writing reader-facing English. Write original, concrete notes that retain
product, plan, and network limits.

Retain feature IDs used by `?f=` links unless a taxonomy change was requested.
Localized labels and definitions live in the catalogs; package-owned
`RPC_FEATURES` owns IDs and groups. Keep this skill's taxonomy reference
synchronized when definitions change.

`RpcProviderDirectory.tsx` and `directory-state.ts` own search, filtering,
comparison, view state, and rendering. Data refreshes should use those existing
behaviors. Any necessary styling changes must use Tailwind utilities.

`dataProvider` means an existing measured endpoint in the `/data` RPC tab, not
an available service or a quality rating. Check mappings against
`apps/web/src/lib/rpc/server.ts` (`rpcLatencyProviders`) and
`apps/web/src/app/[locale]/data/data-config.ts` (display aliases). Add no
mapping for a newly discovered provider without an existing benchmark identity.
If a removal affects a benchmark mapping, report the dependency and resolve it
within the authorized scope rather than silently deleting measurement coverage.
Do not replace measured latency with vendor claims or infer rankings, uptime,
coverage, or SLA eligibility from the displayed p50 value.

Preserve the audit trail with a dated report under `references/audits/` when
performing a substantive research pass, unless the user specifies another
destination. Link it from the existing source audit if needed to make updated
decisions discoverable. Preserve historical decisions rather than rewriting an
older audit as if it were current.

## Validate and report

For canonical data or taxonomy changes, run:

```bash
pnpm --filter @workspace/ecosystem-data rpc:validate
pnpm --filter @workspace/ecosystem-data rpc:research-queue -- --id helius
pnpm --filter @workspace/ecosystem-data test
pnpm --filter @workspace/ecosystem-data check-types
pnpm --filter @workspace/ecosystem-data lint
```

Also verify the web consumer when package data or app integration changes:

```bash
pnpm --filter solana-com exec vitest run src/__tests__/routes/rpc-directory.test.ts
pnpm --filter solana-com check-types
pnpm --filter solana-com lint
```

Run `src/__tests__/routes/rpc-directory-interactions.test.tsx` with the same
Vitest command when filtering, comparison, or rendering changes. Select relevant
i18n checks when catalogs change. When company data changes, run
`pnpm --filter @workspace/ecosystem-data audit:data` and verify that the
provider card resolves the registered mark and official links. Report
unavailable commands or unrelated baseline failures accurately. Skill-only edits
need skill validation, not app tests.

Apply the full-run protocol's completion gates before calling a full refresh
complete. Reconcile every baseline provider and discovery candidate against the
matrix, trust check, and publication decision. Report records added, removed,
held, renamed, or merged; links and filters changed; plan and network
qualifications; benchmark dependencies; security findings; decisive sources;
unresolved fields; and validation results. Report freshly verified coverage
separately from records processed. Do not describe unchanged snapshots or
unresolved carry-forwards as full re-verification.
