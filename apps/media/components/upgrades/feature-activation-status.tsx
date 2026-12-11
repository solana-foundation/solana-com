import { unstable_cache } from "next/cache";
import { getTranslations } from "next-intl/server";
import {
  getFeatureActivationStatus,
  LARGER_TRANSACTIONS_FEATURE_ADDRESS,
  type FeatureActivationStatus as ActivationStatus,
} from "@/lib/upgrades/feature-activation";
import { address, type Address } from "@solana/kit";

const CLUSTERS = ["Testnet", "Devnet", "Mainnet"] as const;
type Cluster = (typeof CLUSTERS)[number];

const RPC_TIMEOUT_MS = 10_000;
const CACHE_SECONDS = 300;

function rpcUrl(cluster: Cluster): string {
  if (cluster === "Testnet") return "https://api.testnet.solana.com";
  if (cluster === "Devnet") return "https://api.devnet.solana.com";

  return process.env.SOLANA_RPC_URL ?? "https://api.mainnet-beta.solana.com";
}

function explorerUrl(cluster: Cluster, featureAddress: Address): string {
  const url = `https://explorer.solana.com/address/${featureAddress}`;
  if (cluster === "Testnet") return `${url}?cluster=testnet`;
  if (cluster === "Devnet") return `${url}?cluster=devnet`;

  return url;
}

const getCachedFeatureActivationStatus = unstable_cache(
  async (
    cluster: Cluster,
    featureAddress: Address,
  ): Promise<ActivationStatus> =>
    getFeatureActivationStatus(
      rpcUrl(cluster),
      featureAddress,
      AbortSignal.timeout(RPC_TIMEOUT_MS),
    ),
  ["feature-activation-status"],
  { revalidate: CACHE_SECONDS },
);

const DOT_CLASSES = {
  unavailable: "bg-white/20",
  "not-activated": "bg-white/30",
  pending: "bg-amber-400",
  active: "bg-emerald-400",
} as const;

async function FeatureActivationStatusItem({
  cluster,
  featureAddress,
}: {
  cluster: Cluster;
  featureAddress: Address;
}) {
  const t = await getTranslations("upgrades.featureActivation");
  let status: ActivationStatus | null;
  try {
    status = await getCachedFeatureActivationStatus(cluster, featureAddress);
  } catch (error) {
    console.error(
      `Failed to fetch ${cluster} feature activation status:`,
      error,
    );
    status = null;
  }

  function statusLabel(): string {
    if (status === null) return t("unavailable");
    if (status.state === "not-activated") return t("notActivated");
    if (status.state === "active") return t("active");

    return t("liveInEpoch", { epoch: status.epoch });
  }

  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${DOT_CLASSES[status?.state ?? "unavailable"]}`}
      />
      <span className="text-white/50">{cluster}</span>
      <a
        href={explorerUrl(cluster, featureAddress)}
        target="_blank"
        rel="noopener noreferrer"
        className="text-gray-300 underline decoration-white/30 underline-offset-4 hover:text-white hover:decoration-white"
      >
        {statusLabel()}
      </a>
    </span>
  );
}

/**
 * One feature gate's activation on every cluster, on a single line. Several
 * in a row stack into a compact list; `label` names the gate when there are.
 */
export async function FeatureActivationStatus({
  featureAddress = LARGER_TRANSACTIONS_FEATURE_ADDRESS,
  label,
}: {
  featureAddress?: string;
  label?: string;
}) {
  const t = await getTranslations("upgrades.featureActivation");
  const parsedFeatureAddress = address(featureAddress);

  // The Telegram note shows once, under the last gate on the page: any gate
  // with another one after it hides its own copy.
  return (
    <div
      data-feature-gate=""
      className="my-2 [&:has(~[data-feature-gate])_[data-gate-note]]:hidden"
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 rounded-lg border border-white/10 px-4 py-2.5 text-sm">
        {label && (
          <span className="mr-auto font-medium text-white">{label}</span>
        )}
        {CLUSTERS.map((cluster) => (
          <FeatureActivationStatusItem
            key={cluster}
            cluster={cluster}
            featureAddress={parsedFeatureAddress}
          />
        ))}
      </div>
      <p data-gate-note="" className="m-0 mt-3 text-sm text-white/50">
        {t.rich("notify", {
          link: (chunks) => (
            <a
              href="https://t.me/featureGateTracker"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-300 underline decoration-white/30 underline-offset-4 hover:text-white hover:decoration-white"
            >
              {chunks}
            </a>
          ),
        })}
      </p>
    </div>
  );
}
