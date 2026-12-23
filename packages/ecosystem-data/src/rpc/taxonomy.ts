/** Stable RPC filter IDs and groups. Localized labels and explanations live in i18n. */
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
