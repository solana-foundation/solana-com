"use client";

import { useTranslations } from "@workspace/i18n/client";

import { CoverageTable, type CoverageTableMessages } from "./coverage-table";
import type { AppCoverageRow } from "./app-coverage-data";

type AppCoverageTableProps = {
  error?: Error;
  /** Prefix for the title and description element ids, e.g. "defi-coverage". */
  idPrefix: string;
  isLoading?: boolean;
  /** Message group with the table's copy, e.g. "defiCoverage". */
  messages: Exclude<CoverageTableMessages, "stablecoinCoverage">;
  /** Provider columns to show, in order (see getVisibleCoverageProviders). */
  providers: readonly string[];
  rows: AppCoverageRow[];
};

/** Which providers report a metric (e.g. DEX volume) for each app. */
export function AppCoverageTable({
  error,
  idPrefix,
  isLoading,
  messages,
  providers,
  rows,
}: AppCoverageTableProps) {
  const t = useTranslations("dataDashboard");

  return (
    <CoverageTable
      error={error}
      filterRows={filterAppRows}
      getRowKey={getAppSlug}
      idPrefix={idPrefix}
      isLoading={isLoading}
      labelHeader={t(`${messages}.app`)}
      messages={messages}
      providers={providers}
      renderLabel={(row) => row.app}
      rows={rows}
    />
  );
}

function getAppSlug(row: AppCoverageRow) {
  return row.appSlug;
}

export function filterAppRows(rows: AppCoverageRow[], query: string) {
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
