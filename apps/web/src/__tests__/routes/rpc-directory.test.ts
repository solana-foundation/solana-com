import { describe, expect, it } from "vitest";
import {
  filterRpcProviders,
  localizeRpcHref,
  parseRpcFeatures,
  parseRpcPath,
  parseRpcPins,
  parseRpcQuery,
  parseRpcView,
  rpcFeatureDiffers,
  rpcProviderHost,
  searchRpcProviders,
} from "@/app/[locale]/rpc/directory-state";
import {
  defaultRpcInfra,
  defaultRpcRegion,
  normalizeProviderName,
  parseRpcRegion,
  rpcRegionOptions,
} from "@/app/[locale]/data/data-config";
import {
  latestRpcLatency,
  RPC_LATENCY_DEFAULT_REGION,
  RPC_LATENCY_REGIONS,
  RPC_PROVIDERS,
  rpcDataHref,
  rpcLatencyUrl,
  rpcProviderLatency,
  rpcRegionBadge,
  rpcRegionLabel,
} from "@/app/[locale]/rpc/providers";
import {
  parseRpcLatencyQueryOptions,
  rpcLatencyProviders,
} from "@/lib/rpc/server";

describe("RPC directory", () => {
  it("accepts only known connection paths from the URL", () => {
    expect(parseRpcPath(new URLSearchParams("path=local"))).toBe("local");
    expect(parseRpcPath(new URLSearchParams("path=public"))).toBe("public");
    expect(parseRpcPath(new URLSearchParams("path=unexpected"))).toBe(
      "production",
    );
  });
  it("keeps the locale on cross-app documentation links", () => {
    expect(localizeRpcHref("/docs/rpc/providers", "es")).toBe(
      "/es/docs/rpc/providers",
    );
    expect(localizeRpcHref("/docs/rpc/providers", "en")).toBe(
      "/docs/rpc/providers",
    );
    expect(localizeRpcHref("#providers", "es")).toBe("#providers");
  });
  it("keeps one safe, sourced link per provider in neutral alphabetical order", () => {
    expect(new Set(RPC_PROVIDERS.map((provider) => provider.id)).size).toBe(
      RPC_PROVIDERS.length,
    );
    expect(new Set(RPC_PROVIDERS.map((provider) => provider.name)).size).toBe(
      RPC_PROVIDERS.length,
    );
    expect(RPC_PROVIDERS.map((provider) => provider.name)).toEqual(
      [...RPC_PROVIDERS.map((provider) => provider.name)].sort((a, b) =>
        a.localeCompare(b),
      ),
    );
    for (const provider of RPC_PROVIDERS) {
      expect(new URL(provider.url).protocol).toBe("https:");
      for (const evidence of Object.values(provider.features)) {
        expect(new URL(evidence.sourceUrl).protocol).toBe("https:");
      }
      expect(provider.url).not.toMatch(
        /rpc\.digital-energy\.io|rpc\.ankr\.com|instantnodes\.io/,
      );
    }
  });

  it("searches names without changing the source list", () => {
    expect(
      searchRpcProviders(RPC_PROVIDERS, " hElIuS ").map((item) => item.id),
    ).toEqual(["helius"]);
    expect(searchRpcProviders(RPC_PROVIDERS, "no such provider")).toEqual([]);
    expect(searchRpcProviders(RPC_PROVIDERS, "")).toHaveLength(
      RPC_PROVIDERS.length,
    );
  });

  it("accepts bounded search state from a shared URL", () => {
    expect(parseRpcQuery(new URLSearchParams("q=%20Helius%20&other=1"))).toBe(
      "Helius",
    );
    expect(
      parseRpcQuery(new URLSearchParams(`q=${"x".repeat(150)}`)),
    ).toHaveLength(100);
  });

  it("uses allowlisted feature and provider ids from shareable state", () => {
    expect(
      parseRpcFeatures(new URLSearchParams("f=grpc,unknown,grpc,free")),
    ).toEqual(["grpc", "free"]);
    expect(
      parseRpcPins(
        new URLSearchParams("pin=helius,unknown,alchemy,getblock,ankr"),
        RPC_PROVIDERS,
      ),
    ).toEqual(["alchemy", "ankr", "getblock"]);
  });

  it("matches only sourced affirmative features and intersects with search", () => {
    expect(
      filterRpcProviders(RPC_PROVIDERS, "helius", ["grpc", "history"]).map(
        (provider) => provider.id,
      ),
    ).toEqual(["helius"]);
    expect(filterRpcProviders(RPC_PROVIDERS, "chainflow", ["grpc"])).toEqual(
      [],
    );
    expect(filterRpcProviders(RPC_PROVIDERS, "helius", ["trial"])).toEqual([]);
  });

  it("accepts only known directory views from the URL", () => {
    expect(parseRpcView(new URLSearchParams("view=table"))).toBe("table");
    expect(parseRpcView(new URLSearchParams("view=grid"))).toBe("cards");
    expect(parseRpcView(new URLSearchParams(""))).toBe("cards");
  });

  it("flags comparison rows only where evidence differs", () => {
    const evidence = {
      sourceUrl: "https://example.com/solana",
      checkedOn: "2026-12-03",
    };
    const providers = [
      {
        id: "streaming",
        name: "Streaming provider",
        url: "https://example.com/streaming",
        features: { websocket: evidence, grpc: evidence },
      },
      {
        id: "pubsub",
        name: "PubSub provider",
        url: "https://example.com/pubsub",
        features: { websocket: evidence },
      },
    ];
    expect(rpcFeatureDiffers(providers, "grpc")).toBe(true);
    expect(rpcFeatureDiffers(providers, "websocket")).toBe(false);
    expect(rpcFeatureDiffers(providers, "sla")).toBe(false);
  });

  it("shows a bare host for each provider destination", () => {
    expect(rpcProviderHost("https://www.helius.dev/solana-rpc-nodes")).toBe(
      "helius.dev",
    );
  });

  it("links every benchmarked provider to its /data RPC view", () => {
    const linked = RPC_PROVIDERS.flatMap((provider) =>
      provider.dataProvider ? [provider.dataProvider] : [],
    );
    const keys = linked.map((name) => name.toLowerCase().replace(/\s+/g, ""));

    expect([...keys].sort()).toEqual([...rpcLatencyProviders].sort());
    // The /data tab labels rows with normalizeProviderName, and ?providers=
    // must match that label to select the provider.
    for (const [index, key] of keys.entries()) {
      expect(normalizeProviderName(key)).toBe(linked[index]);
    }
    expect(rpcDataHref("Helius")).toBe("/data?tab=rpc&providers=Helius");
  });
});

describe("latestRpcLatency", () => {
  const row = (providerName: string, date: string, value: number) => ({
    date,
    metricName: "RPC P50 Latency",
    providerName,
    value,
  });

  it("returns each provider's most recent p50 value", () => {
    const latencyFor = latestRpcLatency([
      row("Helius", "2026-12-02T10:00:00Z", 80),
      row("Helius", "2026-12-02T10:01:00Z", 72),
      row("Solana Vibe Station", "2026-12-02T10:01:00Z", 64),
      {
        ...row("Helius", "2026-12-02T10:02:00Z", 300),
        metricName: "RPC P99 Latency",
      },
      row("Triton", "2026-12-02T10:02:00Z", Number.NaN),
    ]);
    expect(latencyFor("Helius")).toBe(72);
    expect(latencyFor("solanavibestation")).toBe(64);
    expect(latencyFor("Triton")).toBeUndefined();
    expect(latencyFor(undefined)).toBeUndefined();
  });
});

describe("RPC latency regions", () => {
  const benchmarked = RPC_PROVIDERS.filter((provider) => provider.dataProvider);
  const byId = (id: string) =>
    RPC_PROVIDERS.find((provider) => provider.id === id)!;

  it("defaults to the /data default region and labels regions like its filter", () => {
    expect(RPC_LATENCY_DEFAULT_REGION).toBe(defaultRpcRegion);
    for (const { label, value } of rpcRegionOptions) {
      expect(rpcRegionLabel(value)).toBe(label);
    }
  });

  it("names a region beside a value only when it is not the default", () => {
    expect(rpcRegionBadge("fra")).toBeUndefined();
    expect(rpcRegionBadge("ams")).toBe("AMS");
  });

  it("gives a region to exactly the benchmarked providers", () => {
    for (const provider of RPC_PROVIDERS) {
      expect(Boolean(provider.dataRegion)).toBe(Boolean(provider.dataProvider));
    }
    expect(byId("fluxrpc").dataRegion).toBe("ams");
    for (const provider of benchmarked.filter(({ id }) => id !== "fluxrpc")) {
      expect(provider.dataRegion).toBe(RPC_LATENCY_DEFAULT_REGION);
    }
  });

  it("only uses regions the API accepts as given, never its silent fallback", () => {
    for (const { dataRegion } of benchmarked) {
      expect(parseRpcRegion(dataRegion, defaultRpcInfra)).toBe(dataRegion);
    }
  });

  it("fetches each region once, keeping the default request unchanged", () => {
    expect(RPC_LATENCY_REGIONS).toEqual(["ams", "fra"]);
    expect(rpcLatencyUrl("fra")).toBe("/api/rpc/data?timeframe=30m");
    expect(rpcLatencyUrl("ams")).toBe("/api/rpc/data?timeframe=30m&region=ams");
    const parsed = parseRpcLatencyQueryOptions(
      new URL(rpcLatencyUrl("ams"), "https://solana.com").searchParams,
    );
    expect(parsed).toMatchObject({
      region: "ams",
      timeframe: "30m",
      infra: defaultRpcInfra,
    });
  });

  it("links to /data in the provider's own region", () => {
    expect(rpcDataHref("Helius", "fra")).toBe("/data?tab=rpc&providers=Helius");
    const href = rpcDataHref("FluxRPC", "ams");
    expect(href).toBe("/data?tab=rpc&providers=FluxRPC&region=ams");
    const params = new URL(href, "https://solana.com").searchParams;
    expect(parseRpcRegion(params.get("region"), defaultRpcInfra)).toBe("ams");
  });

  it("reads latency from the provider's region only", () => {
    const row = (providerName: string, value: number) => ({
      date: "2026-12-15T07:44:00Z",
      metricName: "RPC P50 Latency",
      providerName,
      value,
    });
    const byRegion = new Map([
      ["fra", latestRpcLatency([row("FluxRPC", 6.58), row("Helius", 0.52)])],
      ["ams", latestRpcLatency([row("Helius", 0.5)])],
    ] as const);
    expect(rpcProviderLatency(byRegion, byId("helius"))).toBe(0.52);
    // FluxRPC has no AMS row: its FRA value must not stand in.
    expect(rpcProviderLatency(byRegion, byId("fluxrpc"))).toBeUndefined();
    expect(rpcProviderLatency(undefined, byId("helius"))).toBeUndefined();
    expect(rpcProviderLatency(byRegion, byId("ankr"))).toBeUndefined();
  });
});
