export type DefiCoverageRow = {
  /** Display name, e.g. "Raydium"; the raw provider name for unmapped apps. */
  app: string;
  appSlug: string;
  /** Whether each provider in the response's `providers` reports DEX volume for this app. */
  coverage: Record<string, boolean>;
};

/** Body of /api/databricks/defi-coverage. */
export type DefiCoverageResponse = {
  generatedAt: string;
  /** Provider columns, in data-api's order and the dashboard's spelling. */
  providers: string[];
  /** Largest median DEX volume first, as data-api orders them. */
  rows: DefiCoverageRow[];
};

export function isDefiCoverageResponse(
  value: unknown,
): value is DefiCoverageResponse {
  return (
    !!value &&
    typeof value === "object" &&
    "providers" in value &&
    Array.isArray(value.providers) &&
    "rows" in value &&
    Array.isArray(value.rows)
  );
}
