import "server-only";

import type {
  ValidatorDiversityItem,
  ValidatorEpochData,
  ValidatorStatsResponse,
} from "@/app/[locale]/data/validator-stats-data";
import { type DataApiConfig, DataApiResponseError } from "./server";

type RawEpoch = {
  epoch?: unknown;
  clientDiversity?: unknown[];
  blockBuilding?: unknown[];
};

type RawValidatorStatsResponse = {
  data?: {
    generatedAt?: string;
    epochs?: RawEpoch[];
  };
};

/**
 * Validator client and block diversity from data-api's /validator-stats,
 * powered by validators.app. Returns all epochs oldest-first.
 */
export async function getValidatorStats(
  config: DataApiConfig,
): Promise<ValidatorStatsResponse> {
  const response = await fetch(`${config.baseUrl}/validator-stats`, {
    cache: "no-store",
    headers: { "x-api-key": config.apiKey },
  });

  const payload = (await response
    .json()
    .catch(() => null)) as RawValidatorStatsResponse | null;

  if (!response.ok) {
    throw new DataApiResponseError(
      "data-api validator-stats request",
      `${response.status} ${response.statusText}`.trim(),
    );
  }

  const data = payload?.data;
  const rawEpochs = data?.epochs ?? [];

  const epochs: ValidatorEpochData[] = rawEpochs
    .flatMap((raw) => {
      const epoch = typeof raw.epoch === "number" ? raw.epoch : NaN;
      if (!Number.isFinite(epoch)) return [];

      return [
        {
          epoch,
          clientDiversity: (raw.clientDiversity ?? []).flatMap((item) => {
            const parsed = toClientItem(item);
            return parsed ? [parsed] : [];
          }),
          blockDiversity: (raw.blockBuilding ?? []).flatMap((item) => {
            const parsed = toBlockItem(item);
            return parsed ? [parsed] : [];
          }),
        },
      ];
    })
    // sort oldest → newest
    .sort((a, b) => a.epoch - b.epoch);

  return {
    generatedAt:
      data?.generatedAt && !Number.isNaN(Date.parse(data.generatedAt))
        ? data.generatedAt
        : new Date().toISOString(),
    epochs,
  };
}

function toClientItem(record: unknown): ValidatorDiversityItem | null {
  const { client, stakeShare, validatorCount } = (record ?? {}) as Record<
    string,
    unknown
  >;

  if (typeof client !== "string" || !client) return null;
  if (typeof stakeShare !== "number" || !Number.isFinite(stakeShare))
    return null;

  return {
    name: client,
    stakeWeight: stakeShare * 100,
    ...(typeof validatorCount === "number" ? { count: validatorCount } : {}),
  };
}

function toBlockItem(record: unknown): ValidatorDiversityItem | null {
  const { builder, stakeShare, validatorCount } = (record ?? {}) as Record<
    string,
    unknown
  >;

  if (typeof builder !== "string" || !builder) return null;
  if (typeof stakeShare !== "number" || !Number.isFinite(stakeShare))
    return null;

  return {
    name: builder,
    stakeWeight: stakeShare * 100,
    ...(typeof validatorCount === "number" ? { count: validatorCount } : {}),
  };
}
