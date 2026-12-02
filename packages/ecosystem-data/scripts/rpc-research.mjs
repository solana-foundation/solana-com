import { RPC_PROVIDERS } from "../src/rpc/provider-data.ts";
import { RPC_FEATURES } from "../src/rpc/taxonomy.ts";

export function isDate(value) {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}

function isHttpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function validateRpcProviders(providers = RPC_PROVIDERS) {
  const errors = [];
  const ids = new Set();
  const names = new Set();
  const knownFeatures = new Set(RPC_FEATURES.map(({ id }) => id));

  for (const provider of providers) {
    const { id, name, url, features } = provider;
    if (typeof id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
      errors.push(`Invalid provider ID: ${id}`);
    }
    if (ids.has(id)) errors.push(`Duplicate provider ID: ${id}`);
    ids.add(id);
    const normalizedName = name?.trim().toLowerCase();
    if (!normalizedName) errors.push(`${id}: missing provider name`);
    if (names.has(normalizedName))
      errors.push(`Duplicate provider name: ${name}`);
    names.add(normalizedName);
    if (!isHttpsUrl(url)) errors.push(`${id}: invalid HTTPS product URL`);
    if (!features || typeof features !== "object" || Array.isArray(features)) {
      errors.push(`${id}: features must be an evidence map`);
      continue;
    }

    for (const [feature, evidence] of Object.entries(features)) {
      if (!knownFeatures.has(feature)) {
        errors.push(`${id}: unknown feature ${feature}`);
      }
      if (!isHttpsUrl(evidence?.sourceUrl)) {
        errors.push(`${id}/${feature}: invalid HTTPS evidence URL`);
      }
      if (!isDate(evidence?.checkedOn)) {
        errors.push(`${id}/${feature}: invalid checkedOn date`);
      }
    }
  }

  return errors;
}

export function buildRpcResearchQueue(
  { id, staleBefore } = {},
  providers = RPC_PROVIDERS,
) {
  if (staleBefore !== undefined && !isDate(staleBefore)) {
    throw new Error("--stale-before must be a valid YYYY-MM-DD date");
  }
  if (id !== undefined && !providers.some((provider) => provider.id === id)) {
    throw new Error(`Unknown RPC provider ID: ${id}`);
  }

  return providers
    .filter((provider) => id === undefined || provider.id === id)
    .map((provider) => ({
      ...provider,
      missingFeatures: RPC_FEATURES.filter(
        (feature) => !provider.features[feature.id],
      ).map((feature) => feature.id),
      staleFeatures: Object.entries(provider.features)
        .filter(
          ([, evidence]) => staleBefore && evidence.checkedOn < staleBefore,
        )
        .map(([feature]) => feature),
    }))
    .filter(
      (provider) =>
        !staleBefore ||
        provider.staleFeatures.length > 0 ||
        Object.keys(provider.features).length === 0,
    )
    .sort((a, b) => a.id.localeCompare(b.id));
}
