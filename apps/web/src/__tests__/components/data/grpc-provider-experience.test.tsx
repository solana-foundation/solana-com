import { fireEvent, render, screen, within } from "@testing-library/react";
import type { AbstractIntlMessages } from "next-intl";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { NextIntlClientProvider } from "@workspace/i18n/client";
import { loadMergedMessages } from "@workspace/i18n/messages";
import type { MetricRow } from "@/app/[locale]/data/data-config";
import type {
  GrpcStream,
  GrpcCommitment,
} from "@/app/[locale]/data/grpc-config";
import type {
  GrpcSortDirection,
  GrpcSortState,
} from "@/app/[locale]/data/grpc-provider-metrics";
import { GrpcProviderExperience } from "@/app/[locale]/data/grpc-provider-experience";

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal("ResizeObserver", ResizeObserverStub);
vi.mock("@visx/responsive", () => ({
  ParentSize: ({
    children,
  }: {
    children: (_size: { width: number; height: number }) => React.ReactNode;
  }) => children({ width: 900, height: 360 }),
}));

let messages: AbstractIntlMessages;
beforeAll(async () => {
  messages = await loadMergedMessages({ app: "web", locale: "en" });
});

const rows: MetricRow[] = ["Helius", "Alchemy"].flatMap(
  (providerName, index) => [
    ...["P50", "P95", "P99", "P99.9", "Avg"].flatMap((label, metricIndex) => [
      {
        providerName,
        metricName: `gRPC ${label} Lag Entire Period`,
        value: index + metricIndex,
        date: "2026-10-26T20:10:00.000Z",
        unit: "Milliseconds",
      },
      {
        providerName,
        metricName: `gRPC ${label} Lag`,
        value: index + metricIndex,
        date: "2026-10-26T20:00:00.000Z",
        unit: "Milliseconds",
      },
    ]),
    {
      providerName,
      metricName: "gRPC Miss Rate",
      value: index * 0.25,
      date: "2026-10-26T20:10:00.000Z",
      unit: "Percent",
    },
    {
      providerName,
      metricName: "gRPC Miss Rate Trend",
      value: index * 0.5,
      date: "2026-10-26T20:00:00.000Z",
      unit: "Percent",
    },
    {
      providerName,
      metricName: "gRPC Win Rate",
      value: index ? 25 : 75,
      date: "2026-10-26T20:10:00.000Z",
      unit: "Percent",
    },
    {
      providerName,
      metricName: "gRPC Decided Comparisons",
      value: index ? 3500 : 4000,
      date: "2026-10-26T20:10:00.000Z",
      unit: "Count",
    },
    {
      providerName,
      metricName: "gRPC Win Rate Trend",
      value: index ? 40 : 60,
      date: "2026-10-26T20:00:00.000Z",
      unit: "Percent",
    },
    {
      providerName,
      metricName: "gRPC Downtime",
      value: index * 90,
      date: "2026-10-26T20:10:00.000Z",
      unit: "Seconds",
    },
    {
      providerName,
      metricName: "gRPC Reconnects",
      value: index * 2,
      date: "2026-10-26T20:10:00.000Z",
      unit: "Count",
    },
    {
      providerName,
      metricName: "gRPC Downtime Trend",
      value: index * 30,
      date: "2026-10-26T20:00:00.000Z",
      unit: "Seconds",
    },
    {
      providerName,
      metricName: "gRPC Reconnects Trend",
      value: index,
      date: "2026-10-26T20:00:00.000Z",
      unit: "Count",
    },
    {
      providerName,
      metricName: "gRPC Reconnect Event",
      value: index,
      date: "2026-10-26T20:00:30.000Z",
      unit: "Count",
    },
  ],
);

function renderExperience(
  selectedProviders = new Set(["Helius", "Alchemy"]),
  scope: { stream: GrpcStream; commitment: GrpcCommitment } = {
    stream: "transaction",
    commitment: "processed",
  },
  sort: { key: GrpcSortState; direction: GrpcSortDirection } = {
    key: "ranking",
    direction: "ascending",
  },
) {
  const onRegionChange = vi.fn();
  const onCloudProviderChange = vi.fn();
  const onProvidersChange = vi.fn();
  const onSortChange = vi.fn();
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <GrpcProviderExperience
        rows={rows}
        filters={{
          regions: ["EWR", "FRA"],
          cloudProviders: ["Teraswitch", "AWS"],
          cloudProvidersByRegion: {
            EWR: ["Teraswitch"],
            FRA: ["AWS", "Teraswitch"],
          },
          providers: ["Helius", "Alchemy"],
          streams: ["transaction", "slot"],
          commitments: ["processed", "finalized"],
        }}
        region="EWR"
        cloudProvider="all"
        stream={scope.stream}
        commitment={scope.commitment}
        timeframe="6h"
        generatedAt="2026-10-26T20:10:00.000Z"
        selectedProviders={selectedProviders}
        sortKey={sort.key}
        direction={sort.direction}
        isLoading={false}
        isRefreshing={false}
        onRegionChange={onRegionChange}
        onCloudProviderChange={onCloudProviderChange}
        onStreamChange={vi.fn()}
        onCommitmentChange={vi.fn()}
        onProvidersChange={onProvidersChange}
        onSortChange={onSortChange}
      />
    </NextIntlClientProvider>,
  );
  return {
    onRegionChange,
    onCloudProviderChange,
    onProvidersChange,
    onSortChange,
  };
}

describe("gRPC provider experience", () => {
  it("shows filters and a sortable latency table without region cards or a search field", () => {
    renderExperience();
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: "gRPC subscriber cloud provider" }),
    ).toHaveTextContent("All providers");
    expect(
      screen.queryByRole("button", { name: /^View .* providers$/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: "gRPC subscriber region" }),
    ).toHaveTextContent("EWR");
    const table = screen.getByRole("table", {
      name: "gRPC provider latency for the selected region and time frame",
    });
    expect(within(table).getAllByRole("row")).toHaveLength(3);
    for (const header of within(table).getAllByRole("columnheader"))
      expect(header).not.toHaveAttribute("aria-sort");
    expect(within(table).getAllByRole("row")[1]).toHaveTextContent("Helius");
    expect(
      screen.getByText(
        "By default, we sort providers by miss rate, then by average lag. Select a column header to sort by that column alone.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "How we measure" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "By default, we sort by miss rate first, then average lag, so a fast stream that drops updates ranks below one that delivers everything.",
      ),
    ).toBeInTheDocument();
    expect(
      within(table).getByRole("columnheader", { name: "Downtime" }),
    ).toBeInTheDocument();
    expect(
      within(table).getByRole("columnheader", { name: "Reconnects" }),
    ).toBeInTheDocument();
    expect(within(table).getAllByRole("row")[1]).toHaveTextContent("0s");
    expect(within(table).getAllByRole("row")[2]).toHaveTextContent("1.5m");
  });

  it("asks for the clicked column, then for the opposite direction on a second click", () => {
    const { onSortChange } = renderExperience();
    const table = screen.getByRole("table");
    fireEvent.click(within(table).getByRole("button", { name: "P50" }));
    expect(onSortChange).toHaveBeenLastCalledWith("P50", "ascending");

    const sorted = renderExperience(undefined, undefined, {
      key: "P50",
      direction: "ascending",
    });
    const sortedTable = screen.getAllByRole("table")[1];
    expect(within(sortedTable).getAllByRole("row")[1]).toHaveTextContent(
      "Helius",
    );
    expect(
      within(sortedTable).getByRole("columnheader", { name: "P50" }),
    ).toHaveAttribute("aria-sort", "ascending");
    fireEvent.click(within(sortedTable).getByRole("button", { name: "P50" }));
    expect(sorted.onSortChange).toHaveBeenLastCalledWith("P50", "descending");
  });

  it("orders the table by a sort chosen before it rendered, as a shared link does", () => {
    renderExperience(undefined, undefined, {
      key: "P50",
      direction: "descending",
    });
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("row")[1]).toHaveTextContent("Alchemy");
  });

  it("explains what each column measures in a tooltip", async () => {
    renderExperience();
    const table = screen.getByRole("table");
    fireEvent.focus(within(table).getByRole("button", { name: "P95" }));
    expect(
      (
        await screen.findAllByText(
          "95% of delivered updates arrived within this many milliseconds of the first provider. Shows how far the slower deliveries trail. Lower is better.",
        )
      ).length,
    ).toBeGreaterThan(0);
  });

  it("keeps the commitment selector enabled when viewing slots and explains slot classification", () => {
    renderExperience(undefined, { stream: "slot", commitment: "finalized" });
    expect(
      screen.getByRole("combobox", { name: "gRPC stream" }),
    ).toHaveTextContent("Slot");
    expect(
      screen.getByRole("combobox", { name: "gRPC commitment" }),
    ).toHaveTextContent("Finalized");
    expect(screen.getByText("Slot updates")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Each provider's single slot stream emits every status. Shred and execution updates (FirstShredReceived, CreatedBank, Completed, Processed, and Dead) count under Processed; Confirmed and Finalized count under Finalized.",
      ),
    ).toBeInTheDocument();
  });

  it("lets table buttons select providers", () => {
    const { onProvidersChange } = renderExperience();
    const table = screen.getByRole("table", {
      name: "gRPC provider latency for the selected region and time frame",
    });
    fireEvent.click(
      within(table).getByRole("button", {
        name: "Remove Helius from comparison",
      }),
    );
    expect(onProvidersChange).toHaveBeenCalledWith(new Set(["Alchemy"]));
  });

  it("switches to P99.9 and keeps an empty comparison empty", () => {
    renderExperience(new Set());
    expect(
      screen.getByText(
        "Select at least one provider in the table to see its latency trend.",
      ),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "P99.9" }));
    expect(
      screen.getByRole("heading", { name: "P99.9 lag vs. ideal provider" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "P99.9" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("switches the comparison to average lag", () => {
    renderExperience();
    const group = screen.getByRole("group", { name: "Chart metric" });
    fireEvent.click(within(group).getByRole("button", { name: "Avg" }));
    expect(
      screen.getByRole("heading", { name: "Avg lag vs. ideal provider" }),
    ).toBeInTheDocument();
    expect(within(group).getByRole("button", { name: "Avg" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(
      screen.getByRole("img", { name: /Avg streaming lag/ }),
    ).toBeInTheDocument();
  });

  it("captions the chart with how to read each metric", () => {
    renderExperience();
    const controls = screen.getByRole("group", { name: "Chart metric" });
    const lagCaption = "Lower is better · 0.0 = arrived first";
    expect(screen.getByText(lagCaption)).toBeInTheDocument();
    fireEvent.click(
      within(controls).getByRole("button", { name: "Miss rate" }),
    );
    expect(screen.queryByText(lagCaption)).not.toBeInTheDocument();
    expect(screen.getByText("Lower is better")).toBeInTheDocument();
    fireEvent.click(within(controls).getByRole("button", { name: "Uptime" }));
    expect(screen.queryByText(/Lower is better/)).not.toBeInTheDocument();
  });

  it("shows miss rates and switches the comparison to miss rate over time", () => {
    const { onSortChange } = renderExperience();
    const table = screen.getByRole("table");
    const providerRows = within(table).getAllByRole("row").slice(1);
    expect(within(providerRows[0]).getAllByRole("cell")[5]).toHaveTextContent(
      /^0%$/,
    );
    expect(within(providerRows[1]).getAllByRole("cell")[5]).toHaveTextContent(
      /^0\.25%$/,
    );
    fireEvent.click(within(table).getByRole("button", { name: "Miss rate" }));
    expect(onSortChange).toHaveBeenLastCalledWith("Miss Rate", "ascending");
    const controls = screen.getByRole("group", { name: "Chart metric" });
    fireEvent.click(
      within(controls).getByRole("button", { name: "Miss rate" }),
    );
    expect(
      screen.getByRole("heading", { name: "Miss rate over time" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Miss rate over time" }),
    ).toBeInTheDocument();
    expect(
      within(controls).getByRole("button", { name: "Miss rate" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("shows win rates with their sample size, sorts them best first and charts them", () => {
    const { onSortChange } = renderExperience();
    const table = screen.getByRole("table");
    const winRateCell = (row: HTMLElement) =>
      within(row).getAllByRole("cell")[6];
    const providerRows = within(table).getAllByRole("row").slice(1);
    expect(providerRows[0]).toHaveTextContent("Helius");
    expect(winRateCell(providerRows[0])).toHaveTextContent(
      /^75%of 4,000 comparisons$/,
    );
    expect(winRateCell(providerRows[1])).toHaveTextContent(
      /^25%of 3,500 comparisons$/,
    );
    fireEvent.click(within(table).getByRole("button", { name: "Win rate" }));
    expect(onSortChange).toHaveBeenLastCalledWith("Win Rate", "descending");

    const sorted = renderExperience(undefined, undefined, {
      key: "Win Rate",
      direction: "descending",
    });
    const sortedTable = screen.getAllByRole("table")[1];
    expect(
      within(sortedTable).getByRole("columnheader", { name: "Win rate" }),
    ).toHaveAttribute("aria-sort", "descending");
    expect(within(sortedTable).getAllByRole("row")[1]).toHaveTextContent(
      "Helius",
    );
    fireEvent.click(
      within(sortedTable).getByRole("button", { name: "Win rate" }),
    );
    expect(sorted.onSortChange).toHaveBeenLastCalledWith(
      "Win Rate",
      "ascending",
    );
    const controls = screen.getAllByRole("group", { name: "Chart metric" })[0];
    fireEvent.click(within(controls).getByRole("button", { name: "Win rate" }));
    expect(
      screen.getByRole("heading", { name: "Win rate over time" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Win rate over time" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Higher is better")).toBeInTheDocument();
  });

  it("shows provider status bands and reconnect markers under Uptime", () => {
    renderExperience();
    const controls = screen.getByRole("group", { name: "Chart metric" });
    expect(within(controls).getAllByRole("button")).toHaveLength(8);
    fireEvent.click(within(controls).getByRole("button", { name: "Uptime" }));
    expect(
      screen.getByRole("heading", { name: "Uptime timeline" }),
    ).toBeInTheDocument();
    const timeline = screen.getByRole("group", { name: "Uptime timeline" });
    expect(
      within(timeline).getByText("No recorded downtime"),
    ).toBeInTheDocument();
    expect(within(timeline).getByText("Outage recorded")).toBeInTheDocument();
    expect(
      within(timeline).queryByText("No observations"),
    ).not.toBeInTheDocument();
    expect(
      within(timeline).getByRole("button", {
        name: /Alchemy · Outage recorded/,
      }),
    ).toBeInTheDocument();
    const marker = screen.getByRole("button", {
      name: "Alchemy · 1 reconnect",
    });
    fireEvent.focus(marker);
    expect(screen.getByRole("tooltip")).toHaveTextContent(
      "Alchemy · 1 reconnect",
    );
    expect(
      screen.queryByText(
        "Hover over or select a bucket or reconnect marker to see its time and details.",
      ),
    ).not.toBeInTheDocument();
    expect(
      within(controls).getByRole("button", { name: "Uptime" }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});
