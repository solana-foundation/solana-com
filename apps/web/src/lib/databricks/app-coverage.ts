import "server-only";

import type {
  AppCoverageResponse,
  AppCoverageRow,
} from "@/app/[locale]/data/app-coverage-data";
import { fetchCoverage, toCoverageFlags } from "./coverage";
import type { DataApiConfig } from "./server";

/** data-api endpoints that report provider coverage per app. */
export type AppCoveragePath =
  | "/defi-coverage"
  | "/perps-coverage"
  | "/lending-coverage";

/**
 * Which providers report a metric for each Solana app, from one of data-api's
 * per-app coverage endpoints (/defi-coverage for DEX volume, /perps-coverage
 * for perps trading volume, /lending-coverage for total deposits). Rows keep
 * data-api's order (largest median value first); the values themselves never
 * leave data-api.
 */
export async function getAppCoverage(
  config: DataApiConfig,
  path: AppCoveragePath,
  /** Names the endpoint in error messages, e.g. "DeFi coverage". */
  label: string,
): Promise<AppCoverageResponse> {
  const { generatedAt, providers, rows } = await fetchCoverage(
    config,
    path,
    label,
  );
  const seen = new Set<string>();

  return {
    generatedAt,
    providers,
    rows: rows.flatMap((record) => {
      const row = toCoverageRow(record, providers);

      // app_slug keys the table rows, so keep only its first occurrence.
      if (!row || seen.has(row.appSlug)) {
        return [];
      }
      seen.add(row.appSlug);
      return [row];
    }),
  };
}

function toCoverageRow(
  record: unknown,
  providers: readonly string[],
): AppCoverageRow | null {
  const { app, app_slug, coverage } = (record ?? {}) as Record<string, unknown>;
  const flags = toCoverageFlags(coverage, providers);

  if (typeof app_slug !== "string" || !app_slug.trim() || !flags) {
    return null;
  }

  return {
    app: typeof app === "string" && app.trim() ? app : app_slug,
    appSlug: app_slug,
    coverage: flags,
  };
}
