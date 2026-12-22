import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildGrpcConnectionQuery,
  buildGrpcDataQuery,
  buildGrpcWinQuery,
  getGrpcConfig,
  getGrpcFilters,
  getGrpcMetricRows,
  getGrpcWinRows,
  parseGrpcQueryOptions,
} from "@/lib/grpc/server";
import {
  grpcTimeframeOptions,
  isGrpcFiltersResponse,
  getGrpcRegionLabel,
  getGrpcRegions,
  parseGrpcRegion,
} from "@/app/[locale]/data/grpc-config";
import {
  applyQueryUpdates,
  getDashboardDataUrl,
  parseTab,
} from "@/app/[locale]/data/dashboard-query";

const config = {
  url: "https://clickhouse.example.test:8443",
  database: "benchmark",
  user: "reader",
  password: "test-secret",
};
const now = Date.parse("2026-10-26T17:30:42Z");

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("gRPC benchmark", () => {
  it("bounds supported timeframes to retained summaries and defaults invalid filters", () => {
    expect(grpcTimeframeOptions.map((option) => option.value)).toEqual([
      "30m",
      "1h",
      "6h",
      "24h",
      "7d",
      "30d",
    ]);
    expect(
      parseGrpcQueryOptions(
        new URLSearchParams("timeframe=1y&stream=invalid&commitment=invalid"),
      ),
    ).toEqual({
      region: "all",
      cloudProvider: "all",
      stream: "all",
      commitment: "processed",
      timeframe: "6h",
    });
  });

  it("uses server-only credentials and only allows HTTP for local development", () => {
    for (const [key, value] of Object.entries({
      URL: config.url,
      DATABASE: config.database,
      USER: config.user,
      PASSWORD: config.password,
    })) {
      vi.stubEnv(`GRPC_BENCHMARK_CLICKHOUSE_${key}`, value);
    }
    expect(getGrpcConfig()).toEqual(config);
    vi.stubEnv(
      "GRPC_BENCHMARK_CLICKHOUSE_URL",
      "http://external.example.test:8123",
    );
    expect(getGrpcConfig()).toBeUndefined();
    vi.stubEnv("GRPC_BENCHMARK_CLICKHOUSE_URL", "http://localhost:8123");
    vi.stubEnv("NODE_ENV", "development");
    expect(getGrpcConfig()?.url).toBe("http://localhost:8123");
    vi.stubEnv("NODE_ENV", "production");
    expect(getGrpcConfig()).toBeUndefined();
  });

  it("merges event percentile states separately for buckets and the entire period", async () => {
    const fetchMock = vi.fn().mockImplementation(
      async () =>
        new Response(
          JSON.stringify({
            data: [
              {
                provider: "alchemy",
                timestamp: now / 1000 - 120,
                entire_period: 0,
                p50_ms: 1,
              },
              {
                provider: "alchemy",
                timestamp: now / 1000 - 60,
                entire_period: 0,
                p50_ms: 99,
              },
              {
                provider: "alchemy",
                timestamp: 0,
                entire_period: 1,
                p50_ms: 2,
              },
              { provider: "helius", timestamp: 0, entire_period: 1, p50_ms: 0 },
              {
                provider: "missed",
                timestamp: 0,
                entire_period: 1,
                p50_ms: null,
              },
            ],
          }),
        ),
    );
    vi.stubGlobal("fetch", fetchMock);
    const options = parseGrpcQueryOptions(
      new URLSearchParams("region=FRA&timeframe=1h"),
    );
    const result = await getGrpcMetricRows(config, options, now);
    expect(
      result.rows
        .filter((row) => row.metricName === "gRPC P50 Lag Entire Period")
        .map((row) => [row.providerName, row.value]),
    ).toEqual([
      ["Alchemy", 2],
      ["Helius", 0],
    ]);
    expect(result.rows).toHaveLength(4);
    expect(result.rows[2].date).toBe("2026-10-26T17:30:00.000Z");

    const [url, init] = fetchMock.mock.calls[0];
    expect(url.searchParams.get("readonly")).toBe("2");
    expect(
      url.searchParams.get("output_format_json_quote_64bit_integers"),
    ).toBe("0");
    expect(url.searchParams.get("param_start")).toBe(
      String(Date.parse("2026-10-26T16:30:00Z") / 1000),
    );
    expect(url.searchParams.get("param_end")).toBe(
      String(Date.parse("2026-10-26T17:30:00Z") / 1000),
    );
    expect(url.searchParams.get("param_regions")).toBe(
      "['eu-central-1','europe-west3','fra','fra2']",
    );
    expect(url.toString()).not.toContain(config.password);
    expect(init.body).toContain("GROUP BY GROUPING SETS");
    expect(init.body).toContain("quantilesTDigestIfMerge");
    expect(init.body).not.toContain("benchmark_event_lags");
  });

  it("keeps each percentile and average in its own trend and whole-period metric", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(
        async () =>
          new Response(
            JSON.stringify({
              data: [
                {
                  provider: "helius",
                  timestamp: now / 1000 - 120,
                  entire_period: 0,
                  p50_ms: 0,
                  p95_ms: 4,
                  p99_ms: 12,
                  p999_ms: 13,
                  avg_ms: 2,
                },
                {
                  provider: "helius",
                  timestamp: 0,
                  entire_period: 1,
                  p50_ms: 0,
                  p95_ms: 5,
                  p99_ms: 15,
                  p999_ms: 18,
                  avg_ms: 3,
                },
              ],
            }),
          ),
      ),
    );

    const result = await getGrpcMetricRows(
      config,
      parseGrpcQueryOptions(new URLSearchParams()),
      now,
    );
    const metricValue = (metricName: string) =>
      result.rows.find((row) => row.metricName === metricName)?.value;
    expect(
      ["P50", "P95", "P99", "Avg"].flatMap((label) => [
        metricValue(`gRPC ${label} Lag`),
        metricValue(`gRPC ${label} Lag Entire Period`),
      ]),
    ).toEqual([0, 0, 4, 5, 12, 15, 2, 3]);
    expect(result.rows).toHaveLength(10);
    expect(
      result.rows
        .filter((row) => row.metricName.includes("P99.9"))
        .map((row) => row.value),
    ).toEqual([13, 18]);
  });

  it("returns miss rates for each bucket and the whole period, including providers with no deliveries", async () => {
    const fetchMock = vi.fn().mockImplementation(
      async () =>
        new Response(
          JSON.stringify({
            data: [
              {
                provider: "alchemy",
                timestamp: now / 1000 - 120,
                entire_period: 0,
                p50_ms: 1,
                miss_rate: 0.3,
              },
              {
                provider: "alchemy",
                timestamp: now / 1000 - 60,
                entire_period: 0,
                p50_ms: 2,
                miss_rate: 0.7,
              },
              {
                provider: "alchemy",
                timestamp: 0,
                entire_period: 1,
                p50_ms: 1.5,
                miss_rate: 0.5,
              },
              {
                provider: "helius",
                timestamp: 0,
                entire_period: 1,
                p50_ms: 0,
                miss_rate: 0,
              },
              {
                provider: "missed-only",
                timestamp: 0,
                entire_period: 1,
                p50_ms: null,
                miss_rate: 100,
              },
            ],
          }),
        ),
    );
    vi.stubGlobal("fetch", fetchMock);
    const result = await getGrpcMetricRows(
      config,
      parseGrpcQueryOptions(new URLSearchParams("region=all&cloud=Teraswitch")),
      now,
    );
    expect(
      result.rows
        .filter((row) => row.metricName === "gRPC Miss Rate")
        .map((row) => [row.providerName, row.value, row.unit]),
    ).toEqual([
      ["Alchemy", 0.5, "Percent"],
      ["Helius", 0, "Percent"],
      ["missed-only", 100, "Percent"],
    ]);
    expect(
      result.rows
        .filter((row) => row.metricName === "gRPC Miss Rate Trend")
        .map((row) => row.value),
    ).toEqual([0.3, 0.7]);
    expect(
      result.rows.filter((row) => row.providerName === "missed-only"),
    ).toHaveLength(1);
    expect(
      result.rows.find((row) => row.metricName === "gRPC Miss Rate")?.date,
    ).toBe("2026-10-26T17:30:00.000Z");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url.searchParams.get("param_cloudProvider")).toBe("Teraswitch");
    expect(init.body).toContain(
      "toFloat64(sum(missed)) / (sum(delivered) + sum(missed)) * 100 AS miss_rate",
    );
    expect(init.body).toContain("HAVING sum(delivered) + sum(missed) > 0");
    expect(init.body).toContain(
      "if(sum(delivered) > 0, quantiles[4] / 1e6, NULL)",
    );
  });

  it("computes win rates per location and configuration, merging provider aliases", async () => {
    const t1 = now / 1000 - 120;
    const t2 = now / 1000 - 60;
    const fra = {
      region: "fra",
      cloud_provider: "AWS",
      subscription_id: "s1",
      data_type: "account",
      commitment: "processed",
    };
    const ewr = {
      ...fra,
      region: "ewr",
      cloud_provider: "Teraswitch",
      subscription_id: "s2",
    };
    const winRows = [
      { ...fra, provider: "helius", timestamp: t1, wins: 3 },
      { ...fra, provider: "quicknode", timestamp: t1, wins: 1 },
      { ...fra, provider: "QuickNode", timestamp: t1, wins: 1 },
      { ...fra, provider: "alchemy", timestamp: t1, wins: 0 },
      // Helius does not run in this location: its absence must not lower its rate.
      { ...ewr, provider: "quicknode", timestamp: t1, wins: 5 },
      { ...ewr, provider: "alchemy", timestamp: t1, wins: 5 },
      // Only ties or uncontested updates in this bucket: no winner, no rate.
      { ...fra, provider: "helius", timestamp: t2, wins: 0 },
      { ...fra, provider: "alchemy", timestamp: t2, wins: 0 },
    ];
    const fetchMock = vi.fn().mockImplementation((_url, init) =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            data: init.body.includes("sum(wins) AS wins") ? winRows : [],
          }),
        ),
      ),
    );
    vi.stubGlobal("fetch", fetchMock);
    const result = await getGrpcMetricRows(
      config,
      parseGrpcQueryOptions(new URLSearchParams()),
      now,
    );
    const values = (metricName: string) =>
      Object.fromEntries(
        result.rows
          .filter((row) => row.metricName === metricName)
          .map((row) => [row.providerName, row.value]),
      );
    const whole = values("gRPC Win Rate");
    expect(Object.keys(whole)).toEqual(["Helius", "Quicknode", "Alchemy"]);
    expect(whole.Helius).toBeCloseTo(60);
    expect(whole.Quicknode).toBeCloseTo((7 / 15) * 100);
    expect(whole.Alchemy).toBeCloseTo((5 / 15) * 100);
    expect(values("gRPC Decided Comparisons")).toEqual({
      Helius: 5,
      Quicknode: 15,
      Alchemy: 15,
    });
    const trend = result.rows.filter(
      (row) => row.metricName === "gRPC Win Rate Trend",
    );
    expect(new Set(trend.map((row) => row.date))).toEqual(
      new Set([new Date(t1 * 1000).toISOString()]),
    );
    expect(trend.map((row) => row.unit)).toEqual([
      "Percent",
      "Percent",
      "Percent",
    ]);
    expect(
      result.rows.find((row) => row.metricName === "gRPC Win Rate")?.date,
    ).toBe("2026-10-26T17:30:00.000Z");

    const bodies = fetchMock.mock.calls.map(([, init]) => init.body as string);
    expect(bodies[0]).not.toContain("wins");
    const winQuery = bodies.find((body) => body.includes("sum(wins) AS wins"))!;
    expect(winQuery).toContain(
      "GROUP BY bucket, region, cloud_provider, subscription_id, data_type, commitment, provider",
    );
    expect(winQuery).toContain("AND kind = 'provider'");
    expect(winQuery).toContain("HAVING sum(delivered) + sum(missed) > 0");
    expect(winQuery).toContain("(SELECT arrayJoin(committed))");
    expect(winQuery).not.toContain("benchmark_event_lags");
  });

  it("matches the benchmark's win share in a single location, where rates sum to 100%", async () => {
    const location = {
      region: "fra",
      cloud_provider: "AWS",
      subscription_id: "s1",
      data_type: "transaction",
      commitment: "processed",
      timestamp: now / 1000 - 60,
    };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((_url, init) =>
        Promise.resolve(
          new Response(
            JSON.stringify({
              data: init.body.includes("sum(wins) AS wins")
                ? [
                    { ...location, provider: "helius", wins: 6 },
                    { ...location, provider: "alchemy", wins: 3 },
                    { ...location, provider: "quicknode", wins: 1 },
                  ]
                : [],
            }),
          ),
        ),
      ),
    );
    const result = await getGrpcMetricRows(
      config,
      parseGrpcQueryOptions(new URLSearchParams("region=FRA")),
      now,
    );
    const rates = result.rows
      .filter((row) => row.metricName === "gRPC Win Rate")
      .map((row) => row.value);
    expect(rates).toEqual([60, 30, 10]);
    expect(rates.reduce((total, rate) => total + rate, 0)).toBeCloseTo(100);
  });

  it("shows no win rate at all when any win row is malformed", () => {
    const row = {
      provider: "helius",
      timestamp: now / 1000,
      region: "fra",
      cloud_provider: "AWS",
      subscription_id: "s1",
      data_type: "slot",
      commitment: "processed",
      wins: 2,
    };
    expect(getGrpcWinRows([row], now / 1000)).toHaveLength(3);
    for (const bad of [
      { wins: -1 },
      { wins: 1.5 },
      { wins: "2" },
      { region: null },
      { provider: 7 },
    ])
      expect(
        getGrpcWinRows(
          [row, { ...row, provider: "alchemy", ...bad } as typeof row],
          now / 1000,
        ),
      ).toEqual([]);
    expect(getGrpcWinRows([], now / 1000)).toEqual([]);
  });

  it("adds outage values and connection-only providers to gRPC data", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((_url, init) =>
        Promise.resolve(
          new Response(
            JSON.stringify({
              data: init.body.includes("benchmark_connection_events")
                ? [
                    {
                      provider: "alchemy",
                      downtime: 0,
                      reconnects: 2,
                      timestamp: now / 1000 - 100.25,
                      entire_period: 2,
                    },
                    {
                      provider: "alchemy",
                      downtime: 90,
                      reconnects: 2,
                      timestamp: 0,
                      entire_period: 1,
                    },
                    {
                      provider: "offline",
                      downtime: 3600,
                      reconnects: 0,
                      timestamp: 0,
                      entire_period: 1,
                    },
                    {
                      provider: "alchemy",
                      downtime: 30,
                      reconnects: 1,
                      timestamp: now / 1000 - 120,
                      entire_period: 0,
                    },
                    {
                      provider: "alchemy",
                      downtime: 60,
                      reconnects: 1,
                      timestamp: now / 1000 - 60,
                      entire_period: 0,
                    },
                  ]
                : [
                    {
                      provider: "helius",
                      timestamp: 0,
                      entire_period: 1,
                      p50_ms: 0,
                    },
                  ],
            }),
          ),
        ),
      ),
    );
    const result = await getGrpcMetricRows(
      config,
      parseGrpcQueryOptions(new URLSearchParams()),
      now,
      true,
    );
    const connectionRows = result.rows.filter(
      (row) =>
        row.metricName === "gRPC Downtime" ||
        row.metricName === "gRPC Reconnects",
    );
    expect(
      connectionRows.map((row) => [row.providerName, row.unit, row.value]),
    ).toEqual([
      ["Helius", "Seconds", 0],
      ["Helius", "Count", 0],
      ["Alchemy", "Seconds", 90],
      ["Alchemy", "Count", 2],
      ["offline", "Seconds", 3600],
      ["offline", "Count", 0],
    ]);
    expect(
      result.rows
        .filter((row) => row.metricName === "gRPC Downtime Trend")
        .map((row) => row.value),
    ).toEqual([30, 60]);
    expect(
      result.rows
        .filter((row) => row.metricName === "gRPC Reconnects Trend")
        .map((row) => row.value),
    ).toEqual([1, 1]);
    const event = result.rows.find(
      (row) => row.metricName === "gRPC Reconnect Event",
    )!;
    expect(event.value).toBe(2);
    expect(event.date).toBe(new Date(now - 100_250).toISOString());
  });

  it("counts outages with a refused reconnect or lasting 10 seconds as downtime", () => {
    const query = buildGrpcConnectionQuery();

    expect(query).toContain(
      "NOT lagInFrame(connected, 1, true) OVER stream AS after_disconnect",
    );
    expect(query).toContain("max(after_disconnect) AS refused");
    expect(query).toContain(
      "WHERE (refused OR dateDiff('millisecond', start_utc, end_utc) >= 10000)",
    );
  });

  it("counts reconnects on streams connected before the lookback", () => {
    const query = buildGrpcConnectionQuery();

    expect(query).toContain("countIf(connected) OVER before > 0 OR (");
    expect(query).toContain(
      "AND connected AND event_utc < range_start - INTERVAL 1 DAY",
    );
    expect(query).not.toContain("prior_connections");
    expect(query.match(/AND connected_before/g)).toHaveLength(2);
  });

  it("keeps region input parameterized and excludes stale or incomplete summaries", async () => {
    const fetchMock = vi
      .fn()
      .mockImplementation(
        async () => new Response(JSON.stringify({ data: [] })),
      );
    vi.stubGlobal("fetch", fetchMock);
    const region = "EWR' OR 1=1 --";
    await getGrpcMetricRows(
      config,
      { ...parseGrpcQueryOptions(new URLSearchParams()), region },
      now,
    );
    const [url, init] = fetchMock.mock.calls[0];
    expect(url.searchParams.get("param_regions")).toBe("['ewr\\' or 1=1 --']");
    expect(init.body).not.toContain("1=1");
    const query = buildGrpcDataQuery();
    expect(query).toContain("argMax(commits.revision, commits.generation)");
    expect(query).toContain(
      "c.revision >= d.revision AND d.revision >= d.expected AND d.incomplete = 0",
    );
    expect(query).toContain(
      "groupArray(tuple(region, cloud_provider, bucket, generation))",
    );
  });

  it("keeps inherited object keys as plain region strings", async () => {
    for (const region of ["__proto__", "constructor", "toString"]) {
      expect(parseGrpcRegion(region)).toBe(region.toLowerCase());
      expect(getGrpcRegionLabel(region)).toBe(region.toUpperCase());
    }
    const fetchMock = vi
      .fn()
      .mockImplementation(
        async () => new Response(JSON.stringify({ data: [] })),
      );
    vi.stubGlobal("fetch", fetchMock);
    await getGrpcMetricRows(
      config,
      parseGrpcQueryOptions(new URLSearchParams("region=__proto__")),
      now,
    );
    expect(fetchMock.mock.calls[0][0].searchParams.get("param_regions")).toBe(
      "['__proto__']",
    );
  });

  it("discovers live filter values and normalizes provider labels", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            data: [
              {
                region: "FRA",
                cloud_provider: "AWS",
                provider: "helius",
                data_type: "slot",
                commitment: "finalized",
              },
              {
                region: "EWR",
                cloud_provider: "Teraswitch",
                provider: "alchemy",
                data_type: "transaction",
                commitment: "processed",
              },
              {
                region: "fra2",
                cloud_provider: "Teraswitch",
                provider: "helius",
                data_type: "transaction",
                commitment: "processed",
              },
            ],
          }),
        ),
      ),
    );
    const filters = await getGrpcFilters(config);
    expect(filters).toEqual({
      regions: ["ewr", "fra"],
      cloudProviders: ["AWS", "Teraswitch"],
      cloudProvidersByRegion: {
        ewr: ["Teraswitch"],
        fra: ["AWS", "Teraswitch"],
      },
      providers: ["Alchemy", "Helius"],
      streams: ["slot", "transaction"],
      commitments: ["finalized", "processed"],
    });
    expect(isGrpcFiltersResponse(filters)).toBe(true);
    expect(isGrpcFiltersResponse({ ...filters, regions: [42] })).toBe(false);
    expect(
      isGrpcFiltersResponse({
        ...filters,
        cloudProvidersByRegion: { EWR: [42] },
      }),
    ).toBe(false);
    expect(getGrpcRegions(filters, "Teraswitch")).toEqual(["ewr", "fra"]);
    expect(getGrpcRegions(filters, "AWS")).toEqual(["fra"]);
    expect(getGrpcRegions(filters, "all")).toEqual(["ewr", "fra"]);
    expect(getGrpcRegions(filters, "missing")).toEqual([]);
    expect(
      getGrpcRegions(
        { ...filters, regions: ["__proto__"], cloudProvidersByRegion: {} },
        "AWS",
      ),
    ).toEqual([]);
  });

  it("leaves retired cloud providers out of the filter choices", async () => {
    const row = {
      provider: "helius",
      data_type: "transaction",
      commitment: "processed",
    };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            data: [
              { ...row, region: "FRA", cloud_provider: "Teraswitch" },
              { ...row, region: "FRA", cloud_provider: "Latitude" },
              { ...row, region: "AMS", cloud_provider: "latitude" },
              {
                ...row,
                region: "AMS",
                cloud_provider: "Latitude",
                provider: "triton",
              },
            ],
          }),
        ),
      ),
    );
    const filters = await getGrpcFilters(config);
    expect(filters.cloudProviders).toEqual(["Teraswitch"]);
    expect(filters.regions).toEqual(["fra"]);
    expect(filters.cloudProvidersByRegion).toEqual({ fra: ["Teraswitch"] });
    expect(filters.providers).toEqual(["Helius"]);
  });

  it("leaves retired providers out of the filters, rollups, wins and connection events", async () => {
    const filter = "lower(provider) NOT IN ('chainstack')";
    expect(buildGrpcDataQuery()).toContain(`AND ${filter}`);
    expect(buildGrpcWinQuery()).toContain(`AND ${filter}`);
    // Both the lookback subquery and the transitions scan.
    expect(buildGrpcConnectionQuery().split(`AND ${filter}`)).toHaveLength(3);
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ data: [] })));
    vi.stubGlobal("fetch", fetchMock);
    await getGrpcFilters(config);
    expect(fetchMock.mock.calls[0][1].body).toContain(
      `kind = 'provider' AND ${filter}`,
    );
  });

  it("applies the cloud parameter to latency and connection metrics", async () => {
    const fetchMock = vi
      .fn()
      .mockImplementation(() =>
        Promise.resolve(new Response(JSON.stringify({ data: [] }))),
      );
    vi.stubGlobal("fetch", fetchMock);
    const cloud = "Teraswitch' OR 1=1 --";
    const options = parseGrpcQueryOptions(
      new URLSearchParams({ region: "all", cloud }),
    );
    await getGrpcMetricRows(config, options, now, true);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    for (const [url, init] of fetchMock.mock.calls) {
      expect(url.searchParams.get("param_cloudProvider")).toBe(cloud);
      expect(init.body).toContain(
        "({cloudProvider:String} = 'all' OR cloud_provider = {cloudProvider:String})",
      );
      expect(init.body).not.toContain(cloud);
    }
  });

  it.each(["slot", "all"])(
    "filters slot rollups by commitment while keeping shared slot connection history in the finalized %s view",
    async (stream) => {
      const fetchMock = vi
        .fn()
        .mockImplementation(() =>
          Promise.resolve(new Response(JSON.stringify({ data: [] }))),
        );
      vi.stubGlobal("fetch", fetchMock);
      const options = parseGrpcQueryOptions(
        new URLSearchParams({ stream, commitment: "finalized" }),
      );
      await getGrpcMetricRows(config, options, now, true);
      expect(fetchMock).toHaveBeenCalledTimes(3);
      const [rollupCall, winCall, connectionCall] = fetchMock.mock.calls;
      for (const [url, init] of [rollupCall, winCall]) {
        expect(url.searchParams.get("param_stream")).toBe(stream);
        expect(url.searchParams.get("param_commitment")).toBe("finalized");
        expect(init.body).toContain("AND commitment = {commitment:String}");
        expect(init.body).not.toContain(
          "(data_type = 'slot' AND commitment = 'processed')",
        );
      }
      expect(connectionCall[0].searchParams.get("param_stream")).toBe(stream);
      expect(connectionCall[0].searchParams.get("param_commitment")).toBe(
        "finalized",
      );
      expect(connectionCall[1].body).toContain(
        "((data_type = 'slot' AND commitment = 'processed') OR (data_type != 'slot' AND commitment = {commitment:String}))",
      );
    },
  );

  it("does not expose ClickHouse response text when a query fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response("internal database details", { status: 500 }),
        ),
    );
    await expect(
      getGrpcMetricRows(
        config,
        parseGrpcQueryOptions(new URLSearchParams()),
        now,
      ),
    ).rejects.toThrow("gRPC benchmark query failed (500)");
  });

  it("routes the gRPC tab and preserves shareable filters with a separate provider scope", () => {
    expect(parseTab("grpc")).toBe("grpc");
    expect(parseTab("grpc-v2")).toBe("overview");
    const params = new URLSearchParams("tab=rpc&providers=Triton");
    applyQueryUpdates(
      params,
      {
        tab: "grpc",
        grpcRegion: "FRA",
        grpcCloudProvider: "Teraswitch",
        grpcStream: "account",
        grpcCommitment: "finalized",
      },
      ["Alchemy", "Helius"],
    );
    expect(params.get("providers")).toBeNull();
    expect(params.get("region")).toBe("FRA");
    expect(params.get("cloud")).toBe("Teraswitch");
    const defaultUrl = getDashboardDataUrl({
      activeTab: "grpc",
      rpcInfra: "tsw",
      range: { kind: "preset", days: 90 },
      rpcMethod: "getHealth",
      rpcRegion: "fra",
      rpcTimeframe: "1h",
    });
    expect(
      new URL(defaultUrl, "https://example.test").searchParams.get(
        "connections",
      ),
    ).toBe("1");
    expect(
      new URL(defaultUrl, "https://example.test").searchParams.get("region"),
    ).toBe("all");
    expect(params.get("stream")).toBe("account");
    expect(params.get("commitment")).toBe("finalized");
    expect(
      getDashboardDataUrl({
        activeTab: "grpc",
        rpcInfra: "tsw",
        range: { kind: "preset", days: 90 },
        rpcMethod: "getHealth",
        rpcRegion: "fra",
        rpcTimeframe: "1h",
        grpcRegion: "FRA",
        grpcCloudProvider: "Teraswitch",
        grpcStream: "account",
        grpcCommitment: "finalized",
      }),
    ).toBe(
      "/api/grpc/data?region=FRA&cloud=Teraswitch&stream=account&commitment=finalized&timeframe=1h&connections=1",
    );
    params.set("providers", "Helius");
    applyQueryUpdates(params, { tab: "grpc" }, ["Alchemy", "Helius"]);
    expect(params.get("providers")).toBe("Helius");
    expect(params.get("region")).toBe("FRA");
  });
});
