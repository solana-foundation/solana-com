"use client";

import { useId } from "react";
import { useTranslations } from "next-intl";
import { InfoCircle } from "@boxicons/react/InfoCircle";
import type { KeyFactHint } from "@/lib/upgrades/key-facts";

/**
 * A key-facts label with an info button. The explanation shows on hover and
 * on focus, so it also opens with the keyboard and with a tap on mobile.
 */
export function KeyFactLabel({
  label,
  hint,
}: {
  label: string;
  hint: KeyFactHint;
}) {
  const t = useTranslations("upgrades.keyFacts");
  const id = useId();
  // Keep the icon on the line of the label's last word when the label wraps.
  const splitAt = label.lastIndexOf(" ") + 1;

  // The tooltip hangs below the label from its left edge, not from the icon:
  // the table's scroll wrapper clips anything above it or past its sides.
  return (
    <span className="group/hint relative inline-block">
      {label.slice(0, splitAt)}
      <span className="whitespace-nowrap">
        {label.slice(splitAt)}
        <button
          type="button"
          aria-describedby={id}
          className="ml-1.5 inline-flex rounded-full align-[-0.125em] text-white/40 hover:text-white focus-visible:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60"
        >
          <InfoCircle aria-hidden="true" className="size-4" />
          <span className="sr-only">{t("whatThisMeans")}</span>
        </button>
      </span>
      <span
        role="tooltip"
        id={id}
        className="pointer-events-none invisible absolute top-full left-0 z-20 mt-2 w-64 max-w-[calc(100vw-4rem)] whitespace-normal rounded-md border border-white/10 bg-gray-900 px-3 py-2 text-left text-xs font-normal leading-5 text-gray-200 opacity-0 shadow-lg transition-opacity group-focus-within/hint:visible group-focus-within/hint:opacity-100 group-hover/hint:visible group-hover/hint:opacity-100"
      >
        {t(hint)}
      </span>
    </span>
  );
}
