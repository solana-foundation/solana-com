"use client";

import { Check } from "@boxicons/react/Check";
import { Search } from "@boxicons/react/Search";
import { X } from "@boxicons/react/X";
import {
  type ReactNode,
  type RefObject,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslations } from "@workspace/i18n/client";

// The scroll box is sized to show this many rows; the rest scroll.
const visibleRowCount = 6;

/**
 * dataDashboard message group holding a coverage table's copy: title,
 * description, searchLabel, searchPlaceholder, clearSearch, tableCaption,
 * rowNumber, covered, notCovered, noSearchResults, loading and noData.
 */
export type CoverageTableMessages =
  | "stablecoinCoverage"
  | "defiCoverage"
  | "perpsCoverage"
  | "lendingCoverage";

type CoverageTableProps<Row extends { coverage: Record<string, boolean> }> = {
  /** Optional column between the label and the providers, e.g. mint address. */
  detail?: {
    header: string;
    render: (row: Row) => ReactNode;
  };
  error?: Error;
  filterRows: (rows: Row[], query: string) => Row[];
  getRowKey: (row: Row) => string;
  /** Prefix for the title and description element ids. */
  idPrefix: string;
  isLoading?: boolean;
  labelHeader: string;
  messages: CoverageTableMessages;
  /** Provider columns to show, in order (see getVisibleCoverageProviders). */
  providers: readonly string[];
  renderLabel: (row: Row) => ReactNode;
  rows: Row[];
};

/**
 * Which providers cover each row (a stablecoin, an app, ...), as a searchable
 * table on desktop and cards on mobile. Rows keep the order they're given in.
 */
export function CoverageTable<
  Row extends { coverage: Record<string, boolean> },
>({
  detail,
  error,
  filterRows,
  getRowKey,
  idPrefix,
  isLoading = false,
  labelHeader,
  messages,
  providers,
  renderLabel,
  rows,
}: CoverageTableProps<Row>) {
  const t = useTranslations("dataDashboard");
  const tableScrollRef = useRef<HTMLDivElement>(null);
  const cardScrollRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const titleId = `${idPrefix}-title`;
  const descriptionId = `${idPrefix}-description`;

  const filteredRows = useMemo(
    () => filterRows(rows, query),
    [filterRows, rows, query],
  );
  const rowNumbers = useMemo(
    () => getCoverageRowNumbers(rows, getRowKey),
    [rows, getRowKey],
  );
  const tableMaxHeight = useFirstItemsHeight(
    tableScrollRef,
    "thead",
    "tbody > tr",
    filteredRows,
  );
  const cardMaxHeight = useFirstItemsHeight(
    cardScrollRef,
    null,
    ":scope > article",
    filteredRows,
  );

  return (
    <section
      aria-describedby={descriptionId}
      aria-labelledby={titleId}
      className="mt-10 border border-nd-border-light xl:mt-14"
    >
      <div className="flex flex-col gap-5 border-b border-nd-border-light px-4 py-5 md:px-6 xl:px-8">
        <div className="flex flex-col gap-2">
          <h2
            className="m-0 text-[20px] leading-[1.25] font-medium tracking-normal xl:text-[24px]"
            id={titleId}
          >
            {t(`${messages}.title`)}
          </h2>
          <p className="nd-body-s m-0 text-nd-mid-em-text" id={descriptionId}>
            {t(`${messages}.description`)}
          </p>
        </div>

        <label className="relative block min-w-0 sm:max-w-[360px]">
          <span className="sr-only">{t(`${messages}.searchLabel`)}</span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-nd-mid-em-text"
          />
          <input
            className="h-10 w-full rounded-none border border-nd-border-prominent bg-transparent pl-9 pr-9 font-brand-mono text-[12px] text-nd-high-em-text outline-none placeholder:text-nd-mid-em-text/60 focus:border-nd-primary [&::-webkit-search-cancel-button]:appearance-none"
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t(`${messages}.searchPlaceholder`)}
            type="search"
            value={query}
          />
          {query ? (
            <button
              aria-label={t(`${messages}.clearSearch`)}
              className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center text-nd-mid-em-text transition-colors hover:text-nd-high-em-text"
              onClick={() => setQuery("")}
              type="button"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          ) : null}
        </label>
      </div>

      <div
        aria-labelledby={titleId}
        className="relative hidden overflow-auto md:block"
        ref={tableScrollRef}
        role="region"
        style={{ maxHeight: tableMaxHeight }}
        tabIndex={0}
      >
        {/* border-separate: sticky cells lose their borders under border-collapse */}
        <table className="w-full min-w-[960px] border-separate border-spacing-0">
          <caption className="sr-only">{t(`${messages}.tableCaption`)}</caption>
          <thead>
            <tr className="font-brand-mono text-[11px] leading-[1.42] font-bold uppercase text-nd-mid-em-text">
              <th
                aria-label={t(`${messages}.rowNumber`)}
                className="sticky left-0 top-0 z-20 w-14 min-w-14 border-b border-nd-border-light bg-nd-inverse py-3 pl-4 text-left xl:pl-6"
                scope="col"
              >
                #
              </th>
              <th
                className="sticky left-14 top-0 z-20 border-b border-r border-nd-border-light bg-nd-inverse px-4 py-3 text-left"
                scope="col"
              >
                {labelHeader}
              </th>
              {detail ? (
                <th
                  className="sticky top-0 z-10 border-b border-nd-border-light bg-nd-inverse px-4 py-3 text-left"
                  scope="col"
                >
                  {detail.header}
                </th>
              ) : null}
              {providers.map((provider) => (
                <th
                  className="sticky top-0 z-10 border-b border-nd-border-light bg-nd-inverse px-3 py-3 text-center"
                  key={provider}
                  scope="col"
                >
                  {provider}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="[&>tr:first-child>*]:border-t-0">
            {filteredRows.map((row) => {
              const key = getRowKey(row);

              return (
                <tr
                  className="font-brand-mono text-[12px] leading-[1.42] font-bold text-nd-high-em-text"
                  key={key}
                >
                  <td className="sticky left-0 z-10 w-14 min-w-14 border-t border-nd-border-light bg-nd-inverse py-3 pl-4 text-left text-[10px] text-nd-mid-em-text/60 tabular-nums xl:pl-6">
                    {formatRowNumber(rowNumbers.get(key))}
                  </td>
                  <th
                    className="sticky left-14 z-10 border-r border-t border-nd-border-light bg-nd-inverse px-4 py-3 text-left uppercase"
                    scope="row"
                  >
                    {renderLabel(row)}
                  </th>
                  {detail ? (
                    <td className="border-t border-nd-border-light px-4 py-3">
                      {detail.render(row)}
                    </td>
                  ) : null}
                  {providers.map((provider) => (
                    <td
                      className="border-t border-nd-border-light px-3 py-3 text-center"
                      key={provider}
                    >
                      <CoverageMark
                        messages={messages}
                        value={row.coverage[provider] === true}
                      />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div
        aria-labelledby={titleId}
        className="relative divide-y divide-nd-border-light overflow-y-auto md:hidden"
        ref={cardScrollRef}
        role="region"
        style={{ maxHeight: cardMaxHeight }}
        tabIndex={0}
      >
        {filteredRows.map((row) => {
          const key = getRowKey(row);

          return (
            <article className="px-4 py-4" key={key}>
              <h3 className="m-0 flex items-baseline gap-2 font-brand-mono text-[12px] font-bold uppercase text-nd-high-em-text">
                <span className="text-[10px] text-nd-mid-em-text/60 tabular-nums">
                  {formatRowNumber(rowNumbers.get(key))}
                </span>
                {renderLabel(row)}
              </h3>
              {detail ? <div className="mt-1">{detail.render(row)}</div> : null}
              <dl className="mt-3 grid grid-cols-3 gap-x-4 gap-y-2">
                {providers.map((provider) => (
                  <div className="flex items-center gap-2" key={provider}>
                    <dt className="font-brand-mono text-[10px] font-bold uppercase text-nd-mid-em-text">
                      {provider}
                    </dt>
                    <dd className="m-0">
                      <CoverageMark
                        messages={messages}
                        value={row.coverage[provider] === true}
                      />
                    </dd>
                  </div>
                ))}
              </dl>
            </article>
          );
        })}
      </div>

      {filteredRows.length === 0 ? (
        <div
          className="border-t border-nd-border-light px-6 py-12 text-center font-brand-mono text-[12px] uppercase text-nd-mid-em-text"
          role={error ? "alert" : "status"}
        >
          {getEmptyMessage(t, messages, rows.length, isLoading, error)}
        </div>
      ) : null}
    </section>
  );
}

/**
 * Max height for a scroll box that shows its header plus the first
 * `visibleRowCount` items, measured from the rendered DOM so it follows
 * font and padding changes. Undefined (no cap) when nothing needs scrolling,
 * or while the box is hidden at this breakpoint and measures 0.
 */
function useFirstItemsHeight(
  containerRef: RefObject<HTMLElement | null>,
  headerSelector: string | null,
  itemSelector: string,
  items: readonly unknown[],
) {
  const [maxHeight, setMaxHeight] = useState<number>();

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const measure = () => {
      const header = headerSelector
        ? container.querySelector<HTMLElement>(headerSelector)
        : null;
      const firstItems = Array.from(
        container.querySelectorAll<HTMLElement>(itemSelector),
      ).slice(0, visibleRowCount);
      const height =
        (header?.offsetHeight ?? 0) +
        firstItems.reduce((total, item) => total + item.offsetHeight, 0);

      setMaxHeight(
        items.length > visibleRowCount && height > 0 ? height : undefined,
      );
    };

    measure();

    // Re-measure when the box appears at another breakpoint or fonts load.
    if (typeof ResizeObserver === "undefined") {
      return;
    }
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [containerRef, headerSelector, itemSelector, items]);

  return maxHeight;
}

function CoverageMark({
  messages,
  value,
}: {
  messages: CoverageTableMessages;
  value: boolean;
}) {
  const t = useTranslations("dataDashboard");

  return value ? (
    <span className="inline-flex items-center justify-center text-nd-highlight-green">
      <Check aria-hidden="true" className="h-4 w-4" />
      <span className="sr-only">{t(`${messages}.covered`)}</span>
    </span>
  ) : (
    <span className="inline-flex items-center justify-center text-red-400">
      <X aria-hidden="true" className="h-4 w-4" />
      <span className="sr-only">{t(`${messages}.notCovered`)}</span>
    </span>
  );
}

function getEmptyMessage(
  t: ReturnType<typeof useTranslations>,
  messages: CoverageTableMessages,
  rowCount: number,
  isLoading: boolean,
  error: Error | undefined,
) {
  if (rowCount > 0) {
    return t(`${messages}.noSearchResults`);
  }
  if (error) {
    return error.message;
  }
  return isLoading ? t(`${messages}.loading`) : t(`${messages}.noData`);
}

/**
 * The coverage columns to show for the dashboard's provider selection, out of
 * the providers the coverage response lists. A provider is hidden only when
 * the selector lists it and it's deselected; one the selector doesn't list
 * (or before its options load) stays visible, since there's no way to turn
 * it back on.
 */
export function getVisibleCoverageProviders(
  coverageProviders: readonly string[],
  selectedProviders: ReadonlySet<string>,
  availableProviders: readonly string[],
) {
  return coverageProviders.filter(
    (provider) =>
      !availableProviders.includes(provider) || selectedProviders.has(provider),
  );
}

// 1-based position of each row in the list as given (the API's order)
export function getCoverageRowNumbers<Row>(
  rows: readonly Row[],
  getRowKey: (row: Row) => string,
) {
  return new Map(rows.map((row, index) => [getRowKey(row), index + 1]));
}

export function formatRowNumber(rowNumber: number | undefined) {
  return rowNumber === undefined ? "" : String(rowNumber).padStart(2, "0");
}
