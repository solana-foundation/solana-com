import "server-only";

import type {
  DefiCoverageResponse,
  DefiCoverageRow,
} from "@/app/[locale]/data/defi-coverage-data";
import { fetchCoverage, toCoverageFlags } from "./coverage";
import type { DataApiConfig } from "./server";

/**
 * Which providers report DEX volume for each Solana app, from data-api's
 * /defi-coverage. Rows keep data-api's order (largest median DEX volume
 * first); the volumes themselves never leave data-api.
 */
export async function getDefiCoverage(
  config: DataApiConfig,
): Promise<DefiCoverageResponse> {
  const { generatedAt, providers, rows } = await fetchCoverage(
    config,
    "/defi-coverage",
    "DeFi coverage",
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
): DefiCoverageRow | null {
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
