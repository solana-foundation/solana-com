"use client";

import * as Popover from "@radix-ui/react-popover";
import { InfoCircle } from "@boxicons/react/InfoCircle";
import { QUANTUM_SOURCES, type QuantumSourceId } from "@/data/quantum";
import { SmartLink, focusRingClass, formatDate } from "./quantum-shared";

/** An info button that opens the list of sources behind a claim. */
export function SourceLinks({
  ids,
  className = "",
}: {
  ids: readonly QuantumSourceId[];
  className?: string;
}) {
  if (!ids.length) return null;
  const label = ids.length > 1 ? "Sources" : "Source";
  return (
    <Popover.Root>
      <Popover.Trigger
        className={`inline-flex min-h-6 cursor-pointer items-center gap-1.5 self-start rounded border-0 bg-transparent p-0 text-xs text-nd-mid-em-text transition-colors hover:text-white data-[state=open]:text-white ${focusRingClass} ${className}`}
      >
        <InfoCircle className="size-4 shrink-0" aria-hidden="true" />
        {label}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          align="start"
          sideOffset={8}
          collisionPadding={16}
          className="z-50 w-[340px] max-w-[calc(100vw-32px)] rounded-xl border border-nd-border-prominent bg-[#16151c] p-4 font-brand shadow-[0_16px_48px_rgba(0,0,0,0.6)]"
        >
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {ids.map((id) => {
              const source = QUANTUM_SOURCES[id];
              return (
                <li key={id} className="flex flex-col gap-0.5">
                  <SmartLink
                    href={source.url}
                    className={`rounded text-sm font-medium leading-snug text-white underline decoration-nd-border-hovered underline-offset-4 transition-colors hover:text-nd-highlight-lavendar hover:decoration-nd-highlight-lavendar ${focusRingClass}`}
                  >
                    {source.title}
                  </SmartLink>
                  <span className="text-xs leading-relaxed text-nd-mid-em-text">
                    {source.publisher}
                    {"published" in source &&
                      `, ${formatDate(source.published)}`}
                  </span>
                </li>
              );
            })}
          </ul>
          <Popover.Arrow className="fill-[#16151c]" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
