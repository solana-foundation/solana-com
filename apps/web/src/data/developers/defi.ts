// Every link and stat source on /developers/defi lives here so
// `pnpm validate:content` can check it. Copy lives in the
// `developers-defi` messages, keyed by the ids below.

export const HERO_COMMAND =
  "npx -y create-solana-dapp@latest -t solana-foundation/templates/kit/nextjs-anchor";

export const HERO_BUTTONS = [
  { id: "quickstart", variant: "primary", href: "/developers/docs/quickstart" },
  { id: "defiDocs", variant: "secondary", href: "/developers/docs/defi" },
] as const;

// Each stat renders its registry value (src/data/metrics) beside its label.
export const STATS = [
  { id: "dexVolume", metric: "defi.dex-volume-30d" },
  { id: "stablecoins", metric: "stablecoins.circulating-supply" },
  { id: "computeUnits", metric: "network.block-compute-limit" },
  { id: "txSize", metric: "network.max-transaction-size" },
] as const;

export const STATS_METRICS = STATS.map(({ metric }) => metric);

export const STATS_LIVE_LINK = { id: "liveData", href: "/data" } as const;

export const NETWORK_PROPERTIES = [
  {
    id: "composability",
    links: [{ id: "cpi", href: "/developers/docs/core/cpi" }],
  },
  {
    id: "parallel",
    links: [{ id: "transactions", href: "/developers/docs/core/transactions" }],
  },
  {
    id: "fees",
    links: [{ id: "fees", href: "/developers/docs/core/fees/fee-structure" }],
  },
  {
    id: "speed",
    links: [
      { id: "slotTimes", href: "/200ms" },
      { id: "alpenglow", href: "/alpenglow" },
    ],
  },
] as const;

export const STACK_STEPS = [
  {
    id: "program",
    links: [
      { id: "anchor", href: "https://www.anchor-lang.com/docs" },
      { id: "pinocchio", href: "https://github.com/anza-xyz/pinocchio" },
    ],
  },
  {
    id: "test",
    links: [
      { id: "litesvm", href: "/developers/docs/tools/litesvm" },
      { id: "mollusk", href: "/developers/docs/programs/testing/mollusk" },
      { id: "surfpool", href: "/developers/docs/tools/surfpool" },
    ],
  },
  {
    id: "clients",
    links: [{ id: "codama", href: "/developers/docs/programs/codama/clients" }],
  },
  {
    id: "app",
    links: [
      { id: "frontend", href: "/developers/docs/frontend" },
      { id: "migrate", href: "/developers/docs/frontend/web3-compat" },
    ],
  },
] as const;

export const TEMPLATES = [
  { id: "nextjsAnchor", href: "/developers/templates/nextjs-anchor" },
  { id: "reactViteAnchor", href: "/developers/templates/react-vite-anchor" },
  { id: "pinocchioCounter", href: "/developers/templates/pinocchio-counter" },
] as const;

export const TEMPLATES_LINK = {
  id: "allTemplates",
  href: "/developers/templates",
} as const;

export const PRIMITIVES = [
  {
    id: "swaps",
    links: [
      { id: "jupiter", href: "https://developers.jup.ag/docs" },
      { id: "carbium", href: "https://carbium.sh/docs/quote" },
      {
        id: "bitpont",
        href: "https://www.bitpont.com/help/ai-agents/swaps-and-limit-orders/#field-example",
      },
    ],
  },
  {
    id: "liquidity",
    links: [
      { id: "orca", href: "https://docs.orca.so" },
      { id: "raydium", href: "https://docs.raydium.io" },
      { id: "meteora", href: "https://docs.meteora.ag" },
    ],
  },
  {
    id: "lending",
    links: [
      { id: "kamino", href: "https://kamino.com/docs" },
      { id: "jupiterLend", href: "https://developers.jup.ag/docs/lend" },
      { id: "save", href: "https://docs.save.finance" },
    ],
  },
  {
    id: "perps",
    links: [
      { id: "jupiterPerps", href: "https://developers.jup.ag/docs/perps" },
      { id: "perpsGuide", href: "/news/build-onchain-perps" },
    ],
  },
  {
    id: "oracles",
    links: [
      { id: "pyth", href: "https://docs.pyth.network/price-feeds" },
      { id: "switchboard", href: "https://docs.switchboard.xyz" },
    ],
  },
  {
    id: "staking",
    links: [
      { id: "sanctum", href: "https://learn.sanctum.so" },
      { id: "jito", href: "https://docs.jito.wtf" },
      { id: "marinade", href: "https://docs.marinade.finance" },
    ],
  },
  {
    id: "stablecoins",
    links: [
      {
        id: "usdc",
        href: "https://developers.circle.com/stablecoins/usdc-contract-addresses",
      },
      { id: "pyusd", href: "https://www.paxos.com/pyusd" },
      { id: "overview", href: "/solutions/stablecoins" },
    ],
  },
  {
    id: "crossChain",
    links: [
      { id: "cctp", href: "https://developers.circle.com/cctp" },
      { id: "wormhole", href: "https://wormhole.com/docs" },
      { id: "debridge", href: "https://docs.debridge.com" },
      { id: "layerzero", href: "https://docs.layerzero.network/v2" },
    ],
  },
  {
    id: "tokenExtensions",
    links: [
      {
        id: "transferHook",
        href: "/developers/docs/tokens/extensions/transfer-hook",
      },
      {
        id: "interestBearing",
        href: "/developers/docs/tokens/extensions/interest-bearing-tokens",
      },
      {
        id: "scaledUiAmount",
        href: "/developers/docs/tokens/extensions/scaled-ui-amount",
      },
      {
        id: "confidential",
        href: "/developers/docs/tokens/extensions/confidential-transfer",
      },
    ],
  },
] as const;

export const LANDING_STEPS = [
  {
    id: "computeBudget",
    links: [
      {
        id: "priorityFees",
        href: "/developers/cookbook/transactions/add-priority-fees",
      },
      {
        id: "optimizeCompute",
        href: "/developers/cookbook/transactions/optimize-compute",
      },
    ],
  },
  {
    id: "txFormat",
    links: [
      { id: "v1", href: "/news/transaction-v1-and-the-alt-trade-off" },
      {
        id: "lookupTables",
        href: "/developers/cookbook/transactions/lookup-tables",
      },
    ],
  },
  {
    id: "delivery",
    links: [
      { id: "swqos", href: "/developers/docs/defi/stake-weighted-qos" },
      { id: "providers", href: "/developers/docs/rpc/providers" },
      { id: "rpc", href: "/rpc" },
    ],
  },
  {
    id: "mev",
    links: [
      { id: "mevProtection", href: "/developers/docs/defi/mev-protection" },
    ],
  },
  {
    id: "confirm",
    links: [
      {
        id: "confirmation",
        href: "/developers/cookbook/transactions/confirmation",
      },
      { id: "retry", href: "/developers/cookbook/transactions/retry" },
    ],
  },
] as const;

export const SECURITY_ITEMS = [
  {
    id: "multisig",
    links: [{ id: "squads", href: "https://docs.squads.so" }],
  },
  {
    id: "verify",
    links: [
      {
        id: "verifiedBuilds",
        href: "/developers/docs/programs/verified-builds",
      },
    ],
  },
  {
    id: "audit",
    links: [{ id: "security", href: "/news/solana-ecosystem-security" }],
  },
  {
    id: "monitor",
    links: [{ id: "microscope", href: "/microscope" }],
  },
] as const;

export const SECURITY_CHECKLIST_LINK = {
  id: "productionReadiness",
  href: "/developers/docs/tools/security#key-management",
} as const;

export const READING = [
  { id: "perps", href: "/news/build-onchain-perps" },
  { id: "propAmms", href: "/news/understanding-proprietary-amms" },
  { id: "v1Transactions", href: "/news/transaction-v1-and-the-alt-trade-off" },
  { id: "slotTimes", href: "/news/slot-time-reduction-effects" },
] as const;

export const COMMUNITY_LINKS = [
  { id: "stackExchange", href: "https://solana.stackexchange.com" },
  { id: "discord", href: "https://solana.com/discord" },
  { id: "forum", href: "https://forum.solana.com" },
  { id: "hackathons", href: "/hackathons" },
] as const;
