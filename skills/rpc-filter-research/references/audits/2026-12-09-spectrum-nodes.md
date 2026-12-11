# Spectrum Nodes RPC directory review

Checked on 9 December 2026 (Pacific/Auckland). Spectrum Nodes qualifies as a
candidate for Solana Foundation review. The public evidence establishes a
distinct hosted Solana RPC offering and an identifiable operator. Foundation
review remains unverified.
[Solana RPC product](https://spectrumnodes.com/networks/solana-rpc),
[terms of service](https://spectrumnodes.com/terms-of-service),
[listing criteria](../../../../apps/web/CONTRIBUTING.md#rpc-providers).

## Candidate identity

Proposed ID `spectrum-nodes`, display name Spectrum Nodes, and listing URL
[Spectrum's Solana RPC page](https://spectrumnodes.com/networks/solana-rpc). The
terms name Simply VC Limited as the operator. Spectrum identifies Simply Labs
and Simply Staking as related brands. The canonical directory, historical
audits, and Solana.com `/data` mappings yielded no matching record, prior hold,
or benchmark identity. The new company record uses the same `spectrum-nodes` ID
and provides the Solana docs, official social links, a full logo from Spectrum's
website, and a square mark from its GitHub organization. The plan table lists
Solana Mainnet from Starter and Devnet from Growth. The page header uses a
generic Testnet label. The detailed table supports naming Mainnet and Devnet.
[Terms](https://spectrumnodes.com/terms-of-service),
[operator background](https://spectrumnodes.com/blog/what-happens-when-an-rpc-goes-down),
[official GitHub organization](https://github.com/Spectrum-Nodes),
[full logo](https://spectrumnodes.com/logos/spectrum-full-main-logo.png),
[square mark](https://avatars.githubusercontent.com/u/263991715?v=4).

## Listing criteria

- **Reliability.** Spectrum describes continuous health checks, automatic
  failover for its fleet, and bare-metal redundancy. Its public status dashboard
  reports live network health by location. Solana-specific uptime and failover
  under load remain unverified.
  [Failover](https://spectrumnodes.com/blog/what-happens-when-an-rpc-goes-down),
  [status](https://status.spectrumnodes.com/).
- **Performance.** The Solana page describes plan limits and analytics. A
  third-party EU West transaction-landing benchmark includes a Spectrum
  endpoint. That measurement covers transaction landing. Solana JSON-RPC
  response latency and sustained throughput remain unverified.
  [Solana RPC product](https://spectrumnodes.com/networks/solana-rpc),
  [transaction-landing benchmark](https://github.com/Netticode-Oy/solana-landing-benchmark/blob/main/README.md).
- **Documentation and developer support.** Public endpoint setup, Solana API
  examples, and live status reporting are available. Spectrum describes customer
  dashboards for request volume, errors, and latency, 24/7 ticket support, and
  direct Slack access for Enterprise and Custom. Public social channels are
  linked. Community response and customer dashboard data were outside this pass.
  [Endpoint setup](https://spectrumnodes.com/docs/user-guides/create-your-first-endpoint),
  [Solana API](https://spectrumnodes.com/docs/chains/solana),
  [Solana product and support](https://spectrumnodes.com/networks/solana-rpc),
  [plan-specific support](https://spectrumnodes.com/blog/best-solana-rpc-providers-2027).
- **Compliance.** Spectrum says it has a SOC 2 Type II attestation and offers
  the report on request. Solana Foundation review remains unverified.
  [Spectrum infrastructure and attestation](https://spectrumnodes.com/about),
  [listing criteria](../../../../apps/web/CONTRIBUTING.md#rpc-providers).

## Filter evidence

All rows refer to the proposed `spectrum-nodes` record and were checked on
2026-12-09. There are no existing values. Supported rows can inform a listing
after Foundation review.

| Filter      | Verdict and coverage        | Product, network, and limits                                                                                                                                                                                                                                                                                                                                                                                                               | Sources                                                                                                                                                                                                                                            |
| ----------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `websocket` | Uncertain, unresolved       | Spectrum advertises Solana WebSocket endpoints. Its setup guide describes WS URLs and qualifies protocol availability by chain. The reviewed material leaves native Solana PubSub methods and their plan or cluster coverage unverified.                                                                                                                                                                                                   | [Solana RPC product](https://spectrumnodes.com/networks/solana-rpc), [endpoint setup](https://spectrumnodes.com/docs/user-guides/create-your-first-endpoint)                                                                                       |
| `grpc`      | Uncertain, unresolved       | Spectrum says it provisions gRPC streaming on request on separately quoted dedicated Solana nodes. Its Yellowstone FAQ refers to Spectrum as offering gRPC. The product description leaves the served Geyser subscription types, Yellowstone compatibility, and cluster coverage unverified.                                                                                                                                               | [Dedicated Solana offering and FAQ](https://spectrumnodes.com/blog/best-solana-rpc-providers-2027)                                                                                                                                                 |
| `history`   | Uncertain, unresolved       | The standard Mainnet and Devnet plan table marks Archive unavailable. Spectrum describes a separate on-request dedicated archive setup. Its Solana-specific retention, earliest slot, and applicable clusters are undocumented in the reviewed sources.                                                                                                                                                                                    | [Solana plan table](https://spectrumnodes.com/networks/solana-rpc), [dedicated Solana offering](https://spectrumnodes.com/blog/best-solana-rpc-providers-2027), [archive overview](https://spectrumnodes.com/blog/archive-node-providers-compared) |
| `enhanced`  | Supported, verified current | Spectrum API offers Solana SPL and Token-2022 metadata and wallet portfolios, plus Jupiter quotes and prices. The paid plans list full API access. Free-plan access to these methods and Devnet coverage were unverified.                                                                                                                                                                                                                  | [Solana API](https://spectrumnodes.com/docs/chains/solana), [Jupiter methods](https://spectrumnodes.com/docs/api-reference/swaps#getjupiterquote), [pricing](https://spectrumnodes.com/pricing)                                                    |
| `free`      | Uncertain, unresolved       | The platform lists a recurring Free plan with 10M monthly credits, three endpoints, and 25 requests per second. Signup requires SMS verification. The Solana FAQ mentions free access to public RPC endpoints, while the plan table explicitly marks Free unavailable for both Mainnet and Devnet. The table's availability icons were checked directly in the HTML. A distinct provider-operated free Solana endpoint remains unverified. | [Solana plan table and FAQ](https://spectrumnodes.com/networks/solana-rpc), [pricing](https://spectrumnodes.com/pricing), [signup terms](https://spectrumnodes.com/terms-of-service#sms-account-verification)                                      |
| `trial`     | Uncertain, unresolved       | Public materials establish a general Free plan and an API demo. Time-limited access to paid Solana RPC or dedicated features remains unverified.                                                                                                                                                                                                                                                                                           | [Pricing](https://spectrumnodes.com/pricing), [API demo](https://spectrumnodes.com/docs/api-reference/swaps#getjupiterquote), [dedicated Solana offering](https://spectrumnodes.com/blog/best-solana-rpc-providers-2027)                           |
| `dedicated` | Supported, verified current | Separately quoted validating or non-validating Solana nodes reserve capacity for the customer and appear in the dashboard. Cluster-specific eligibility is unspecified.                                                                                                                                                                                                                                                                    | [Dedicated Solana offering](https://spectrumnodes.com/blog/best-solana-rpc-providers-2027), [dedicated node setup](https://spectrumnodes.com/docs/foundation-guides/view-dedicated-nodes)                                                          |
| `regions`   | Supported, verified current | Separately quoted dedicated Solana nodes are available in the Netherlands and Canada. Shared regional choices and automatic failover for a dedicated configuration remain unverified.                                                                                                                                                                                                                                                      | [Dedicated Solana locations](https://spectrumnodes.com/blog/best-solana-rpc-providers-2027)                                                                                                                                                        |
| `sla`       | Supported, verified current | The Solana product table includes Enterprise for Mainnet and Devnet and the product page advertises an uptime SLA. Spectrum's support page explicitly includes custom SLAs and guaranteed support response times on Enterprise. Sitewide terms provide services as available. Qualify the filter as an Enterprise custom agreement, with exact commitments and remedies subject to that agreement.                                         | [Solana product and plan table](https://spectrumnodes.com/networks/solana-rpc), [Enterprise support terms](https://spectrumnodes.com/contact), [general terms](https://spectrumnodes.com/terms-of-service)                                         |

## Security and operational screening

**No material signal found** for the official Spectrum Nodes RPC service in
public searches for the product, domain, operator and related brands using scam,
phishing, malware, breach, incident, outage, shutdown, and regulatory warning
terms. An April 2025 operator warning concerns an impersonation site targeting
Simply Staking users. The warning directed users to its official staking domain.
No evidence linked that episode to a compromise of Spectrum RPC. The scope of
remediation for the impersonation remains unverified. The official status
dashboard confirmed public reporting, with a short displayed time window. It
provides limited evidence for incident history.
[Archived operator warning](https://www.teapawt.net/mfelicepace/reposts),
[operator security disclosures](https://spectrumnodes.com/about),
[live status](https://status.spectrumnodes.com/).

No accounts, purchases, provider outreach, or live Solana endpoint performance
tests were used in this pass.
