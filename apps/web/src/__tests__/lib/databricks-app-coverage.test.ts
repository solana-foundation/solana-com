import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { getAppCoverage } from "@/lib/databricks/app-coverage";
import { DataApiResponseError } from "@/lib/databricks/server";

const config = { baseUrl: "https://data.solana.com", apiKey: "test-key" };

const providers = [
  "Allium",
  "Blockworks",
  "DefiLlama",
  "Dune",
  "Token Terminal",
  "Top Ledger",
];

function jsonResponse(status: number, body: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: "",
    json: () => Promise.resolve(body),
  } as Response;
}

function getDefiCoverage(dataApiConfig: typeof config) {
  return getAppCoverage(dataApiConfig, "/defi-coverage", "DeFi coverage");
}

describe("data-api app coverage client", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("fetches /defi-coverage with the api key and maps rows in order", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(200, {
        source: "memory_cache",
        data: {
          generatedAt: "2026-12-17T10:00:00+00:00",
          truncated: false,
          providers,
          rows: [
            {
              app: "Raydium",
              app_slug: "raydium",
              coverage: {
                Allium: true,
                Blockworks: true,
                DefiLlama: true,
                Dune: true,
                "Token Terminal": true,
                "Top Ledger": false,
              },
            },
            // unmapped names come through as their raw provider name
            {
              app: "Carbium xMM",
              app_slug: "Carbium xMM",
              coverage: { DefiLlama: true },
            },
            { app: "No slug", coverage: { Allium: true } },
            { app: "No coverage", app_slug: "no-coverage" },
          ],
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await getDefiCoverage(config);

    expect(fetchMock).toHaveBeenCalledWith(
      "https://data.solana.com/defi-coverage",
      { cache: "no-store", headers: { "x-api-key": "test-key" } },
    );
    expect(result).toEqual({
      generatedAt: "2026-12-17T10:00:00+00:00",
      // "DefiLlama" becomes the dashboard's "DeFiLlama"
      providers: [
        "Allium",
        "Blockworks",
        "DeFiLlama",
        "Dune",
        "Token Terminal",
        "Top Ledger",
      ],
      rows: [
        {
          app: "Raydium",
          appSlug: "raydium",
          coverage: {
            Allium: true,
            Blockworks: true,
            DeFiLlama: true,
            Dune: true,
            "Token Terminal": true,
            "Top Ledger": false,
          },
        },
        {
          app: "Carbium xMM",
          appSlug: "Carbium xMM",
          coverage: {
            Allium: false,
            Blockworks: false,
            DeFiLlama: true,
            Dune: false,
            "Token Terminal": false,
            "Top Ledger": false,
          },
        },
      ],
    });
  });

  it("falls back to the slug for a missing app name and drops repeated slugs", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse(200, {
          data: {
            generatedAt: "2026-12-17T10:00:00+00:00",
            providers: ["Dune"],
            rows: [
              { app: null, app_slug: "pumpswap", coverage: { Dune: true } },
              { app: "Dup", app_slug: "pumpswap", coverage: { Dune: false } },
            ],
          },
        }),
      ),
    );

    const result = await getDefiCoverage(config);

    expect(result.rows).toEqual([
      { app: "pumpswap", appSlug: "pumpswap", coverage: { Dune: true } },
    ]);
  });

  it("fetches /perps-coverage with the providers data-api lists", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(200, {
        data: {
          generatedAt: "2026-12-22T10:00:00+00:00",
          providers: ["Blockworks", "DefiLlama", "Top Ledger"],
          rows: [
            {
              app: "Jupiter",
              app_slug: "jupiter",
              coverage: {
                Blockworks: true,
                DefiLlama: true,
                "Top Ledger": false,
              },
            },
          ],
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await getAppCoverage(
      config,
      "/perps-coverage",
      "Perps coverage",
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "https://data.solana.com/perps-coverage",
      { cache: "no-store", headers: { "x-api-key": "test-key" } },
    );
    expect(result).toEqual({
      generatedAt: "2026-12-22T10:00:00+00:00",
      providers: ["Blockworks", "DeFiLlama", "Top Ledger"],
      rows: [
        {
          app: "Jupiter",
          appSlug: "jupiter",
          coverage: { Blockworks: true, DeFiLlama: true, "Top Ledger": false },
        },
      ],
    });
  });

  it("fetches /lending-coverage with the providers data-api lists", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(200, {
        data: {
          generatedAt: "2026-12-22T10:00:00+00:00",
          providers: ["Allium", "Blockworks", "DefiLlama", "Token Terminal"],
          rows: [
            {
              app: "Kamino",
              app_slug: "kamino",
              coverage: {
                Allium: true,
                Blockworks: true,
                DefiLlama: true,
                "Token Terminal": false,
              },
            },
          ],
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await getAppCoverage(
      config,
      "/lending-coverage",
      "Lending coverage",
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "https://data.solana.com/lending-coverage",
      { cache: "no-store", headers: { "x-api-key": "test-key" } },
    );
    expect(result).toEqual({
      generatedAt: "2026-12-22T10:00:00+00:00",
      providers: ["Allium", "Blockworks", "DeFiLlama", "Token Terminal"],
      rows: [
        {
          app: "Kamino",
          appSlug: "kamino",
          coverage: {
            Allium: true,
            Blockworks: true,
            DeFiLlama: true,
            "Token Terminal": false,
          },
        },
      ],
    });
  });

  it("throws a DataApiResponseError when data-api fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse(503, { detail: "warming up" })),
    );

    await expect(getDefiCoverage(config)).rejects.toBeInstanceOf(
      DataApiResponseError,
    );
  });

  it("throws on a payload without rows", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse(200, { data: {} })),
    );

    await expect(getDefiCoverage(config)).rejects.toBeInstanceOf(
      DataApiResponseError,
    );
  });
});
