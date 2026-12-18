import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/grpc/snapshot/route";

vi.mock("next/cache", () => ({
  unstable_cache: (load: () => Promise<string>) => load,
}));

function request(token?: string) {
  return new Request("https://solana.com/api/grpc/snapshot", {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("gRPC benchmark snapshot", () => {
  it("requires the server key before querying ClickHouse", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("GRPC_BENCHMARK_SNAPSHOT_API_KEY", "");
    expect((await GET(request())).status).toBe(503);

    vi.stubEnv("GRPC_BENCHMARK_SNAPSHOT_API_KEY", "test-key");
    for (const input of [
      request(),
      request("incorrect"),
      request("bad--key"),
    ]) {
      const response = await GET(input);
      expect(response.status).toBe(401);
      expect(response.headers.get("WWW-Authenticate")).toBe("Bearer");
      expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shares an in-flight refresh and exports a bounded window with distinct slices", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-11T14:05:27Z"));
    for (const [name, value] of Object.entries({
      SNAPSHOT_API_KEY: "test-key",
      CLICKHOUSE_URL: "https://clickhouse.example.test",
      CLICKHOUSE_DATABASE: "benchmark",
      CLICKHOUSE_USER: "reader",
      CLICKHOUSE_PASSWORD: "password",
    })) {
      vi.stubEnv(`GRPC_BENCHMARK_${name}`, value);
    }
    const row = {
      region: "fra2",
      cloud_provider: "tsw",
      data_type: "slot",
      commitment: "processed",
      provider: "triton",
      latest_bucket: Date.parse("2026-12-11T14:04:00Z") / 1000,
      delivered_count: 9,
      missed_count: 1,
      miss_rate: 10,
      avg_ms: 5,
      p50_ms: 3,
      p95_ms: 7,
      p99_ms: 8,
      p999_ms: 9,
    };
    const fetchMock = vi.fn(async (_url: URL, _init: RequestInit) =>
      Response.json({
        data: [row, { ...row, commitment: "finalized", p50_ms: null }],
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const [first, second] = await Promise.all([
      GET(request("test-key")),
      GET(request("test-key")),
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [[url, init]] = fetchMock.mock.calls;
    expect(url.searchParams.get("param_start")).toBe(
      String(Date.parse("2026-12-11T14:00:00Z") / 1000),
    );
    expect(url.searchParams.get("param_end")).toBe(
      String(Date.parse("2026-12-11T14:05:00Z") / 1000),
    );
    expect(init.body).toContain(
      "GROUP BY region, cloud_provider, data_type, commitment, provider",
    );
    expect(init.body).toContain("benchmark_rollup_commits");
    expect(init.body).toContain("benchmark_dirty_minutes");

    expect(first.headers.get("Cache-Control")).toBe("private, no-store");
    const snapshot = await first.json();
    expect(await second.json()).toEqual(snapshot);
    expect(snapshot).toEqual({
      schemaVersion: 1,
      generatedAt: "2026-12-11T14:05:27.000Z",
      window: {
        start: "2026-12-11T14:00:00.000Z",
        end: "2026-12-11T14:05:00.000Z",
      },
      rows: [
        {
          region: "fra",
          sourceRegion: "fra2",
          cloudProvider: "tsw",
          stream: "slot",
          commitment: "processed",
          provider: "Triton",
          latestBucketAt: "2026-12-11T14:04:00.000Z",
          delivered: 9,
          missed: 1,
          missRatePercent: 10,
          lagMs: { mean: 5, p50: 3, p95: 7, p99: 8, p999: 9 },
        },
        expect.objectContaining({
          commitment: "finalized",
          lagMs: expect.objectContaining({ p50: null }),
        }),
      ],
    });
  });
});
