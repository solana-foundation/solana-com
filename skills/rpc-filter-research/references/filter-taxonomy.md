# RPC Filter Taxonomy

For shareable definitions, evidence requirements, and correction requests, see
[RPC directory claim criteria](../../../docs/rpc-directory-criteria.md). Keep
that document aligned with this reference when definitions change.

Use with `packages/ecosystem-data/src/rpc/taxonomy.ts` and
`rpc.directory.featureLabels` / `featureDefinitions` in
`packages/i18n/messages/web/en/common.json`. Those files define the live keys,
groups, and reader-facing meanings. Recheck them before using this reference;
keep this document synchronized when the taxonomy changes.

Canonical records and their nested evidence live in
`packages/ecosystem-data/src/rpc/provider-data.ts`. Each affirmative entry is
`{ sourceUrl, checkedOn }`. Missing evidence means unknown; it does not mean
unsupported. Record negative or uncertain research verdicts in the audit, not as
invented boolean fields in the registry.

| ID          | Group       | Meaning and qualifying evidence                                                                                                                 | Insufficient evidence                                                                                                 |
| ----------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `websocket` | streaming   | Standard Solana PubSub subscriptions for account, program, slot, or signature updates over WebSocket.                                           | HTTP RPC alone, generic WebSocket support for another chain, proprietary streams alone.                               |
| `grpc`      | streaming   | Solana validator Geyser account, transaction, slot, or block streams delivered over gRPC, including documented Yellowstone-compatible services. | WebSocket subscriptions, generic gRPC on another chain, a validator plugin repository without a hosted offering.      |
| `history`   | data        | Transactions, blocks, or signatures older than a node's recent window. Document the actual retention range and network.                         | Normal recent RPC reads, historical token prices alone, generic multi-chain archive marketing without Solana support. |
| `enhanced`  | data        | Solana methods beyond standard JSON-RPC, such as DAS, token APIs, parsed events, or documented extended data APIs.                              | Standard RPC methods, SDK wrappers alone, unspecified “enhanced performance.”                                         |
| `free`      | access      | Ongoing no-cost Solana RPC plan, usually capped by requests or credits. Record sign-in and network restrictions.                                | Expiring credits, a time-limited trial, a generic “start free” slogan contradicted by plan terms.                     |
| `trial`     | access      | Time-limited free access to paid service features. State duration and eligibility when documented.                                              | Ongoing free plan alone, a demo or sales consultation without trial access.                                           |
| `dedicated` | access      | A Solana node reserved for the customer's traffic. Note enterprise or separately quoted availability.                                           | A private API key, paid access to shared infrastructure, dedicated support alone.                                     |
| `regions`   | reliability | Solana endpoints offered in more than one geographic region, including documented regional routing.                                             | A global company, CDN presence alone, multiple chains or clusters mistaken for regions.                               |
| `sla`       | reliability | Published service terms with uptime or support commitments applicable to the Solana offering. Note eligible plans.                              | Status-page uptime, a marketing reliability claim alone, a target without published service terms.                    |

An ongoing free plan and a separate trial can both qualify if each is evidenced.
Do not assume all features are included in a provider's free plan because both
tags are present. Separate add-ons and adjacent products must explicitly apply
to that provider's Solana offering, with the distinction preserved in the note.

For `sla`, official pricing or plan terms explicitly listing uptime or support
SLAs for an identified Solana plan establish availability. A private order form
need not be public. Retain any order-form or incorporated-SLA conditions in the
note; only publish specific service levels or remedies when directly evidenced.
Generic reliability claims and sales invitations without an identified SLA
offering do not qualify.

Historical data does not promise full history from genesis, historical account
state, or identical Mainnet/Devnet/Testnet retention. Yellowstone gRPC does not
imply archive access. Multiple regions do not prove user-selectable endpoints,
automatic failover, or a particular latency. An SLA tag does not publish an
uptime percentage; verify applicable terms before adding such copy.

Earlier audits identified conflicts around Ankr's recent history, FluxRPC's Fogo
versus Solana history, NOWNodes' Solana archive availability, expiring free
offers, and Solana Vibe Station's SLA percentage and archival starting block.
Use those as prompts to investigate current sources, not permanent capability
verdicts. Do not carry those historical conclusions forward without review.
