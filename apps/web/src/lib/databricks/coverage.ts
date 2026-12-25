import "server-only";

import { normalizeProviderName } from "@/app/[locale]/data/data-config";
import { type DataApiConfig, DataApiResponseError } from "./server";

type CoverageResponse = {
  data?: {
    generatedAt?: string;
    providers?: unknown;
    rows?: unknown[];
  };
};

/**
 * Fetches a data-api coverage endpoint (/stablecoin-coverage,
 * /defi-coverage), whose rows each carry a `coverage` map of provider name to
 * boolean. Returns the provider columns in the dashboard's spelling and the
 * raw rows for the caller to shape.
 */
export async function fetchCoverage(
  config: DataApiConfig,
  path: string,
  label: string,
): Promise<{ generatedAt: string; providers: string[]; rows: unknown[] }> {
  const response = await fetch(`${config.baseUrl}${path}`, {
    cache: "no-store",
    headers: { "x-api-key": config.apiKey },
  });

  const payload = (await response
    .json()
    .catch(() => null)) as CoverageResponse | null;

  if (!response.ok) {
    throw new DataApiResponseError(
      `data-api ${label} request`,
      `${response.status} ${response.statusText}`.trim(),
    );
  }

  if (!Array.isArray(payload?.data?.rows)) {
    throw new DataApiResponseError(
      `data-api ${label} response`,
      "invalid-payload",
    );
  }

  const { generatedAt, rows } = payload.data;

  return {
    generatedAt:
      generatedAt && !Number.isNaN(Date.parse(generatedAt))
        ? generatedAt
        : new Date().toISOString(),
    providers: getProviders(payload.data.providers, rows),
    rows,
  };
}

/**
 * Provider columns in data-api's order, in the dashboard's spelling. Falls
 * back to the providers named in the rows' coverage (first seen first) if
 * data-api leaves the list out.
 */
function getProviders(providers: unknown, rows: unknown[]): string[] {
  const names = Array.isArray(providers)
    ? providers
    : rows.flatMap((record) => {
        const { coverage } = (record ?? {}) as Record<string, unknown>;

        return coverage && typeof coverage === "object"
          ? Object.keys(coverage)
          : [];
      });

  return [
    ...new Set(
      names
        .filter((name): name is string => typeof name === "string" && !!name)
        .map(normalizeProviderName),
    ),
  ];
}

/**
 * A row's coverage as one flag per provider column; providers the row
 * doesn't mark `true` (or doesn't mention) are false. Null if the row has no
 * coverage map.
 */
export function toCoverageFlags(
  coverage: unknown,
  providers: readonly string[],
): Record<string, boolean> | null {
  if (!coverage || typeof coverage !== "object") {
    return null;
  }

  const covered = new Set(
    Object.entries(coverage)
      .filter(([, value]) => value === true)
      .map(([provider]) => normalizeProviderName(provider)),
  );

  return Object.fromEntries(
    providers.map((provider) => [provider, covered.has(provider)]),
  );
}
