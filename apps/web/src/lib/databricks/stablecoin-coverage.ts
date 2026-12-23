import "server-only";

import type {
  StablecoinCoverageResponse,
  StablecoinCoverageRow,
} from "@/app/[locale]/data/stablecoin-coverage-data";
import { fetchCoverage, toCoverageFlags } from "./coverage";
import type { DataApiConfig } from "./server";

/**
 * Which providers report each Solana stablecoin, from data-api's
 * /stablecoin-coverage. Rows keep data-api's order (largest circulating
 * supply first); the supply values themselves never leave data-api.
 */
export async function getStablecoinCoverage(
  config: DataApiConfig,
): Promise<StablecoinCoverageResponse> {
  const { generatedAt, providers, rows } = await fetchCoverage(
    config,
    "/stablecoin-coverage",
    "stablecoin coverage",
  );

  return {
    generatedAt,
    providers,
    rows: rows.flatMap((record) => {
      const row = toCoverageRow(record, providers);

      return row ? [row] : [];
    }),
  };
}

function toCoverageRow(
  record: unknown,
  providers: readonly string[],
): StablecoinCoverageRow | null {
  const { coverage, mint_address, token } = (record ?? {}) as Record<
    string,
    unknown
  >;
  const flags = toCoverageFlags(coverage, providers);

  if (typeof mint_address !== "string" || !mint_address || !flags) {
    return null;
  }

  return {
    coverage: flags,
    mintAddress: mint_address,
    token: typeof token === "string" && token.trim() ? token : null,
  };
}
