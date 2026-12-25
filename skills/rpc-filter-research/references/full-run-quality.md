# Full-run research and quality gates

Read this entire protocol for every full run. The goal is the most thorough
defensible review of current, publicly accessible evidence, including evidence
against existing claims. Exhaustive knowledge of a provider's internal service
is not possible; make the limits of the research inspectable. Historical audits
are leads and baselines, never substitutes for inspecting current sources.

## Establish the complete worklist

- Record the run date/time and timezone, repository revision, baseline provider
  IDs, current taxonomy IDs/definitions, existing evidence/notes, and
  outstanding holds, conflicts, security concerns, and access gaps from earlier
  audits.
- Derive the matrix from the live registry and taxonomy, rather than hard-coding
  nine filters or a provider count. Every baseline provider needs every current
  filter outcome, identity/link review, benchmark review, trust review, and a
  final disposition. Every candidate proposed for addition needs the same
  review.
- Keep a discovery ledger with queries, source families searched, candidate
  aliases/operators, first-party leads, and reasons for admission, hold,
  exclusion, or deduplication. Search shared and dedicated RPC, free and paid
  offerings, regional/specialist operators, and streaming/data vendors with RPC.
  Follow provider lists, ecosystem references, and competitor comparisons back
  to official offerings; competitor claims are leads, not proof.
- Revisit earlier held candidates and deliberate removals for fresh evidence,
  while preserving maintainer decisions. Do not stop after a chosen number of
  providers, search results, pages, or minutes. Continue discovery until the
  query families and cross-references have been covered and a follow-up search
  using newly found names/product terms yields no new qualified candidates.
  Record the scope and remaining blind spots; do not claim a global census.

## Research each provider beyond its existing tags

Inspect the official Solana product page, technical docs and method/network
support tables, pricing and plan footnotes, applicable service/SLA terms,
release/deprecation history, and status/incident material. Record when a source
category is missing or inaccessible. Follow internal links and use site-specific
searches for each filter and its product synonyms. Existing positive tags must
not receive more attention than absent features.

For each filter, inspect a direct qualifying source and actively search for
restrictions or contrary evidence: unsupported-chain tables, excluded networks,
paid add-ons, discontinued products, retention limits, expiring promotions,
trial eligibility, and plan-specific terms. Inspect surrounding sections,
footnotes, linked terms, and effective dates; a matching sentence alone can omit
the condition that changes the verdict. Apply `filter-taxonomy.md` precisely.

Use complementary first-party sources where the claim crosses product, network,
plan, or contractual boundaries. For example, a protocol reference can establish
what a service does while current pricing establishes who can obtain it. Two
pages repeating one announcement are not independent corroboration. One
explicit, current, authoritative source can suffice when it establishes the
entire claim; do not manufacture a second source or relax scope matching to meet
a quota.

Quantitative details require exact evidence: units, billing period/currency,
quota reset, request-versus-credit semantics, overages, retention start/range,
regions, trial length, and SLA eligibility/exclusions as applicable. Record
undocumented details as unknown. Do not compute an equivalent request quota
without a documented conversion or treat contractual targets as measured uptime.

When pages disagree, compare their product scope, authority, effective date,
deprecation/release sequence, and plan specificity. A newer marketing page does
not automatically override applicable terms or technical exclusions. Reopen
prior conclusions, retain contradictory sources, and withhold the disputed claim
if the conflict cannot be resolved. Explicit negative evidence applies only to
its documented product/network/plan; it does not establish universal absence.

## Preserve claim-level provenance

Keep a dated human-readable report and a machine-readable evidence ledger under
`references/audits/` (or the user's chosen destination). Preserve earlier runs;
use a distinct filename for another run on the same date. For every
field/filter, record:

- Provider/feature identity, previous value and evidence date,
  proposed/published value, feature verdict (`supported`, `unsupported`,
  `uncertain`) where applicable, and coverage outcome (`verified_current`,
  `corrected`, `carried_forward`, `unresolved`).
- Exact product, network, plan, availability stage, access requirements, and
  material qualifications. Separate source assertions from researcher inference.
- Direct source URLs and final redirect destinations when different, page title
  and section/anchor or PDF page, access timestamp with timezone, and
  publication or effective date when stated. Mark unstated source dates as
  unknown.
- A short decisive excerpt within applicable quotation limits, or a precise
  section/page locator plus faithful paraphrase. Explain how the evidence
  entails the verdict and note. Link complementary and contradictory evidence to
  the individual claim, not only to a provider-wide bibliography.
- Retrieval outcome, conflicts, rationale, unresolved questions, and the
  concrete searches/access attempts used to investigate each gap.

Use only content actually retrieved and inspected during the run. A search
snippet, AI summary, remembered page, plausible URL, HTTP 200, or previous audit
cannot establish fresh verification. Do not invent excerpts, dates, successful
fetches, or supporting documents. Archived material can explain history but does
not alone establish present availability.

For blocked, empty, or client-rendered pages, try an available alternative such
as rendered browsing, linked official documentation, an official alternate
domain, site search, or a public repository linked by the provider. Inspect PDFs
and tables in a representation that preserves their structure; use page images
when extraction loses qualifiers. Log unsuccessful approaches. Stop repeating
equivalent failed requests when no new access route remains. Do not bypass
access controls or create accounts/purchase access/contact providers without
authorization. Access failures remain unresolved, never evidence of feature
absence.

## Perform a separate adversarial verification pass

After drafting the matrix and proposed edits, review them in a distinct pass
against the retrieved sources, rather than merely rereading the conclusions.
Review every published and proposed affirmative claim, every removal/negative
verdict, and every identity, URL, benchmark, or feature-note change. Sampling is
insufficient. If an authorized independent reviewer is used, give them the
source ledger and proposed diff and require them to challenge the claims
themselves. Otherwise conduct this as a separate self-review and disclose that
limitation.

For every reviewed claim, ask what evidence would make it wrong and check for
that evidence. Confirm operator identity, Solana applicability, actual current
availability, taxonomy fit, plan/network/product limits, exact numerical claims,
and agreement between the source, verdict, canonical entry, and localized note.
Read each published citation's destination and verify that it supports the full
claim. A general homepage must not replace a more precise available citation.

Reinvestigate all uncertain cells, carry-forwards, earlier audit conflicts, and
access gaps with targeted queries and alternative official sources. A full run
may still contain unknowns; each needs an explicit search trail and reason that
further public research cannot presently resolve it. Run the identity/security
checks in `SKILL.md` for every provider and qualifying candidate, and verify the
underlying incident evidence and remediation rather than adopting allegations.

Record review findings and resolutions per claim. Resolve material review
findings through additional research, narrower wording, removal/withholding, or
an explicit unresolved disposition. Do not change taxonomy meanings to make a
provider qualify. Do not silently remove a held existing listing when a
maintainer decision is required.

## Reconcile artifacts and enforce completion gates

Use a reproducible local script or equivalent programmatic check against the
actual TypeScript exports and message catalogs, not visual counting alone.
Preserve the check script or exact reproducible invocation with its result in
the audit so a later reviewer can repeat it:

- Baseline and added provider IDs are accounted for exactly once, including
  removals/merges. Matrix keys match current feature IDs with no missing,
  duplicate, or unexpected cells. Reconcile the expected provider-by-feature
  count with actual outcomes and each published affirmative entry.
- Every published feature has either current affirmative evidence or an explicit
  justified carry-forward, with its exact final source/date in the ledger.
  Retained access-blocked evidence has its old date and a carried-forward
  outcome; uncertain claims never earn new positive tags. Remove or withhold
  retained claims made unreliable by credible contrary evidence.
- Verdict totals and coverage outcomes each reconcile separately to matrix size.
  Report supported-but-carried-forward claims separately from freshly verified
  claims. Do not conflate researched unknowns with verified negatives.
- Provider names/URLs/company links, benchmark identities, source URLs/dates,
  and notes match the proposed final records. Notes retain every material
  restriction and translations/fallbacks do not reintroduce stale claims.
- Every discovery lead has a disposition; candidates awaiting Foundation review
  remain held. Trust concerns and benchmark dependencies have explicit handling.

Run the applicable validation commands in `SKILL.md` after final edits and
record the actual command outcomes. These checks establish
structural/integration correctness; they do not establish the truth of external
claims.

Call the full research pass complete only after discovery, every provider/filter
cell, field and trust checks, adversarial review, reconciliation, and applicable
validation are accounted for. If time, tool access, or context limits prevent
this, preserve the ledger and report a partial run with exact remaining work; do
not silently reduce depth. Documented unknowns can remain in a completed
research pass, but they prevent describing the directory as fully re-verified.

The final report must distinguish scope covered from facts verified. Include
counts of freshly verified, corrected, carried-forward, and unresolved cells;
supported/unsupported/uncertain totals; candidates and dispositions; material
restrictions/conflicts/security findings; review findings and resolutions;
validation failures; and links to both audit artifacts. State whether review was
independent or self-review. Never claim zero risk, guaranteed accuracy, or
comprehensive current verification while evidence gaps remain.
