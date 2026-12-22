import { fireEvent, render, screen, within } from "@testing-library/react";
import type { AbstractIntlMessages } from "next-intl";
import { beforeAll, describe, expect, it } from "vitest";
import { NextIntlClientProvider } from "@workspace/i18n/client";
import { loadMergedMessages } from "@workspace/i18n/messages";

import {
  DefiCoverageTable,
  filterDefiRows,
} from "@/app/[locale]/data/defi-coverage";
import type { DefiCoverageRow } from "@/app/[locale]/data/defi-coverage-data";

let messages: AbstractIntlMessages;

beforeAll(async () => {
  messages = await loadMergedMessages({ app: "web", locale: "en" });
});

const tableName =
  "Apps on Solana with a median daily DEX volume above $1M, and the data providers that include each one in their DEX volume";

const providers = ["Allium", "DeFiLlama", "Dune", "Top Ledger"];

const rows: DefiCoverageRow[] = [
  {
    app: "Raydium",
    appSlug: "raydium",
    coverage: { Allium: true, DeFiLlama: true, Dune: true, "Top Ledger": true },
  },
  {
    app: "Pump.fun",
    appSlug: "pump",
    coverage: {
      Allium: true,
      DeFiLlama: true,
      Dune: false,
      "Top Ledger": false,
    },
  },
  {
    app: "Carbium xMM",
    appSlug: "Carbium xMM",
    coverage: {
      Allium: false,
      DeFiLlama: true,
      Dune: false,
      "Top Ledger": false,
    },
  },
];

function renderTable(
  tableRows = rows,
  props: { error?: Error; isLoading?: boolean } = {},
) {
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <DefiCoverageTable providers={providers} rows={tableRows} {...props} />
    </NextIntlClientProvider>,
  );
}

describe("DefiCoverageTable", () => {
  it("lists apps in the given order with an App and provider columns", () => {
    renderTable();

    const table = screen.getByRole("table", { name: tableName });
    expect(table.closest("section")).toHaveAccessibleDescription(
      "Apps with a median daily DEX volume above $1M across providers.",
    );
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((header) => header.textContent),
    ).toEqual(["#", "App", ...providers]);
    expect(
      within(table)
        .getAllByRole("rowheader")
        .map((header) => header.textContent),
    ).toEqual(["Raydium", "Pump.fun", "Carbium xMM"]);
  });

  it("marks covered and uncovered providers for screen readers", () => {
    renderTable();

    const table = screen.getByRole("table", { name: tableName });
    const pumpRow = within(table).getByRole("row", { name: /Pump\.fun/ });
    expect(within(pumpRow).getAllByText("Covered")).toHaveLength(2);
    expect(within(pumpRow).getAllByText("Not covered")).toHaveLength(2);
    expect(within(pumpRow).getByText("02")).toBeInTheDocument();
  });

  it("filters by app name and shows an empty state", () => {
    renderTable();

    const search = screen.getByRole("searchbox", { name: "Search apps" });
    fireEvent.change(search, { target: { value: "carbium" } });
    const table = screen.getByRole("table", { name: tableName });
    expect(within(table).getAllByRole("row")).toHaveLength(2);
    // keeps its position in the full list
    expect(within(table).getByText("03")).toBeInTheDocument();

    fireEvent.change(search, { target: { value: "nothing-matches" } });
    expect(screen.getByText("No apps match this search")).toBeInTheDocument();
  });

  it("shows loading and error states before rows arrive", () => {
    renderTable([], { isLoading: true });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading DEX volume coverage",
    );
  });

  it("shows the fetch error when coverage can't be loaded", () => {
    renderTable([], { error: new Error("DeFi coverage is unavailable") });
    expect(screen.getByRole("alert")).toHaveTextContent(
      "DeFi coverage is unavailable",
    );
  });
});

describe("filterDefiRows", () => {
  it("matches app name or slug, case-insensitively", () => {
    expect(filterDefiRows(rows, "  RAYDIUM ")).toHaveLength(1);
    expect(filterDefiRows(rows, "pump")).toHaveLength(1);
    expect(filterDefiRows(rows, "")).toHaveLength(3);
  });
});
