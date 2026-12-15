import type { CompanyRecord } from "../../types";
import fluxrpcMarkPng from "../../../assets/companies/fluxrpc/mark.png";

export const fluxrpc = {
  id: "fluxrpc",
  slug: "fluxrpc",
  name: "FluxRPC",
  profile: {
    tagline: "The highly scalable Solana RPC service",
    summary:
      "FluxRPC is a Solana RPC provider that bills by bandwidth instead of request credits, with WebSocket and Yellowstone gRPC streaming.",
    description:
      "FluxRPC is built by Alphabatem Labs, the team behind FluxBeam. It provides Solana RPC over HTTPS and WebSocket, with Yellowstone gRPC streaming and webhooks on paid plans. Plans are priced by bandwidth and requests per second, from a free tier to dedicated enterprise capacity. Related products include Lantern for self-hosted RPC caching.",
    sector: "Infrastructure",
    type: "Company",
    links: {
      website: "https://fluxrpc.com",
    },
    socials: {
      x: "https://x.com/FluxRPC",
      github: "https://github.com/fluxrpc",
      discord: "https://discord.com/invite/DtyqTx97kz",
    },
  },
  defaultLogoId: "mark-png",
  logos: [
    {
      id: "mark-png",
      fileName: "mark.png",
      format: "png",
      source: fluxrpcMarkPng,
      theme: "dark",
      kind: "mark",
      background: "dark",
    },
  ],
} satisfies CompanyRecord;
