# RPC directory claim criteria

The filters on [solana.com/rpc](https://solana.com/rpc) describe capabilities
supported by current, public evidence about a provider's Solana service. These
criteria apply equally to every provider.

A filter means at least one available offering qualifies, subject to the plan,
network, and product limits in its source note. Features on one provider's card
may require different subscriptions or add-ons. A feature count measures
documented coverage; it is not a ranking or an endorsement.

**A missing filter means the capability has not been verified for publication.**
It does not establish that the provider lacks the capability. Research records
distinguish unsupported claims from uncertain ones, even though neither earns a
published filter.

## Evidence required for every claim

Before adding a filter, reviewers must establish all of the following:

1. **Provider and product:** the source describes the listed provider's actual
   offering, rather than a similarly named company, an SDK, or software that
   customers must host themselves.
2. **Solana applicability:** the capability applies to Solana. A generic
   multi-chain feature table is insufficient without evidence of Solana support.
3. **Matching capability:** the documented action meets the filter's definition
   below. Related terminology alone does not qualify.
4. **Current availability:** customers can access the offering now. Roadmaps,
   waitlists, and private previews do not qualify. An available public beta can
   qualify when its beta status and restrictions are disclosed.
5. **Limits:** the evidence identifies applicable networks, plans, retention,
   regions, activation requirements, add-ons, or contractual eligibility. Notes
   retain material restrictions and identify unresolved limits.

Use affirmative, first-party evidence such as official product documentation,
supported-method tables, pricing details, service terms, and release or
deprecation notices. Link to public human-facing HTTPS pages without
credentials. Search snippets, third-party comparisons, and a successful page
response alone do not verify a capability. Private assurances can prompt a
review, but a published filter needs a public supporting source.

Paid, Enterprise, and separately quoted offerings can qualify. The capability
does not have to be included in the provider's free plan. An adjacent product
must explicitly apply to the provider's Solana offering, and the note must
identify that product.

## The nine filters

| Filter (stable ID)                        | What qualifies                                                                                                                                                    | What does not establish the claim                                                                                        |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **WebSocket subscriptions** (`websocket`) | Standard Solana PubSub subscriptions for account, program, slot, or signature updates over WebSocket.                                                             | HTTP RPC alone, proprietary streams alone, or WebSockets documented only for another chain.                              |
| **Yellowstone gRPC** (`grpc`)             | A hosted service delivering Solana validator Geyser account, transaction, slot, or block streams over gRPC, including documented Yellowstone-compatible services. | WebSocket subscriptions, generic gRPC support, or a validator plugin repository without a hosted offering.               |
| **Historical data** (`history`)           | Transactions, blocks, or signatures older than a node's recent window. Record the documented retention range and network.                                         | Recent RPC reads, historical token prices alone, or multi-chain archive marketing without Solana support.                |
| **Extended APIs** (`enhanced`)            | Solana methods beyond standard JSON-RPC, such as Digital Asset Standard (DAS), token APIs, parsed events, or documented extended data APIs.                       | Standard RPC methods, SDK wrappers alone, or claims of enhanced performance without additional methods.                  |
| **Free plan** (`free`)                    | An ongoing no-cost Solana RPC plan, usually capped by requests or credits. Record sign-in requirements and network limits.                                        | Expiring credits, a time-limited trial, or a generic “start free” slogan contradicted by plan terms.                     |
| **Trial** (`trial`)                       | Time-limited free access to paid service features. Record the product, duration, and eligibility when documented.                                                 | An ongoing free plan alone, a demo, or a sales consultation without evidence of actual trial access.                     |
| **Dedicated nodes** (`dedicated`)         | A Solana node reserved for the customer's traffic. Identify Enterprise, separately quoted, or product-specific restrictions.                                      | A private API key, shared paid infrastructure, dedicated support, or hardware reserved for the provider's own operation. |
| **Multiple regions** (`regions`)          | Solana endpoints offered in more than one geographic region, including documented regional routing.                                                               | A global company, CDN presence alone, or multiple chains or clusters presented as regions.                               |
| **Published SLA** (`sla`)                 | Published service or plan terms explicitly offering uptime or support SLAs for Solana. Record eligible plans and contractual conditions.                          | Status-page uptime, generic reliability claims, or sales invitations without an identified SLA offering.                 |

## Common interpretation questions

- **Free plan and trial:** both filters can apply when there is separate
  evidence for each. Missing a stated trial duration does not alone disqualify
  an offer; the evidence must still establish current, time-limited access to
  paid features. A trial link that leads only to general sales contact does not
  establish access.
- **Dedicated infrastructure:** operating dedicated archival servers or
  redundant streaming clusters does not establish that a customer can obtain a
  node reserved for their traffic.
- **Historical coverage:** the history filter does not promise complete data
  from genesis, historical account state, or identical retention on Mainnet,
  Devnet, and Testnet. Yellowstone gRPC alone does not establish archival
  access.
- **Regional coverage:** multiple regions do not establish user-selectable
  endpoints, automatic failover, or a particular latency.
- **Service commitments:** official pricing or plan terms that explicitly list
  uptime or support SLAs for an identified Solana plan can establish
  availability. A published support-response commitment can qualify; an uptime
  percentage is not required. A private order form is not required as public
  evidence of availability. When general terms defer commitments and remedies to
  an order form or incorporated SLA, retain that qualification in the note.
  Publish specific percentages, response times, exclusions, or remedies only
  when the supporting source establishes them. Generic reliability claims or
  sales invitations that identify no applicable SLA offering remain
  insufficient.

## Conflicting or incomplete sources

Reviewers compare conflicting pages against current product docs, pricing,
service terms, and release or deprecation evidence. Record both sources and the
reason for the decision. An explicit current retirement notice can outweigh a
pricing card that still advertises the retired product. A material unresolved
conflict prevents publication of the filter.

Each published feature has its own source URL and checked date. Dates record
when that specific claim was checked; they are not provider-wide certifications
or guarantees of future availability. A blocked page or missing search result
does not prove a capability is absent. If access prevents re-verification,
reviewers retain the older checked date and document the gap; credible contrary
evidence can require withholding the claim.

## Requesting a correction or disputing a decision

Open a repository issue or pull request with:

- The provider name and filter ID being disputed.
- A public official source URL and the relevant section or passage.
- The exact Solana product, network, and qualifying plan.
- Availability, activation, retention, or contractual limits that affect the
  claim.
- Any contradictory sources and an explanation of which source is current.

Reviewers apply the same criteria to new and existing claims, record the dated
decision and any remaining uncertainty, and update the source evidence and
reader-facing notes when a correction is supported. Historical audits preserve
earlier decisions; current evidence can change the outcome.

## Listing eligibility and maintenance

Provider inclusion also follows the
[RPC listing requirements](../apps/web/CONTRIBUTING.md#rpc-providers), including
Solana Foundation review. Verifying a feature does not establish that this
review occurred. An existing listing can have no verified feature tags.
Benchmark participation and displayed latency do not establish feature support,
SLA eligibility, security assurance, or future uptime.

Contributors maintain the
[canonical provider evidence](../packages/ecosystem-data/src/rpc/provider-data.ts),
[filter IDs](../packages/ecosystem-data/src/rpc/taxonomy.ts), and
[localized definitions and notes](../packages/i18n/messages/web/en/common.json)
using the [RPC research workflow](../skills/rpc-filter-research/SKILL.md). Keep
this document and the
[research taxonomy reference](../skills/rpc-filter-research/references/filter-taxonomy.md)
aligned when definitions change. Dated findings live in the
[research audits](../skills/rpc-filter-research/references/audits/).
