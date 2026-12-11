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

  return (
    <>
      {label.slice(0, splitAt)}
      <span className="whitespace-nowrap">
        {label.slice(splitAt)}
        <span className="group/hint relative ml-1.5 inline-flex align-[-0.125em]">
          <button
            type="button"
            aria-describedby={id}
            className="inline-flex rounded-full text-white/40 hover:text-white focus-visible:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60"
          >
            <InfoCircle aria-hidden="true" className="size-4" />
            <span className="sr-only">{t("whatThisMeans")}</span>
          </button>
          <span
            role="tooltip"
            id={id}
            className="pointer-events-none invisible absolute bottom-full left-0 z-20 mb-2 w-64 whitespace-normal rounded-md border border-white/10 bg-gray-900 px-3 py-2 text-left text-xs font-normal leading-5 text-gray-200 opacity-0 shadow-lg transition-opacity group-focus-within/hint:visible group-focus-within/hint:opacity-100 group-hover/hint:visible group-hover/hint:opacity-100"
          >
            {t(hint)}
          </span>
        </span>
      </span>
    </>
  );
}
