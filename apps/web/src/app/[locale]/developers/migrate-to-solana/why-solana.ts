/**
 * "Why teams migrate to Solana": registry stats and the reason cards.
 * Copy lives in developers-migrate-hub.why; numbers inside the reason copy are
 * audited in src/data/metrics/claims/prose.json.
 */
export const WHY_METRICS = [
  "defi.dex-volume-12m",
  "stablecoins.circulating-supply",
  "rwa.distributed-value",
  "network.daily-active-signers",
] as const;

export type WhyMetricKey = (typeof WHY_METRICS)[number];

/**
 * Message ids for the stat labels. Registry keys contain dots, which next-intl
 * reads as nesting, so they can't be message keys themselves.
 */
export const WHY_METRIC_LABELS: Record<WhyMetricKey, string> = {
  "defi.dex-volume-12m": "dexVolume",
  "stablecoins.circulating-supply": "stablecoinSupply",
  "rwa.distributed-value": "tokenizedAssets",
  "network.daily-active-signers": "dailySigners",
};

export const WHY_REASONS: readonly { key: string; href?: string }[] = [
  { key: "liquidity", href: "/data?tab=defi&days=365" },
  { key: "oneNetwork", href: "/developers/docs/core/cpi" },
  { key: "community", href: "/community" },
  { key: "postQuantum", href: "/news/solana-is-going-post-quantum" },
  { key: "performance", href: "/upgrades/alpenglow" },
  { key: "clients", href: "/validators" },
];
