/** Feature claims link to first-party Solana product/docs pages; checkedOn dates each review.
 * A missing feature is unknown, not an assertion that the provider lacks it.
 * Availability can vary by plan; see each linked source before selecting a service.
 */
export const RPC_FEATURES = [
  { id: "websocket", group: "streaming" },
  { id: "grpc", group: "streaming" },
  { id: "history", group: "data" },
  { id: "enhanced", group: "data" },
  { id: "free", group: "access" },
  { id: "trial", group: "access" },
  { id: "dedicated", group: "access" },
  { id: "regions", group: "reliability" },
  { id: "sla", group: "reliability" },
] as const;

export type RpcFeatureId = (typeof RPC_FEATURES)[number]["id"];
export type RpcFeatureGroup = (typeof RPC_FEATURES)[number]["group"];
export type RpcFeatureEvidence = {
  sourceUrl: string;
  checkedOn: string;
};

export const RPC_PROVIDER_FEATURES: Record<
  string,
  Partial<Record<RpcFeatureId, RpcFeatureEvidence>>
> = {
  alchemy: {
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
  ankr: {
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
  blockdaemon: {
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
  chainflow: {},
  chainstack: {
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
  "digital-energy": {
    free: {
      sourceUrl: "https://rpc-landing.digital-energy.io/",
      checkedOn: "2026-12-03",
    },
    websocket: {
      sourceUrl: "https://rpc-landing.digital-energy.io/",
      checkedOn: "2026-12-03",
    },
  },
  fluxrpc: {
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
      sourceUrl: "https://fluxrpc.com/docs/webhooks",
      checkedOn: "2026-12-03",
    },
  },
  getblock: {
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
  helius: {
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
      sourceUrl: "https://www.helius.dev/docs/dedicated-nodes",
      checkedOn: "2026-12-03",
    },
  },
  nownodes: {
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
  orbitflare: {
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
  quicknode: {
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
  "solana-vibe-station": {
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
  "triton-rpc-pool": {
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
};
