"use client";

import { useMemo } from "react";
import type { ValidatorEpochData } from "./validator-stats-data";
import { TimeSeriesChart, type ChartSeries } from "./time-series-chart";

const COLORS = [
  "#9945FF",
  "#14F195",
  "#00C2FF",
  "#FB8C00",
  "#E91E63",
  "#8BC34A",
  "#FF5722",
  "#03A9F4",
];

// Map epoch numbers → Date so TimeSeriesChart's scaleTime works.
// We treat each epoch as N days since the Unix epoch so points are evenly spaced.
const EPOCH_TO_DATE = (epoch: number) => new Date(epoch * 24 * 60 * 60 * 1000);
const DATE_TO_EPOCH = (date: Date) =>
  Math.round(date.getTime() / (24 * 60 * 60 * 1000));

const epochTickFormat = (date: Date) => String(DATE_TO_EPOCH(date));

type ValidatorDiversitySectionProps = {
  epochs: ValidatorEpochData[];
  isLoading?: boolean;
};

export function ValidatorDiversitySection({
  epochs,
  isLoading = false,
}: ValidatorDiversitySectionProps) {
  const sorted = useMemo(
    () => [...epochs].sort((a, b) => a.epoch - b.epoch),
    [epochs],
  );

  const clientNames = useMemo(() => {
    const names = new Set<string>();
    for (const e of sorted)
      for (const item of e.clientDiversity) names.add(item.name);
    return Array.from(names);
  }, [sorted]);

  const builderNames = useMemo(() => {
    const names = new Set<string>();
    for (const e of sorted)
      for (const item of e.blockDiversity) names.add(item.name);
    return Array.from(names);
  }, [sorted]);

  const clientSeries: ChartSeries[] = useMemo(
    () =>
      clientNames.map((name, i) => ({
        color: COLORS[i % COLORS.length] ?? "#9945FF",
        id: name,
        label: name,
        points: sorted.flatMap((e) => {
          const item = e.clientDiversity.find((d) => d.name === name);
          return item
            ? [{ date: EPOCH_TO_DATE(e.epoch), value: item.stakeWeight }]
            : [];
        }),
      })),
    [clientNames, sorted],
  );

  const builderSeries: ChartSeries[] = useMemo(
    () =>
      builderNames.map((name, i) => ({
        color: COLORS[i % COLORS.length] ?? "#9945FF",
        id: name,
        label: name,
        points: sorted.flatMap((e) => {
          const item = e.blockDiversity.find((d) => d.name === name);
          return item
            ? [{ date: EPOCH_TO_DATE(e.epoch), value: item.stakeWeight }]
            : [];
        }),
      })),
    [builderNames, sorted],
  );

  return (
    <section className="border-x border-b border-nd-border-light">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        <DiversityPanel
          isLoading={isLoading}
          series={clientSeries}
          title="Client Diversity"
        />
        <DiversityPanel
          className="border-t lg:border-t-0 lg:border-l border-nd-border-light"
          isLoading={isLoading}
          series={builderSeries}
          title="Block Diversity"
        />
      </div>
    </section>
  );
}

function DiversityPanel({
  className = "",
  isLoading,
  series,
  title,
}: {
  className?: string;
  isLoading: boolean;
  series: ChartSeries[];
  title: string;
}) {
  return (
    <article
      className={`group relative p-3 md:p-6 xl:p-8 flex flex-col gap-4 md:gap-5 ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex flex-col gap-0.5">
          <h3 className="m-0 text-[20px] xl:text-[24px] leading-[1.25] font-medium tracking-normal">
            {title}
          </h3>
          <p className="m-0 font-brand-mono text-[10px] leading-[1.42] font-bold uppercase text-nd-mid-em-text/40">
            Powered by validators.app
          </p>
        </div>
        <span className="font-brand-mono text-[12px] leading-[1.42] font-bold uppercase text-nd-mid-em-text shrink-0">
          Stake %
        </span>
      </div>

      {isLoading ? (
        <div
          className="rounded bg-nd-border-light/50 animate-pulse"
          style={{ height: 320 }}
        />
      ) : (
        <TimeSeriesChart
          interactiveLegend={false}
          series={series}
          tooltipDateFormat={epochTickFormat}
          valueLabel="Percent"
          xTickFormat={epochTickFormat}
          zoomOutYAxis
        />
      )}
    </article>
  );
}
