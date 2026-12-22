"use client";

import { motion } from "motion/react";
import * as Popover from "@radix-ui/react-popover";
import { Check } from "@boxicons/react/Check";
import { ChevronDown } from "@boxicons/react/ChevronDown";
import { LoaderLines as Loader2 } from "@boxicons/react/LoaderLines";
import { useEffect, useRef } from "react";
import { useTranslations } from "@workspace/i18n/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { cn } from "@/app/components/utils";
import {
  defaultRpcRegion,
  getRpcRegionOptions,
  rangeOptions,
  rpcInfraOptions,
  rpcMethodOptions,
  rpcTimeframeOptions,
  type DashboardTab,
  type ProviderName,
  type RpcLatencyInfra,
  type RpcLatencyFiltersResponse,
  type RpcLatencyMethod,
  type RpcRegionSelection,
  type RpcTimeframe,
} from "./data-config";
import {
  tabIcons,
  tabIndicatorSpring,
  tabOptions,
} from "./dashboard-constants";
import {
  getProviderColor,
  hasAllProvidersSelected,
  toggleProvider,
} from "./dashboard-providers";
import type { QueryUpdates } from "./dashboard-types";
import {
  getRangeBounds,
  getRangeDates,
  getUtcToday,
  isIsoDate,
  type DashboardRange,
  type DateBounds,
} from "./date-range";
import { grpcTimeframeOptions } from "./grpc-config";

const customRangeValue = "custom";

export function DashboardControls({
  activeTab,
  availableProviders,
  defaultOffProviders,
  isRefreshing,
  onUpdateQuery,
  range,
  rpcInfra,
  rpcMethod,
  rpcRegion,
  rpcRegionsByInfra,
  rpcTimeframe,
  selectedProviders,
  showProviderControls,
  showRangeControl,
  showRpcFilterControls,
  showTimeframeControl,
}: {
  activeTab: DashboardTab;
  availableProviders: ProviderName[];
  /** This tab's off-by-default providers, listed under Others. */
  defaultOffProviders: ProviderName[];
  isRefreshing: boolean;
  onUpdateQuery: (_updates: QueryUpdates) => void;
  range: DashboardRange;
  rpcInfra: RpcLatencyInfra;
  rpcMethod: RpcLatencyMethod;
  rpcRegion: RpcRegionSelection;
  rpcRegionsByInfra: RpcLatencyFiltersResponse["regionsByInfra"];
  rpcTimeframe: RpcTimeframe;
  selectedProviders: Set<ProviderName>;
  showProviderControls: boolean;
  showRangeControl: boolean;
  showRpcFilterControls: boolean;
  showTimeframeControl: boolean;
}) {
  const t = useTranslations("dataDashboard");
  const showCustomRange = showRangeControl && range.kind === "custom";

  return (
    <div className="px-4 md:px-8 xl:px-10 py-2 grid gap-2">
      <div className="flex min-w-0 flex-col gap-2 md:flex-row md:items-center md:gap-x-3">
        <div className="relative -mx-1 min-w-0 md:mx-0">
          <div className="flex items-center overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:px-0">
            <TabSwitcher
              activeTab={activeTab}
              onChange={(value) => onUpdateQuery({ tab: value })}
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-nd-inverse to-transparent md:hidden"
          />
        </div>
        {showRangeControl ? (
          <>
            <Separator />
            <div className="-mx-1 flex items-center overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:px-0">
              <InlineControl<number | typeof customRangeValue>
                ariaLabel={t("controls.rangeAriaLabel")}
                options={[
                  ...rangeOptions,
                  {
                    label: t("controls.customRange"),
                    value: customRangeValue,
                  },
                ]}
                value={range.kind === "custom" ? customRangeValue : range.days}
                onChange={(value) => {
                  if (value !== customRangeValue) {
                    onUpdateQuery({ days: value });
                  } else if (range.kind !== "custom") {
                    // Start from the dates the current preset already shows.
                    onUpdateQuery({
                      range: getRangeDates(range, getUtcToday()),
                    });
                  }
                }}
              />
            </div>
          </>
        ) : null}
        {showTimeframeControl ? (
          <>
            <Separator />
            <div className="flex flex-wrap items-center gap-2">
              <FilterSelect
                ariaLabel={t("controls.rpcTimeframeAriaLabel")}
                label={t("controls.rpcTimeframeLabel")}
                options={
                  activeTab === "grpc"
                    ? grpcTimeframeOptions
                    : rpcTimeframeOptions
                }
                value={rpcTimeframe}
                onChange={(value) => onUpdateQuery({ timeframe: value })}
              />
            </div>
          </>
        ) : null}
        {showRpcFilterControls ? (
          <>
            <Separator />
            <div className="flex flex-wrap items-center gap-2">
              <FilterSelect
                ariaLabel={t("controls.rpcRegionAriaLabel")}
                label={t("controls.rpcRegionLabel")}
                options={[
                  {
                    label: t("controls.grpcAllRegions"),
                    value: defaultRpcRegion,
                  },
                  ...getRpcRegionOptions(rpcInfra, rpcRegionsByInfra),
                ]}
                value={rpcRegion}
                onChange={(value) => onUpdateQuery({ region: value })}
              />
              <FilterSelect
                ariaLabel={t("controls.rpcInfraAriaLabel")}
                label={t("controls.rpcInfraLabel")}
                options={rpcInfraOptions}
                value={rpcInfra}
                onChange={(value) => {
                  const nextRegionOptions = getRpcRegionOptions(
                    value,
                    rpcRegionsByInfra,
                  );
                  const nextRegion = nextRegionOptions.some(
                    (option) => option.value === rpcRegion,
                  )
                    ? rpcRegion
                    : defaultRpcRegion;

                  onUpdateQuery({ infra: value, region: nextRegion });
                }}
              />
              <FilterSelect
                ariaLabel={t("controls.rpcMethodAriaLabel")}
                label={t("controls.rpcMethodLabel")}
                options={rpcMethodOptions}
                value={rpcMethod}
                onChange={(value) => onUpdateQuery({ method: value })}
              />
            </div>
          </>
        ) : null}
        {isRefreshing ? <RefreshingIndicator /> : null}
      </div>

      {showCustomRange ||
      (showProviderControls && availableProviders.length > 0) ? (
        <div className="flex min-w-0 flex-col gap-2 md:flex-row md:items-center md:gap-x-4">
          {showCustomRange ? (
            // Second row, so the From/To fields don't crowd the tabs.
            <CustomRangeInputs
              range={{ from: range.from, to: range.to }}
              onChange={(nextRange) => onUpdateQuery({ range: nextRange })}
            />
          ) : null}
          {showProviderControls && availableProviders.length > 0 ? (
            <ProviderControls
              availableProviders={availableProviders}
              defaultOffProviders={defaultOffProviders}
              selectedProviders={selectedProviders}
              onChange={(nextProviders) =>
                onUpdateQuery({ providers: nextProviders })
              }
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function RefreshingIndicator() {
  const t = useTranslations("dataDashboard");

  return (
    <div
      aria-live="polite"
      className="hidden shrink-0 items-center gap-2 font-brand-mono text-[11px] leading-[1.42] font-bold uppercase text-nd-mid-em-text md:ml-auto md:inline-flex"
      role="status"
    >
      <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
      <span>{t("loading.refreshing")}</span>
    </div>
  );
}

function TabSwitcher({
  activeTab,
  onChange,
}: {
  activeTab: DashboardTab;
  onChange: (_value: DashboardTab) => void;
}) {
  const t = useTranslations("dataDashboard");
  const activeTabRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    activeTabRef.current?.scrollIntoView({
      block: "nearest",
      inline: "center",
    });
  }, [activeTab]);

  return (
    <div
      aria-label={t("controls.tabsAriaLabel")}
      className="flex shrink-0 items-center"
      role="tablist"
    >
      {tabOptions.map((option) => {
        const Icon = tabIcons[option.value];
        const isActive = option.value === activeTab;

        return (
          <button
            aria-selected={isActive}
            className={cn(
              "group relative flex shrink-0 items-center gap-2 px-3 py-2.5 font-brand-mono text-[12px] leading-none font-bold uppercase tracking-wide transition-colors",
              "focus-visible:outline-none focus-visible:text-nd-high-em-text",
              isActive
                ? "text-nd-high-em-text"
                : "text-nd-mid-em-text/60 hover:text-nd-high-em-text",
            )}
            key={option.value}
            onClick={() => onChange(option.value)}
            ref={isActive ? activeTabRef : undefined}
            role="tab"
            type="button"
          >
            <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            {t(option.labelKey)}
            {isActive ? (
              <motion.span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-px bg-nd-high-em-text"
                layoutId="dataTabUnderline"
                transition={tabIndicatorSpring}
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

function Separator() {
  return (
    <span
      aria-hidden="true"
      className="hidden h-3 w-px shrink-0 bg-nd-border-prominent md:inline-block"
    />
  );
}

const outlinedButtonClassName =
  "shrink-0 border border-nd-border-prominent px-2.5 py-1 font-brand-mono text-[11px] leading-[1.42] font-bold uppercase text-nd-mid-em-text transition-colors hover:bg-nd-border-light/20 hover:text-nd-high-em-text";

function ProviderControls({
  availableProviders,
  defaultOffProviders,
  onChange,
  selectedProviders,
}: {
  availableProviders: ProviderName[];
  defaultOffProviders: ProviderName[];
  onChange: (_providers: Set<ProviderName>) => void;
  selectedProviders: Set<ProviderName>;
}) {
  const t = useTranslations("dataDashboard");
  const defaultOffSet = new Set(defaultOffProviders);
  const mainProviders = availableProviders.filter(
    (provider) => !defaultOffSet.has(provider),
  );
  // Select all covers the main row only; Others are added one by one.
  const allProvidersSelected = hasAllProvidersSelected(
    selectedProviders,
    mainProviders,
  );
  const selectedOtherProviders = defaultOffProviders.filter((provider) =>
    selectedProviders.has(provider),
  );

  return (
    <div className="-mx-1 flex items-center gap-x-3 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <span className="shrink-0 font-brand-mono text-[11px] leading-[1.42] font-bold uppercase text-nd-mid-em-text/70">
        {t("controls.providersLabel")}
      </span>
      {mainProviders.map((provider) => (
        <ProviderToggle
          active={selectedProviders.has(provider)}
          color={getProviderColor(provider)}
          key={provider}
          label={provider}
          onClick={() => onChange(toggleProvider(selectedProviders, provider))}
        />
      ))}
      {defaultOffProviders.length > 0 ? (
        <OtherProvidersMenu
          providers={defaultOffProviders}
          selectedProviders={selectedProviders}
          onToggle={(provider) =>
            onChange(toggleProvider(selectedProviders, provider))
          }
        />
      ) : null}
      <button
        className={outlinedButtonClassName}
        onClick={() =>
          onChange(
            allProvidersSelected
              ? new Set<ProviderName>()
              : new Set([...mainProviders, ...selectedOtherProviders]),
          )
        }
        type="button"
      >
        {allProvidersSelected ? t("legend.deselectAll") : t("legend.selectAll")}
      </button>
    </div>
  );
}

function OtherProvidersMenu({
  onToggle,
  providers,
  selectedProviders,
}: {
  onToggle: (_provider: ProviderName) => void;
  providers: ProviderName[];
  selectedProviders: Set<ProviderName>;
}) {
  const t = useTranslations("dataDashboard");
  const selectedCount = providers.filter((provider) =>
    selectedProviders.has(provider),
  ).length;

  return (
    <Popover.Root>
      <Popover.Trigger
        className={cn(
          outlinedButtonClassName,
          "inline-flex items-center gap-1 data-[state=open]:bg-nd-border-light/20 data-[state=open]:text-nd-high-em-text",
          selectedCount > 0 && "text-nd-high-em-text",
        )}
        type="button"
      >
        {t("controls.otherProviders")}
        {selectedCount > 0 ? ` (${selectedCount})` : null}
        <ChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          aria-label={t("controls.otherProvidersAriaLabel")}
          className="z-50 min-w-[180px] border border-nd-border-prominent bg-[#1D1D20] py-1 text-nd-high-em-text shadow-md"
          collisionPadding={16}
          sideOffset={6}
        >
          {providers.map((provider) => {
            const isSelected = selectedProviders.has(provider);
            const color = getProviderColor(provider);

            return (
              <button
                aria-checked={isSelected}
                className={cn(
                  "flex w-full items-center gap-2 px-2.5 py-1.5 text-left font-brand-mono text-[11px] leading-[1.42] font-bold uppercase transition-colors hover:bg-white/10 focus:bg-white/10 focus:outline-none",
                  isSelected
                    ? "text-nd-high-em-text"
                    : "text-nd-mid-em-text hover:text-nd-high-em-text",
                )}
                key={provider}
                onClick={() => onToggle(provider)}
                role="checkbox"
                type="button"
              >
                <Check
                  aria-hidden="true"
                  className={cn(
                    "h-3.5 w-3.5 shrink-0",
                    isSelected ? "opacity-100" : "opacity-0",
                  )}
                />
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0"
                  style={{
                    backgroundColor: isSelected ? color : `${color}40`,
                  }}
                />
                {provider}
              </button>
            );
          })}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function CustomRangeInputs({
  onChange,
  range,
}: {
  onChange: (_range: DateBounds) => void;
  range: DateBounds;
}) {
  const t = useTranslations("dataDashboard");
  const bounds = getRangeBounds(getUtcToday());

  const updateDate = (key: keyof DateBounds, value: string) => {
    // Ignore half-typed or cleared dates; the URL keeps the last valid range.
    if (!isIsoDate(value)) {
      return;
    }

    const next = { ...range, [key]: value };

    onChange(next.from <= next.to ? next : { from: next.to, to: next.from });
  };

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <DateInput
        bounds={bounds}
        label={t("controls.customFrom")}
        onChange={(value) => updateDate("from", value)}
        value={range.from}
      />
      <DateInput
        bounds={bounds}
        label={t("controls.customTo")}
        onChange={(value) => updateDate("to", value)}
        value={range.to}
      />
    </div>
  );
}

function DateInput({
  bounds,
  label,
  onChange,
  value,
}: {
  bounds: DateBounds;
  label: string;
  onChange: (_value: string) => void;
  value: string;
}) {
  return (
    <label className="inline-flex shrink-0 items-center gap-1.5">
      <span className="font-brand-mono text-[11px] leading-[1.42] font-bold uppercase text-nd-mid-em-text/70">
        {label}
      </span>
      <input
        className="border border-nd-border-prominent bg-transparent px-2 py-0.5 font-brand-mono text-[11px] leading-[1.42] font-bold text-nd-high-em-text [color-scheme:dark] transition-colors hover:bg-nd-border-light/20 focus:outline-none focus:ring-1 focus:ring-nd-primary"
        max={bounds.to}
        min={bounds.from}
        onChange={(event) => onChange(event.target.value)}
        type="date"
        value={value}
      />
    </label>
  );
}

function InlineControl<T extends string | number>({
  ariaLabel,
  onChange,
  options,
  value,
}: {
  ariaLabel: string;
  onChange: (_value: T) => void;
  options: readonly { label: string; value: T }[];
  value: T;
}) {
  return (
    <div
      aria-label={ariaLabel}
      className="inline-flex shrink-0 items-center gap-1.5"
      role="group"
    >
      {options.map((option) => (
        <button
          aria-pressed={option.value === value}
          className={cn(
            "border px-2.5 py-1 font-brand-mono text-[11px] leading-[1.42] font-bold uppercase transition-colors",
            option.value === value
              ? "border-nd-primary bg-nd-border-light/20 text-nd-high-em-text"
              : "border-nd-border-prominent text-nd-mid-em-text hover:bg-nd-border-light/20 hover:text-nd-high-em-text",
          )}
          key={option.value}
          onClick={() => onChange(option.value)}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function FilterSelect<T extends string>({
  ariaLabel,
  label,
  onChange,
  options,
  value,
}: {
  ariaLabel: string;
  label: string;
  onChange: (_value: T) => void;
  options: readonly { label: string; value: T }[];
  value: T;
}) {
  return (
    <Select
      value={value}
      onValueChange={(nextValue) => onChange(nextValue as T)}
    >
      <SelectTrigger
        aria-label={ariaLabel}
        className="h-auto w-auto shrink-0 gap-1.5 rounded-none border-nd-border-prominent bg-transparent px-2.5 py-1 font-brand-mono text-[11px] leading-[1.42] font-bold text-nd-high-em-text ring-offset-0 transition-colors hover:bg-nd-border-light/20 focus:ring-1 focus:ring-nd-primary focus:ring-offset-0 [&>svg]:h-3.5 [&>svg]:w-3.5"
      >
        <span className="text-nd-mid-em-text/70">{label}</span>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="rounded-none border-nd-border-prominent bg-[#1D1D20] text-nd-high-em-text">
        {options.map((option) => (
          <SelectItem
            className="rounded-none py-1.5 font-brand-mono text-[11px] leading-[1.42] font-bold text-nd-mid-em-text focus:bg-white/10 focus:text-nd-high-em-text data-[state=checked]:text-nd-high-em-text"
            key={option.value}
            value={option.value}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function ProviderToggle({
  active,
  color,
  label,
  onClick,
}: {
  active: boolean;
  color?: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-pressed={active}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 px-1.5 py-1 font-brand-mono text-[11px] leading-[1.42] font-bold uppercase transition-colors",
        active
          ? "text-nd-high-em-text"
          : "text-nd-mid-em-text/60 hover:text-nd-high-em-text",
      )}
      onClick={onClick}
      type="button"
    >
      {color ? (
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5"
          style={{ backgroundColor: active ? color : `${color}40` }}
        />
      ) : null}
      {label}
    </button>
  );
}
