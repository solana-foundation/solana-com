/** Feature claims verified against first-party Solana product/docs pages on 2026-10-27.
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
      sourceUrl: "https://www.alchemy.com/solana",
      checkedOn: "2026-10-27",
    },
    websocket: {
      sourceUrl:
        "https://www.alchemy.com/docs/reference/solana-subscription-api-endpoints",
      checkedOn: "2026-10-27",
    },
    grpc: {
      sourceUrl:
        "https://www.alchemy.com/docs/reference/yellowstone-grpc-api-overview",
      checkedOn: "2026-10-27",
    },
    history: {
      sourceUrl:
        "https://www.alchemy.com/blog/how-alchemy-built-the-fastest-archival-methods-on-solana",
      checkedOn: "2026-10-27",
    },
    enhanced: {
      sourceUrl:
        "https://www.alchemy.com/docs/reference/feature-support-by-chain",
      checkedOn: "2026-10-27",
    },
  },
  ankr: {
    free: {
      sourceUrl: "https://www.ankr.com/docs/whats-new/",
      checkedOn: "2026-10-27",
    },
    websocket: {
      sourceUrl: "https://www.ankr.com/docs/rpc-service/pricing/",
      checkedOn: "2026-10-27",
    },
  },
  blockdaemon: {
    dedicated: {
      sourceUrl: "https://www.blockdaemon.com/networks",
      checkedOn: "2026-10-27",
    },
    websocket: {
      sourceUrl: "https://docs.blockdaemon.com/reference/rpc-websocket",
      checkedOn: "2026-10-27",
    },
    history: {
      sourceUrl: "https://docs.blockdaemon.com/docs/historical-data",
      checkedOn: "2026-10-27",
    },
  },
  chainflow: {},
  carbium: {
    free: {
      sourceUrl: "https://carbium.sh/pricing.md",
      checkedOn: "2026-12-02",
    },
    websocket: {
      sourceUrl: "https://carbium.sh/docs/websocket",
      checkedOn: "2026-12-02",
    },
    grpc: {
      sourceUrl: "https://carbium.sh/docs/stream",
      checkedOn: "2026-12-02",
    },
    enhanced: {
      sourceUrl: "https://carbium.sh/docs/das",
      checkedOn: "2026-12-02",
    },
  },
  chainstack: {
    free: {
      sourceUrl: "https://chainstack.com/build-better-with-solana/",
      checkedOn: "2026-10-27",
    },
    dedicated: {
      sourceUrl: "https://chainstack.com/build-better-with-solana/",
      checkedOn: "2026-10-27",
    },
    websocket: {
      sourceUrl: "https://chainstack.com/build-better-with-solana/",
      checkedOn: "2026-10-27",
    },
    grpc: {
      sourceUrl: "https://chainstack.com/build-better-with-solana/",
      checkedOn: "2026-10-27",
    },
    history: {
      sourceUrl: "https://chainstack.com/archive-data/",
      checkedOn: "2026-10-27",
    },
  },
  "digital-energy": {
    history: {
      sourceUrl: "https://digital-energy.io/",
      checkedOn: "2026-10-27",
    },
  },
  fluxrpc: {
    free: {
      sourceUrl: "https://fluxrpc.com/",
      checkedOn: "2026-10-27",
    },
    websocket: {
      sourceUrl: "https://fluxrpc.com/docs",
      checkedOn: "2026-10-27",
    },
    grpc: {
      sourceUrl: "https://fluxrpc.com/docs",
      checkedOn: "2026-10-27",
    },
  },
  getblock: {
    free: {
      sourceUrl: "https://getblock.io/nodes/sol/",
      checkedOn: "2026-10-27",
    },
    dedicated: {
      sourceUrl: "https://getblock.io/pricing/",
      checkedOn: "2026-10-27",
    },
    websocket: {
      sourceUrl: "https://getblock.io/nodes/sol/",
      checkedOn: "2026-10-27",
    },
    grpc: {
      sourceUrl: "https://getblock.io/pricing/",
      checkedOn: "2026-10-27",
    },
    history: {
      sourceUrl: "https://getblock.io/blog/getblock-dev-update-april-2025/",
      checkedOn: "2026-10-27",
    },
  },
  helius: {
    free: {
      sourceUrl: "https://www.helius.dev/pricing",
      checkedOn: "2026-10-27",
    },
    dedicated: {
      sourceUrl: "https://www.helius.dev/pricing",
      checkedOn: "2026-10-27",
    },
    websocket: {
      sourceUrl: "https://www.helius.dev/blog/laserstream-websockets",
      checkedOn: "2026-10-27",
    },
    grpc: {
      sourceUrl: "https://www.helius.dev/pricing",
      checkedOn: "2026-10-27",
    },
    history: {
      sourceUrl: "https://www.helius.dev/solana-rpc-nodes",
      checkedOn: "2026-10-27",
    },
    enhanced: {
      sourceUrl: "https://www.helius.dev/solana-rpc-nodes",
      checkedOn: "2026-10-27",
    },
  },
  nownodes: {
    websocket: {
      sourceUrl: "https://nownodes.io/nodes/solana-sol",
      checkedOn: "2026-10-27",
    },
    dedicated: {
      sourceUrl: "https://nownodes.io/nodes/solana-sol",
      checkedOn: "2026-10-27",
    },
    trial: {
      sourceUrl: "https://nownodes.io/nodes/solana-sol",
      checkedOn: "2026-10-27",
    },
    regions: {
      sourceUrl: "https://nownodes.io/nodes/solana-sol",
      checkedOn: "2026-10-27",
    },
    sla: {
      sourceUrl: "https://nownodes.io/nodes/solana-sol",
      checkedOn: "2026-10-27",
    },
  },
  orbitflare: {
    websocket: {
      sourceUrl: "https://orbitflare.com/products/rpc-nodes",
      checkedOn: "2026-10-27",
    },
    history: {
      sourceUrl: "https://orbitflare.com/products/rpc-nodes",
      checkedOn: "2026-10-27",
    },
    free: {
      sourceUrl: "https://orbitflare.com/products/rpc-nodes",
      checkedOn: "2026-10-27",
    },
    regions: {
      sourceUrl: "https://orbitflare.com/products/rpc-nodes",
      checkedOn: "2026-10-27",
    },
    sla: {
      sourceUrl: "https://orbitflare.com/products/rpc-nodes",
      checkedOn: "2026-10-27",
    },
    grpc: {
      sourceUrl: "https://orbitflare.com/products/rpc-nodes",
      checkedOn: "2026-10-27",
    },
    dedicated: {
      sourceUrl: "https://orbitflare.com/products/dedicated-nodes",
      checkedOn: "2026-10-27",
    },
    enhanced: {
      sourceUrl: "https://orbitflare.com/",
      checkedOn: "2026-10-27",
    },
  },
  quicknode: {
    websocket: {
      sourceUrl: "https://www.quicknode.com/docs/solana/api-overview",
      checkedOn: "2026-10-27",
    },
    history: {
      sourceUrl: "https://www.quicknode.com/docs/solana/api-overview",
      checkedOn: "2026-10-27",
    },
    grpc: {
      sourceUrl: "https://www.quicknode.com/docs/solana/api-overview",
      checkedOn: "2026-10-27",
    },
    dedicated: {
      sourceUrl: "https://www.quicknode.com/chains/solana",
      checkedOn: "2026-10-27",
    },
    sla: {
      sourceUrl: "https://www.quicknode.com/chains/solana",
      checkedOn: "2026-10-27",
    },
    trial: {
      sourceUrl: "https://www.quicknode.com/chains/solana",
      checkedOn: "2026-10-27",
    },
    enhanced: {
      sourceUrl: "https://www.quicknode.com/docs/solana/add-ons",
      checkedOn: "2026-10-27",
    },
    regions: {
      sourceUrl: "https://www.quicknode.com/chains/solana",
      checkedOn: "2026-10-27",
    },
  },
  "solana-vibe-station": {
    websocket: {
      sourceUrl: "https://solanavibestation.com/services",
      checkedOn: "2026-10-27",
    },
    free: {
      sourceUrl: "https://solanavibestation.com/services",
      checkedOn: "2026-10-27",
    },
    regions: {
      sourceUrl: "https://solanavibestation.com/services",
      checkedOn: "2026-10-27",
    },
    history: {
      sourceUrl: "https://solanavibestation.com/services",
      checkedOn: "2026-10-27",
    },
    grpc: {
      sourceUrl: "https://solanavibestation.com/services",
      checkedOn: "2026-10-27",
    },
    dedicated: {
      sourceUrl: "https://solanavibestation.com/pricing",
      checkedOn: "2026-10-27",
    },
    enhanced: {
      sourceUrl: "https://solanavibestation.com/services",
      checkedOn: "2026-10-27",
    },
    sla: {
      sourceUrl: "https://solanavibestation.com/sla",
      checkedOn: "2026-10-27",
    },
  },
  "triton-rpc-pool": {
    websocket: {
      sourceUrl: "https://www.triton.one/chains/solana",
      checkedOn: "2026-10-27",
    },
    grpc: {
      sourceUrl: "https://www.triton.one/chains/solana",
      checkedOn: "2026-10-27",
    },
    dedicated: {
      sourceUrl: "https://www.triton.one/chains/solana",
      checkedOn: "2026-10-27",
    },
    regions: {
      sourceUrl: "https://www.triton.one/chains/solana",
      checkedOn: "2026-10-27",
    },
    history: {
      sourceUrl: "https://triton.one/",
      checkedOn: "2026-10-27",
    },
    enhanced: {
      sourceUrl: "https://www.triton.one/chains/solana",
      checkedOn: "2026-10-27",
    },
  },
};
