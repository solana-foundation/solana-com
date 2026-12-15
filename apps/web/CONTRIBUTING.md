# Contributing to solana.com

We really appreciate your input, and that's why we've made solana.com an
open-source project! We're all about keeping things easy and transparent when it
comes to contributing to the site, whether it's:

- Reporting a bug
- Submitting a fix
- Discussing the current state of this repo
- Proposing new features

## Avoid official recommendations

Avoid any language around making "official recommendations" such as "I recommend
product X" or "Product Y is the best". The content within this repo will be
publicly published on solana.com which is maintained by the
[Solana Foundation](https://solana.org). As such, any "product recommendations"
may appear as if coming directly from the Solana Foundation. The Solana
Foundation does not make official recommendations for products but rather helps
share what options are available in the broader Solana ecosystem.

## Avoid "picking favorites"

Avoid language similar to "service X is my favorite". When talking about or
naming specific products within the Solana ecosystem, writers and maintainers
should make their best attempt to list multiple options that meet similar use
cases. As a general rule of thumb, try to share at least 3-4 options of similar
products or services, not just a single named one. For example, when talking
about wallet providers, a writer could list Phantom, Solflare, Backpack, and
Ultimate. When talking about RPC providers, a writer should link to
[solana.com/rpc](https://solana.com/rpc) instead of listing specific names.

## Use up-to-date code snippets

Write content that uses up-to-date code. Code bases change, functions get
deprecated, and methods get removed. When submitting code snippets within the
content here, use the most up-to-date code available for the given functionality
being used. Especially net new content, like adding a new guide.

## Style guidelines

To aid in keeping both consistent content and a high-quality experience, all
code/content maintained within this repo shall use the style guidelines set
forth here.

Failure to adhere to these style guidelines will slow down the review process
and block approval/merging.

## i18n localization

Translations are handled via the lingo.dev platform. The content within this
repo is in the default/base language of English. When the content is pushed to
`main`, there is a CI/CD process to convert the shared
`packages/i18n/messages/*/en/common.json` catalogs to the other translation
variants.

## Documentation

The developer docs content for solana.com is located in the
[`/content`](/content) directory which contains the pages for `/docs`,
`/developers/cookbook`, `/developers/guides`, in the respective subdirectories.

The developer docs are built with [Fumadocs](https://fumadocs.vercel.app/). For
additional details on how files are structured, see the
[Fumadocs documentation](https://fumadocs.vercel.app/docs/headless/page-conventions#overview).

## RPC providers

For feature claims, evidence requirements, and correction requests, see the
[RPC directory claim criteria](../../docs/rpc-directory-criteria.md). These
criteria define all nine filters and how conflicting sources are handled.

To be considered for listing on the https://solana.com/rpc page, providers must
demonstrate:

- **Reliability**: High uptime with robust failover and redundancy.
- **Performance**: Low-latency responses and the ability to handle Solana's high
  throughput.
- **Documentation**: Comprehensive guides, API examples, setup instructions, and
  performance dashboards.
- **Developer Support**: Strong resources, active community engagement, and
  transparent service status reporting.
- **Compliance**: Review by the Solana Foundation to ensure technical, security,
  and operational standards are met.

### Latency region

The directory shows each benchmarked provider's median latency from Frankfurt
(FRA). To show yours from another region, open a pull request that sets `region`
on your entry in `RPC_DATA_PROVIDERS` in
[`src/app/[locale]/rpc/providers.ts`](src/app/[locale]/rpc/providers.ts):

```ts
fluxrpc: { name: "FluxRPC", region: "ams" },
```

- Use a region the /data RPC tab reports for the default TSW infra: `ewr`,
  `pit`, `lax`, `lon`, `fra`, `ams`, `tyo` or `sgp`. Type checks and tests
  reject any other value.
- Check your numbers first on
  `https://solana.com/data?tab=rpc&providers=<name>&region=<region>`.
- Only providers in the /data RPC benchmark show a latency value.
- A non-default region is labelled next to the value (for example `1 ms · AMS`),
  and the /data link opens in that region.
