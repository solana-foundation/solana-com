import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { SWRConfig } from "swr";
import { RpcProviderDirectory } from "@/app/[locale]/rpc/RpcProviderDirectory";
import english from "../../../../../packages/i18n/messages/web/en/common.json";

vi.mock("@workspace/i18n/routing", () => ({
  Link: ({ children, ...props }: React.ComponentProps<"a">) => (
    <a {...props}>{children}</a>
  ),
}));

const copy = english.rpc.directory;
const FRA_URL = "/api/rpc/data?timeframe=30m";
const AMS_URL = "/api/rpc/data?timeframe=30m&region=ams";

const p50 = (providerName: string, value: number) => ({
  date: "2026-12-15T07:44:00.000Z",
  metricName: "RPC P50 Latency",
  providerName,
  value,
});

// Same-moment production values; each provider also has a row in the
// region it is not shown from, so a cross-region leak would surface.
const FRA_ROWS = [p50("fluxrpc", 6.58), p50("helius", 72.4)];
const AMS_ROWS = [p50("fluxrpc", 0.58), p50("helius", 50)];

type Reply = { status: number; body?: unknown } | typeof STALLED;
/** A region whose request never settles. */
const STALLED = "stalled";

function mockLatencyApi(replies: Record<string, Reply>) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const reply = replies[String(input)];
    if (!reply) throw new TypeError(`Unexpected fetch: ${String(input)}`);
    if (reply === STALLED) return new Promise<Response>(() => {});
    return new Response(JSON.stringify(reply.body ?? {}), {
      status: reply.status,
    });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const ok = (rows: unknown[]): Reply => ({ status: 200, body: { rows } });

function renderDirectory(search = "") {
  window.history.replaceState(null, "", `/rpc${search}`);
  render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <RpcProviderDirectory copy={copy} logos={{}} />
    </SWRConfig>,
  );
}

const card = (name: string) =>
  screen
    .getAllByRole("article")
    .find((article) => within(article).queryByText(name)) as HTMLElement;

// Only a non-default region is named; FRA is stated once in the note.
const measured = (region: string | null, ms: number, name: string) =>
  `${copy.latencyMedian}${region ? ` (${region})` : ""}: ${ms} ms, ${name}`;
const unmeasured = (name: string) => `${copy.latencyData}: ${name}`;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe("RPC directory latency by provider region", () => {
  it("shows each provider's own region, value, and region-scoped /data link", async () => {
    const fetchMock = mockLatencyApi({
      [FRA_URL]: ok(FRA_ROWS),
      [AMS_URL]: ok(AMS_ROWS),
    });
    renderDirectory();

    const flux = await within(card("FluxRPC")).findByRole("link", {
      name: measured("AMS", 1, "FluxRPC"),
    });
    expect(flux).toHaveTextContent("1ms · AMS");
    expect(flux).toHaveAttribute(
      "href",
      "/data?tab=rpc&providers=FluxRPC&region=ams",
    );

    const helius = within(card("Helius")).getByRole("link", {
      name: measured(null, 72, "Helius"),
    });
    expect(helius).toHaveTextContent("72ms");
    expect(helius).not.toHaveTextContent("FRA");
    expect(helius).not.toHaveTextContent("·");
    expect(helius).toHaveAttribute("href", "/data?tab=rpc&providers=Helius");

    expect(screen.getByText(copy.latencyNote, { exact: false })).toBeVisible();
    expect(fetchMock.mock.calls.map(([url]) => String(url)).sort()).toEqual(
      [AMS_URL, FRA_URL].sort(),
    );
  });

  it("shows the same value and region in the table and comparison", async () => {
    const fetchMock = mockLatencyApi({
      [FRA_URL]: ok(FRA_ROWS),
      [AMS_URL]: ok(AMS_ROWS),
    });
    renderDirectory("?pin=fluxrpc,helius");

    const compare = (
      await screen.findByRole("heading", {
        name: copy.compareSelected,
      })
    ).closest("#rpc-compare") as HTMLElement;
    expect(
      await within(compare).findByRole("link", {
        name: measured("AMS", 1, "FluxRPC"),
      }),
    ).toBeInTheDocument();
    expect(
      within(compare).getByRole("link", {
        name: measured(null, 72, "Helius"),
      }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: copy.viewTable })[0]);
    const table = await waitFor(() => {
      const found = [...document.querySelectorAll("table")].find(
        (element) => !compare.contains(element),
      );
      expect(found).toBeDefined();
      return found as HTMLTableElement;
    });
    expect(
      within(table).getByRole("link", { name: measured("AMS", 1, "FluxRPC") }),
    ).toBeInTheDocument();
    expect(
      within(table).getByRole("link", { name: measured(null, 72, "Helius") }),
    ).toBeInTheDocument();
    // Switching views reuses each region's response.
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("shows a loaded region without waiting for a stalled one", async () => {
    mockLatencyApi({ [FRA_URL]: ok(FRA_ROWS), [AMS_URL]: STALLED });
    renderDirectory();

    expect(
      await within(card("Helius")).findByRole("link", {
        name: measured(null, 72, "Helius"),
      }),
    ).toBeInTheDocument();
    expect(
      within(card("FluxRPC")).getByRole("link", {
        name: unmeasured("FluxRPC"),
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(copy.latencyNote, { exact: false })).toBeVisible();
  });

  it("keeps a non-default region measured when the default region fails", async () => {
    mockLatencyApi({ [FRA_URL]: { status: 502 }, [AMS_URL]: ok(AMS_ROWS) });
    renderDirectory();

    expect(
      await within(card("FluxRPC")).findByRole("link", {
        name: measured("AMS", 1, "FluxRPC"),
      }),
    ).toHaveTextContent("1ms · AMS");
    expect(
      within(card("Helius")).getByRole("link", { name: unmeasured("Helius") }),
    ).not.toHaveTextContent("ms");
    // The note describes the default region, so it stays hidden without it.
    expect(
      screen.queryByText(copy.latencyNote, { exact: false }),
    ).not.toBeInTheDocument();
  });

  it("keeps other regions measured when one region fails, without borrowing its value", async () => {
    mockLatencyApi({ [FRA_URL]: ok(FRA_ROWS), [AMS_URL]: { status: 502 } });
    renderDirectory();

    expect(
      await within(card("Helius")).findByRole("link", {
        name: measured(null, 72, "Helius"),
      }),
    ).toBeInTheDocument();
    const flux = within(card("FluxRPC")).getByRole("link", {
      name: unmeasured("FluxRPC"),
    });
    expect(flux).not.toHaveTextContent("ms");
    expect(flux).toHaveAttribute(
      "href",
      "/data?tab=rpc&providers=FluxRPC&region=ams",
    );
    expect(screen.getByText(copy.latencyNote, { exact: false })).toBeVisible();
  });

  it("treats a malformed region response like a failed one", async () => {
    mockLatencyApi({
      [FRA_URL]: ok(FRA_ROWS),
      [AMS_URL]: { status: 200, body: { error: "unexpected" } },
    });
    renderDirectory();

    await within(card("Helius")).findByRole("link", {
      name: measured(null, 72, "Helius"),
    });
    expect(
      within(card("FluxRPC")).getByRole("link", {
        name: unmeasured("FluxRPC"),
      }),
    ).toBeInTheDocument();
  });

  it("leaves a provider unmeasured when its region has no row for it", async () => {
    mockLatencyApi({
      [FRA_URL]: ok(FRA_ROWS),
      [AMS_URL]: ok([p50("helius", 50)]),
    });
    renderDirectory();

    await within(card("Helius")).findByRole("link", {
      name: measured(null, 72, "Helius"),
    });
    expect(
      within(card("FluxRPC")).getByRole("link", {
        name: unmeasured("FluxRPC"),
      }),
    ).toBeInTheDocument();
  });

  it("shows no values and no latency note when every region fails", async () => {
    const fetchMock = mockLatencyApi({
      [FRA_URL]: { status: 503 },
      [AMS_URL]: { status: 503 },
    });
    renderDirectory();

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    await waitFor(() =>
      expect(
        within(card("Helius")).getByRole("link", {
          name: unmeasured("Helius"),
        }),
      ).toBeInTheDocument(),
    );
    expect(
      within(card("FluxRPC")).getByRole("link", {
        name: unmeasured("FluxRPC"),
      }),
    ).not.toHaveTextContent("AMS");
    expect(
      screen.queryByText(copy.latencyNote, { exact: false }),
    ).not.toBeInTheDocument();
  });
});
