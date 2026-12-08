export type StablecoinCoverageRow = {
  /** Whether each provider in the response's `providers` covers this stablecoin. */
  coverage: Record<string, boolean>;
  mintAddress: string;
  /** Null when no symbol is known for the mint; the table then shows the shortened mint address. */
  token: string | null;
};

/** Body of /api/databricks/stablecoin-coverage. */
export type StablecoinCoverageResponse = {
  generatedAt: string;
  /**
   * Provider columns, in data-api's order. Names follow the dashboard's
   * spelling (normalizeProviderName maps data-api's "DefiLlama" to
   * "DeFiLlama"), so a provider added to data-api shows up without a change
   * here.
   */
  providers: string[];
  /** Largest circulating supply first, as data-api orders them. */
  rows: StablecoinCoverageRow[];
};

export function isStablecoinCoverageResponse(
  value: unknown,
): value is StablecoinCoverageResponse {
  return (
    !!value &&
    typeof value === "object" &&
    "providers" in value &&
    Array.isArray(value.providers) &&
    "rows" in value &&
    Array.isArray(value.rows)
  );
}
