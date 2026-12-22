"use client";

import { ArrowOutUpRightSquare as ExternalLink } from "@boxicons/react/ArrowOutUpRightSquare";
import { useTranslations } from "@workspace/i18n/client";

import {
  CoverageTable,
  formatRowNumber,
  getCoverageRowNumbers,
  getVisibleCoverageProviders,
} from "./coverage-table";
import type { StablecoinCoverageRow } from "./stablecoin-coverage-data";

export { formatRowNumber, getVisibleCoverageProviders };

type StablecoinCoverageTableProps = {
  error?: Error;
  isLoading?: boolean;
  /** Provider columns to show, in order (see getVisibleCoverageProviders). */
  providers: readonly string[];
  rows: StablecoinCoverageRow[];
};

export function StablecoinCoverageTable({
  error,
  isLoading,
  providers,
  rows,
}: StablecoinCoverageTableProps) {
  const t = useTranslations("dataDashboard");

  return (
    <CoverageTable
      detail={{
        header: t("stablecoinCoverage.mintAddress"),
        render: (row) => <MintAddressLink mintAddress={row.mintAddress} />,
      }}
      error={error}
      filterRows={filterRows}
      getRowKey={getMintAddress}
      idPrefix="stablecoin-coverage"
      isLoading={isLoading}
      labelHeader={t("stablecoinCoverage.token")}
      messages="stablecoinCoverage"
      providers={providers}
      renderLabel={(row) => <TokenLabel row={row} />}
      rows={rows}
    />
  );
}

function getMintAddress(row: StablecoinCoverageRow) {
  return row.mintAddress;
}

// Mints with no known symbol show their shortened address instead.
function TokenLabel({ row }: { row: StablecoinCoverageRow }) {
  return (
    row.token ?? (
      <span className="normal-case text-nd-mid-em-text" title={row.mintAddress}>
        {shortenAddress(row.mintAddress)}
      </span>
    )
  );
}

function MintAddressLink({ mintAddress }: { mintAddress: string }) {
  return (
    <a
      className="inline-flex items-center gap-1.5 font-brand-mono text-[11px] text-nd-mid-em-text transition-colors hover:text-nd-primary"
      href={`https://explorer.solana.com/address/${mintAddress}`}
      rel="noopener noreferrer"
      target="_blank"
      title={mintAddress}
    >
      {shortenAddress(mintAddress)}
      <ExternalLink aria-hidden="true" className="h-3 w-3" />
    </a>
  );
}

export function shortenAddress(address: string) {
  return address.length > 10
    ? `${address.slice(0, 4)}…${address.slice(-4)}`
    : address;
}

export function filterRows(rows: StablecoinCoverageRow[], query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return rows;
  }
  return rows.filter(
    (row) =>
      row.token?.toLowerCase().includes(normalized) ||
      row.mintAddress.toLowerCase().includes(normalized),
  );
}

// 1-based position of each stablecoin in the list as given (the API's order)
export function getRowNumbers(rows: StablecoinCoverageRow[]) {
  return getCoverageRowNumbers(rows, getMintAddress);
}
