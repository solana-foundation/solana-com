import { fireEvent, render, screen, within } from "@testing-library/react";
import type { AbstractIntlMessages } from "next-intl";
import { beforeAll, describe, expect, it } from "vitest";
import { NextIntlClientProvider } from "@workspace/i18n/client";
import { loadMergedMessages } from "@workspace/i18n/messages";

import {
  AppCoverageTable,
  filterAppRows,
} from "@/app/[locale]/data/app-coverage";
import type { AppCoverageRow } from "@/app/[locale]/data/app-coverage-data";

let messages: AbstractIntlMessages;

beforeAll(async () => {
  messages = await loadMergedMessages({ app: "web", locale: "en" });
});

const tableName =
  "Apps on Solana with a median daily DEX volume above $1M, and the data providers that include each one in their DEX volume";

const providers = ["Allium", "DeFiLlama", "Dune", "Top Ledger"];

const rows: AppCoverageRow[] = [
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
      <AppCoverageTable
        idPrefix="defi-coverage"
        messages="defiCoverage"
        providers={providers}
        rows={tableRows}
        {...props}
      />
    </NextIntlClientProvider>,
  );
}

describe("AppCoverageTable", () => {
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

describe("AppCoverageTable for perps", () => {
  it("uses the perps copy for its caption, description and loading state", () => {
    const perpsRows: AppCoverageRow[] = [
      {
        app: "Jupiter",
        appSlug: "jupiter",
        coverage: { Blockworks: true, DeFiLlama: true, "Top Ledger": false },
      },
    ];
    const { rerender } = render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <AppCoverageTable
          idPrefix="perps-coverage"
          messages="perpsCoverage"
          providers={["Blockworks", "DeFiLlama", "Top Ledger"]}
          rows={perpsRows}
        />
      </NextIntlClientProvider>,
    );

    const table = screen.getByRole("table", {
      name: "Perps apps on Solana with a median daily trading volume above $1M, and the data providers that include each one in their trading volume",
    });
    expect(table.closest("section")).toHaveAccessibleDescription(
      "Apps with a median daily perps trading volume above $1M across providers.",
    );
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((header) => header.textContent),
    ).toEqual(["#", "App", "Blockworks", "DeFiLlama", "Top Ledger"]);

    rerender(
      <NextIntlClientProvider locale="en" messages={messages}>
        <AppCoverageTable
          idPrefix="perps-coverage"
          isLoading
          messages="perpsCoverage"
          providers={["Blockworks", "DeFiLlama", "Top Ledger"]}
          rows={[]}
        />
      </NextIntlClientProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading perps volume coverage",
    );
  });
});

describe("AppCoverageTable for lending", () => {
  it("uses the lending copy for its caption, description and loading state", () => {
    const lendingProviders = [
      "Allium",
      "Blockworks",
      "DeFiLlama",
      "Token Terminal",
    ];
    const lendingRows: AppCoverageRow[] = [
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
    ];
    const { rerender } = render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <AppCoverageTable
          idPrefix="lending-coverage"
          messages="lendingCoverage"
          providers={lendingProviders}
          rows={lendingRows}
        />
      </NextIntlClientProvider>,
    );

    const table = screen.getByRole("table", {
      name: "Lending apps on Solana with median total deposits above $1M, and the data providers that include each one in their total deposits",
    });
    expect(table.closest("section")).toHaveAccessibleDescription(
      "Lending apps with median total deposits above $1M across providers.",
    );
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((header) => header.textContent),
    ).toEqual(["#", "App", ...lendingProviders]);

    rerender(
      <NextIntlClientProvider locale="en" messages={messages}>
        <AppCoverageTable
          idPrefix="lending-coverage"
          isLoading
          messages="lendingCoverage"
          providers={lendingProviders}
          rows={[]}
        />
      </NextIntlClientProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading lending deposits coverage",
    );
  });
});

describe("filterAppRows", () => {
  it("matches app name or slug, case-insensitively", () => {
    expect(filterAppRows(rows, "  RAYDIUM ")).toHaveLength(1);
    expect(filterAppRows(rows, "pump")).toHaveLength(1);
    expect(filterAppRows(rows, "")).toHaveLength(3);
  });
});
