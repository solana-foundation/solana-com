"use client";

import { useTranslations } from "@workspace/i18n/client";

import { CoverageTable } from "./coverage-table";
import type { DefiCoverageRow } from "./defi-coverage-data";

type DefiCoverageTableProps = {
  error?: Error;
  isLoading?: boolean;
  /** Provider columns to show, in order (see getVisibleCoverageProviders). */
  providers: readonly string[];
  rows: DefiCoverageRow[];
};

export function DefiCoverageTable({
  error,
  isLoading,
  providers,
  rows,
}: DefiCoverageTableProps) {
  const t = useTranslations("dataDashboard");

  return (
    <CoverageTable
      error={error}
      filterRows={filterDefiRows}
      getRowKey={getAppSlug}
      idPrefix="defi-coverage"
      isLoading={isLoading}
      labelHeader={t("defiCoverage.app")}
      messages="defiCoverage"
      providers={providers}
      renderLabel={(row) => row.app}
      rows={rows}
    />
  );
}

function getAppSlug(row: DefiCoverageRow) {
  return row.appSlug;
}

export function filterDefiRows(rows: DefiCoverageRow[], query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return rows;
  }
  return rows.filter(
    (row) =>
      row.app.toLowerCase().includes(normalized) ||
      row.appSlug.toLowerCase().includes(normalized),
  );
}
