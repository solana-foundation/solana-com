import { safeHref } from "@/lib/mdx-security";
import type { UpgradeSimd } from "@/lib/upgrades/group-by-release";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function toStringValue(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Reads a Keystatic SIMD list, dropping entries without a number or title. */
export function normalizeSimds(value: unknown): UpgradeSimd[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item): UpgradeSimd | null => {
      if (!isRecord(item)) {
        return null;
      }

      const number = toStringValue(item.number);
      const title = toStringValue(item.title);
      if (!number || !title) {
        return null;
      }

      return {
        number,
        title,
        url: safeHref(toStringValue(item.url) || null) ?? null,
      };
    })
    .filter((simd): simd is UpgradeSimd => simd !== null);
}
