"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

type Day = { id: string; tab: string; panel: ReactNode };

/**
 * The program's heading row and day tabs. Every day's panel is in the HTML;
 * the tabs only hide the others, so a day's blocks are built the first time it
 * is shown (`Build` starts when it comes into view). Without script the tabs
 * are hidden and the days stack (see NO_SCRIPT_CSS in the layout).
 */
export function ProgramTabs({
  heading,
  label,
  days,
}: {
  heading: ReactNode;
  label: string;
  days: Day[];
}) {
  const [active, setActive] = useState(days[0]?.id);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step =
      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const current = days.findIndex((day) => day.id === active);
    const next = (current + step + days.length) % days.length;
    setActive(days[next]?.id);
    tabs.current[next]?.focus();
  };

  return (
    <>
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        {heading}
        <div
          role="tablist"
          aria-label={label}
          data-bldr-tabs
          onKeyDown={onKeyDown}
          className="flex gap-[6px]"
        >
          {days.map((day, i) => {
            const selected = day.id === active;
            return (
              <button
                key={day.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`program-tab-${day.id}`}
                aria-selected={selected}
                aria-controls={`program-day-${day.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(day.id)}
                className={`h-10 whitespace-nowrap border px-4 text-[14px] font-normal leading-none tracking-[-0.4px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bldr-purple ${
                  selected
                    ? "border-ink bg-ink text-surface"
                    : "border-ink/20 text-ink/65 hover:border-ink/60 hover:text-ink"
                }`}
              >
                {day.tab}
              </button>
            );
          })}
        </div>
      </div>

      {days.map((day) => (
        <div
          key={day.id}
          role="tabpanel"
          // The panels hold text only, so the panel itself takes focus after
          // the tabs.
          tabIndex={0}
          id={`program-day-${day.id}`}
          aria-labelledby={`program-tab-${day.id}`}
          data-bldr-day
          hidden={day.id !== active}
          className="mt-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bldr-purple md:mt-16 xl:mt-[72px]"
        >
          {day.panel}
        </div>
      ))}
    </>
  );
}
