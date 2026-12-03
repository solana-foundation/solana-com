export type ValidatorDiversityItem = {
  name: string;
  /** Percentage 0–100. */
  stakeWeight: number;
  count?: number;
};

export type ValidatorEpochData = {
  epoch: number;
  clientDiversity: ValidatorDiversityItem[];
  blockDiversity: ValidatorDiversityItem[];
};

/** Body of /api/databricks/validator-stats. */
export type ValidatorStatsResponse = {
  generatedAt: string;
  epochs: ValidatorEpochData[];
};

export function isValidatorStatsResponse(
  value: unknown,
): value is ValidatorStatsResponse {
  return (
    !!value &&
    typeof value === "object" &&
    "epochs" in value &&
    Array.isArray(value.epochs)
  );
}
