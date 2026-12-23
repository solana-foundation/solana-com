import type { CompanyId } from "../companies";
import type { RpcFeatureId } from "./taxonomy";

export type RpcFeatureEvidence = {
  readonly sourceUrl: string;
  readonly checkedOn: string;
};

export type RpcProvider = {
  readonly id: string;
  readonly name: string;
  readonly url: string;
  /** Existing canonical company identity, when one is established. */
  readonly companyId?: CompanyId;
  /** Missing evidence means unknown, not an assertion of unavailable service. */
  readonly features: Readonly<
    Partial<Record<RpcFeatureId, RpcFeatureEvidence>>
  >;
};

/**
 * Canonical provider identities and researched claims. Edit each provider here.
 * Source audits: docs/research/eco-859-rpc-directory.md and
 * skills/rpc-filter-research/references/audits/2026-12-03.md.
 * Benchmark mappings and directory presentation belong to the consuming app.
 */
export const RPC_PROVIDERS: readonly RpcProvider[] = [
  {
    id: "alchemy",
    name: "Alchemy",
    url: "https://www.alchemy.com/solana",
    features: {
      free: {
        sourceUrl: "https://www.alchemy.com/pricing",
        checkedOn: "2026-12-03",
      },
      websocket: {
        sourceUrl:
          "https://www.alchemy.com/docs/reference/solana-subscription-api-endpoints",
        checkedOn: "2026-12-03",
      },
      grpc: {
        sourceUrl:
          "https://www.alchemy.com/docs/reference/yellowstone-grpc-api-overview",
        checkedOn: "2026-12-03",
      },
      history: {
        sourceUrl:
          "https://www.alchemy.com/blog/how-alchemy-built-the-fastest-archival-methods-on-solana",
        checkedOn: "2026-12-03",
      },
      enhanced: {
        sourceUrl:
          "https://www.alchemy.com/docs/reference/feature-support-by-chain",
        checkedOn: "2026-12-03",
      },
      regions: {
        sourceUrl:
          "https://www.alchemy.com/docs/reference/solana-subscription-api-endpoints",
        checkedOn: "2026-12-03",
      },
    },
    companyId: "alchemy",
  },
  {
    id: "ankr",
    name: "Ankr",
    url: "https://www.ankr.com/rpc/solana/",
    features: {
      websocket: {
        sourceUrl: "https://www.ankr.com/docs/rpc-service/pricing/",
        checkedOn: "2026-12-03",
      },
      regions: {
        sourceUrl: "https://www.ankr.com/docs/rpc-service/regions/",
        checkedOn: "2026-12-03",
      },
      sla: {
        sourceUrl: "https://www.ankr.com/docs/rpc-service/sla/",
        checkedOn: "2026-12-03",
      },
    },
    companyId: "ankr",
  },
  {
    id: "blockdaemon",
    name: "Blockdaemon",
    url: "https://www.blockdaemon.com/networks",
    features: {
      dedicated: {
        sourceUrl: "https://www.blockdaemon.com/networks",
        checkedOn: "2026-12-03",
      },
      websocket: {
        sourceUrl: "https://docs.blockdaemon.com/reference/rpc-websocket",
        checkedOn: "2026-12-03",
      },
      history: {
        sourceUrl: "https://docs.blockdaemon.com/docs/historical-data",
        checkedOn: "2026-12-03",
      },
    },
    companyId: "blockdaemon",
  },
  {
    id: "carbium",
    name: "Carbium",
    url: "https://carbium.sh/",
    companyId: "carbium",
    features: {
      websocket: {
        sourceUrl: "https://carbium.sh/docs/websocket",
        checkedOn: "2026-12-03",
      },
      grpc: {
        sourceUrl: "https://carbium.sh/docs/stream",
        checkedOn: "2026-12-03",
      },
      history: {
        sourceUrl: "https://carbium.sh/docs/migrate",
        checkedOn: "2026-12-03",
      },
      enhanced: {
        sourceUrl: "https://carbium.sh/docs/das",
        checkedOn: "2026-12-03",
      },
    },
  },
  {
    id: "chainflow",
    name: "Chainflow",
    url: "https://chainflow.io/tools/",
    features: {},
    companyId: "chainflow",
  },
  {
    id: "chainstack",
    name: "Chainstack",
    url: "https://chainstack.com/build-better-with-solana/",
    features: {
      free: {
        sourceUrl: "https://chainstack.com/build-better-with-solana/",
        checkedOn: "2026-12-03",
      },
      dedicated: {
        sourceUrl: "https://chainstack.com/build-better-with-solana/",
        checkedOn: "2026-12-03",
      },
      websocket: {
        sourceUrl: "https://chainstack.com/build-better-with-solana/",
        checkedOn: "2026-12-03",
      },
      grpc: {
        sourceUrl: "https://chainstack.com/build-better-with-solana/",
        checkedOn: "2026-12-03",
      },
      history: {
        sourceUrl: "https://chainstack.com/build-better-with-solana/",
        checkedOn: "2026-12-03",
      },
      regions: {
        sourceUrl: "https://chainstack.com/build-better-with-solana/",
        checkedOn: "2026-12-03",
      },
      sla: {
        sourceUrl: "https://chainstack.com/enterprise-support-sla/",
        checkedOn: "2026-12-03",
      },
    },
    companyId: "chainstack",
  },
  {
    id: "digital-energy",
    name: "Digital Energy",
    url: "https://rpc-landing.digital-energy.io/",
    features: {
      free: {
        sourceUrl: "https://rpc-landing.digital-energy.io/",
        checkedOn: "2026-12-03",
      },
      websocket: {
        sourceUrl: "https://rpc-landing.digital-energy.io/",
        checkedOn: "2026-12-03",
      },
    },
    companyId: "digital-energy",
  },
  {
    id: "erpc",
    name: "ERPC",
    url: "https://erpc.global/en/chains/solana/",
    features: {
      free: {
        sourceUrl: "https://erpc.global/en/price/",
        checkedOn: "2026-12-21",
      },
      trial: {
        sourceUrl: "https://erpc.global/en/price/",
        checkedOn: "2026-12-21",
      },
      dedicated: {
        sourceUrl: "https://erpc.global/en/doc/rpc/dedicated/",
        checkedOn: "2026-12-23",
      },
      websocket: {
        sourceUrl: "https://erpc.global/en/doc/rpc/enhanced-websocket/",
        checkedOn: "2026-12-21",
      },
      grpc: {
        sourceUrl: "https://erpc.global/en/grpc/",
        checkedOn: "2026-12-21",
      },
      history: {
        sourceUrl: "https://erpc.global/en/doc/rpc/general/",
        checkedOn: "2026-12-21",
      },
      enhanced: {
        sourceUrl: "https://erpc.global/en/doc/rpc/extended-apis/",
        checkedOn: "2026-12-21",
      },
      regions: {
        sourceUrl: "https://erpc.global/en/chains/solana/",
        checkedOn: "2026-12-21",
      },
      sla: {
        sourceUrl: "https://erpc.global/en/sla/",
        checkedOn: "2026-12-21",
      },
    },
    companyId: "erpc",
  },
  {
    id: "fluxrpc",
    name: "FluxRPC",
    url: "https://fluxrpc.com/",
    features: {
      free: {
        sourceUrl: "https://fluxrpc.com/",
        checkedOn: "2026-12-03",
      },
      websocket: {
        sourceUrl: "https://fluxrpc.com/docs",
        checkedOn: "2026-12-03",
      },
      grpc: {
        sourceUrl: "https://fluxrpc.com/docs",
        checkedOn: "2026-12-03",
      },
      enhanced: {
        sourceUrl: "https://fluxrpc.com/docs/rpc/getTokenAccountsCount",
        checkedOn: "2026-12-03",
      },
      regions: {
        sourceUrl: "https://fluxrpc.com/docs/getting-started",
        checkedOn: "2026-12-03",
      },
      sla: {
        sourceUrl: "https://fluxrpc.com/docs/customer-support",
        checkedOn: "2026-12-03",
      },
    },
    companyId: "fluxrpc",
  },
  {
    id: "getblock",
    name: "GetBlock",
    url: "https://getblock.io/nodes/sol/",
    features: {
      free: {
        sourceUrl: "https://getblock.io/nodes/sol/",
        checkedOn: "2026-12-03",
      },
      dedicated: {
        sourceUrl: "https://getblock.io/nodes/sol/",
        checkedOn: "2026-12-03",
      },
      websocket: {
        sourceUrl: "https://getblock.io/nodes/sol/",
        checkedOn: "2026-12-03",
      },
      grpc: {
        sourceUrl: "https://getblock.io/nodes/sol/",
        checkedOn: "2026-12-03",
      },
      history: {
        sourceUrl: "https://getblock.io/blog/getblock-dev-update-april-2025/",
        checkedOn: "2026-12-03",
      },
      regions: {
        sourceUrl: "https://getblock.io/nodes/sol/",
        checkedOn: "2026-12-03",
      },
      sla: {
        sourceUrl: "https://getblock.io/sla/",
        checkedOn: "2026-12-03",
      },
    },
    companyId: "getblock",
  },
  {
    id: "helius",
    name: "Helius",
    url: "https://www.helius.dev/solana-rpc-nodes",
    features: {
      free: {
        sourceUrl: "https://www.helius.dev/pricing",
        checkedOn: "2026-12-03",
      },
      websocket: {
        sourceUrl: "https://www.helius.dev/blog/laserstream-websockets",
        checkedOn: "2026-12-03",
      },
      grpc: {
        sourceUrl: "https://www.helius.dev/pricing",
        checkedOn: "2026-12-03",
      },
      history: {
        sourceUrl: "https://www.helius.dev/solana-rpc-nodes",
        checkedOn: "2026-12-03",
      },
      enhanced: {
        sourceUrl: "https://www.helius.dev/solana-rpc-nodes",
        checkedOn: "2026-12-03",
      },
      regions: {
        sourceUrl:
          "https://www.helius.dev/docs/faqs/rpc#can-i-get-a-specific-region-for-my-rpc-endpoint",
        checkedOn: "2026-12-03",
      },
      sla: {
        sourceUrl: "https://www.helius.dev/pricing",
        checkedOn: "2026-12-03",
      },
    },
    companyId: "helius",
  },
  {
    id: "nownodes",
    name: "NOWNodes",
    url: "https://nownodes.io/nodes/solana-sol",
    features: {
      websocket: {
        sourceUrl: "https://nownodes.io/nodes/solana-sol",
        checkedOn: "2026-12-03",
      },
      dedicated: {
        sourceUrl: "https://nownodes.io/nodes/solana-sol",
        checkedOn: "2026-12-03",
      },
      trial: {
        sourceUrl: "https://nownodes.io/pricing",
        checkedOn: "2026-12-03",
      },
      regions: {
        sourceUrl: "https://nownodes.io/nodes/solana-sol",
        checkedOn: "2026-12-03",
      },
      sla: {
        sourceUrl: "https://nownodes.io/assets/data/service-agreement.pdf",
        checkedOn: "2026-12-03",
      },
    },
    companyId: "nownodes",
  },
  {
    id: "orbitflare",
    name: "OrbitFlare",
    url: "https://orbitflare.com/",
    features: {
      websocket: {
        sourceUrl: "https://orbitflare.com/products/rpc-nodes",
        checkedOn: "2026-12-03",
      },
      history: {
        sourceUrl: "https://orbitflare.com/products/rpc-nodes",
        checkedOn: "2026-12-03",
      },
      free: {
        sourceUrl: "https://orbitflare.com/products/rpc-nodes",
        checkedOn: "2026-12-03",
      },
      regions: {
        sourceUrl: "https://orbitflare.com/products/rpc-nodes",
        checkedOn: "2026-12-03",
      },
      sla: {
        sourceUrl: "https://orbitflare.com/sla",
        checkedOn: "2026-12-03",
      },
      grpc: {
        sourceUrl: "https://orbitflare.com/products/rpc-nodes",
        checkedOn: "2026-12-03",
      },
      dedicated: {
        sourceUrl: "https://orbitflare.com/products/dedicated-nodes",
        checkedOn: "2026-12-03",
      },
      enhanced: {
        sourceUrl: "https://orbitflare.com/products/das-api",
        checkedOn: "2026-12-03",
      },
    },
    companyId: "orbitflare",
  },
  {
    id: "quicknode",
    name: "Quicknode",
    url: "https://www.quicknode.com/chains/solana",
    features: {
      websocket: {
        sourceUrl: "https://www.quicknode.com/docs/solana/api-overview",
        checkedOn: "2026-12-03",
      },
      history: {
        sourceUrl: "https://www.quicknode.com/docs/solana/api-overview",
        checkedOn: "2026-12-03",
      },
      grpc: {
        sourceUrl: "https://www.quicknode.com/docs/solana/api-overview",
        checkedOn: "2026-12-03",
      },
      dedicated: {
        sourceUrl: "https://www.quicknode.com/chains/solana",
        checkedOn: "2026-12-03",
      },
      sla: {
        sourceUrl: "https://www.quicknode.com/chains/solana",
        checkedOn: "2026-12-03",
      },
      trial: {
        sourceUrl: "https://www.quicknode.com/chains/solana",
        checkedOn: "2026-12-03",
      },
      enhanced: {
        sourceUrl: "https://www.quicknode.com/docs/solana/add-ons",
        checkedOn: "2026-12-03",
      },
      regions: {
        sourceUrl: "https://www.quicknode.com/chains/solana",
        checkedOn: "2026-12-03",
      },
    },
    companyId: "quicknode",
  },
  {
    id: "solana-vibe-station",
    name: "Solana Vibe Station",
    url: "https://solanavibestation.com/",
    features: {
      websocket: {
        sourceUrl: "https://solanavibestation.com/services",
        checkedOn: "2026-12-03",
      },
      free: {
        sourceUrl: "https://solanavibestation.com/services",
        checkedOn: "2026-12-03",
      },
      regions: {
        sourceUrl: "https://solanavibestation.com/services",
        checkedOn: "2026-12-03",
      },
      history: {
        sourceUrl: "https://solanavibestation.com/services",
        checkedOn: "2026-12-03",
      },
      grpc: {
        sourceUrl: "https://solanavibestation.com/services",
        checkedOn: "2026-12-03",
      },
      dedicated: {
        sourceUrl: "https://solanavibestation.com/pricing",
        checkedOn: "2026-12-03",
      },
      enhanced: {
        sourceUrl: "https://solanavibestation.com/services",
        checkedOn: "2026-12-03",
      },
      sla: {
        sourceUrl: "https://solanavibestation.com/sla",
        checkedOn: "2026-12-03",
      },
    },
    companyId: "solana-vibe-station",
  },
  {
    id: "triton-rpc-pool",
    name: "Triton / RPC Pool",
    url: "https://triton.one/",
    features: {
      websocket: {
        sourceUrl: "https://www.triton.one/chains/solana",
        checkedOn: "2026-12-03",
      },
      grpc: {
        sourceUrl: "https://www.triton.one/chains/solana",
        checkedOn: "2026-12-03",
      },
      dedicated: {
        sourceUrl: "https://docs.triton.one/solana/dedicated-nodes",
        checkedOn: "2026-12-03",
      },
      regions: {
        sourceUrl:
          "https://docs.triton.one/account-and-billing/plans-and-billing",
        checkedOn: "2026-12-03",
      },
      history: {
        sourceUrl: "https://docs.triton.one/solana/historical-data",
        checkedOn: "2026-12-03",
      },
      enhanced: {
        sourceUrl: "https://www.triton.one/chains/solana",
        checkedOn: "2026-12-03",
      },
    },
    companyId: "triton",
  },
];
