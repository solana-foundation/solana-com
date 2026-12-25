export type AppCoverageRow = {
  /** Display name, e.g. "Raydium"; the raw provider name for unmapped apps. */
  app: string;
  appSlug: string;
  /** Whether each provider in the response's `providers` reports the metric (e.g. DEX volume) for this app. */
  coverage: Record<string, boolean>;
};

/** Body of the per-app coverage routes, e.g. /api/databricks/defi-coverage. */
export type AppCoverageResponse = {
  generatedAt: string;
  /** Provider columns, in data-api's order and the dashboard's spelling. */
  providers: string[];
  /** Largest median value first, as data-api orders them. */
  rows: AppCoverageRow[];
};

export function isAppCoverageResponse(
  value: unknown,
): value is AppCoverageResponse {
  return (
    !!value &&
    typeof value === "object" &&
    "providers" in value &&
    Array.isArray(value.providers) &&
    "rows" in value &&
    Array.isArray(value.rows)
  );
}
