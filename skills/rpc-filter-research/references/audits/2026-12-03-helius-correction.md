# Helius SLA and regional RPC correction — 3 December 2026

This targeted follow-up supersedes the Helius SLA and regional-source findings
in the [directory audit](2026-12-03.md) and its historical JSON ledger. Requiring
a public contract to establish SLA availability was too strict for a directory
that permits Enterprise and separately quoted plans.

| Provider | Filter | Product / plan | Previous value | Verdict / coverage | Sources | Checked date | Change and limits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `helius` | `sla` | Solana Enterprise; paid-plan support | Absent / uncertain | Supported / `corrected` | [Pricing](https://www.helius.dev/pricing), [agreement §4.2](https://www.helius.dev/terms) | 2026-12-03 | Add SLA. Enterprise lists latency and uptime SLAs; paid plans list support-response SLAs. Commitments and remedies depend on an order form or incorporated SLA. |
| `helius` | `regions` | Standard shared Solana RPC | Present, sourced to deprecated-node docs; note limited to LaserStream | Supported / `corrected` | [RPC FAQs](https://www.helius.dev/docs/faqs/rpc#can-i-get-a-specific-region-for-my-rpc-endpoint) | 2026-12-03 | Replace the source and note: shared requests route automatically to the closest server across Asia, North America, and Europe. Specialized regional requirements require discussion with sales. |

Pricing identifies an available SLA offering for Solana. The agreement's
contractual conditions qualify that offering; they do not contradict its
availability. No uptime percentage or remedy is inferred. The pricing page's
99.99% comparison is labeled as a February 19, 2024 snapshot, so it is not used
as a guarantee.

The RPC FAQs list nodes in Asia, North America, and Europe and explain automatic
routing on standard shared plans. This directly qualifies for regional routing
without relying on LaserStream or a dedicated node product. It does not
establish self-service region selection or failover.

Canonical sources and English/Spanish notes are updated; other locales retain
the established English fallback. The criteria and research reference clarify
that published plan terms can establish SLA availability without publishing a
customer's private order form. This applies to all providers; other providers
have not been re-audited here.

Helius now has seven supported filters. Trial and dedicated-node tags remain
absent. Only SLA and regional RPC were checked here; the other five affirmative
tags retain their existing sources and dates. No identities, benchmark mappings,
rendering, or filter IDs changed.

## Validation

- `rpc:validate` passed; the Helius research queue reports seven affirmative
  entries, with only `trial` and `dedicated` absent.
- Ecosystem-data tests (five), type checks, and lint passed.
- Targeted web RPC tests passed (12 tests).
- All seven `pnpm check --affected` steps passed, including web type checks,
  lint, tests, formatting, and i18n checks.
- Inspected all locale catalogs: English and Spanish own Helius notes; both
  include the new SLA note and corrected regional note.
