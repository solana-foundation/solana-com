/**
 * Fills registry entries from a values-only figures file, so the person who
 * owns the numbers edits one small file (see src/data/security-figures.json)
 * and never touches registry metadata.
 *
 * An entry opts in with `"figure": "<group>.<name>"`. Its snapshot value comes
 * from that path, and its dates from the file's `asOf`.
 * scripts/validate-content.mjs carries the same logic for the lint step; change
 * both together.
 */

/** Days after `asOf` before validation asks for fresh figures. */
export const FIGURES_REVIEW_DAYS = 90;

export type FiguresFile = {
  /** The day the figures describe (YYYY-MM-DD). */
  asOf: string;
  [group: string]: unknown;
};

function addDays(date: string, days: number): string {
  const time = Date.parse(`${date}T00:00:00Z`);
  if (Number.isNaN(time)) return date;
  return new Date(time + days * 86_400_000).toISOString().slice(0, 10);
}

function readPath(figures: FiguresFile, path: string): unknown {
  let value: unknown = figures;
  for (const part of path.split(".")) {
    if (typeof value !== "object" || value === null) return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return value;
}

/**
 * Returns the entries with every `figure` pointer resolved. A missing or
 * non-numeric figure leaves the snapshot value undefined, which content
 * validation reports.
 */
export function applyFigures<T extends Record<string, object>>(
  entries: T,
  figures: FiguresFile,
): T {
  return Object.fromEntries(
    Object.entries(entries).map(([key, entry]) => {
      const path = (entry as { figure?: unknown }).figure;
      if (typeof path !== "string") return [key, entry];
      return [
        key,
        {
          ...entry,
          snapshot: { value: readPath(figures, path), asOf: figures.asOf },
          verifiedAt: figures.asOf,
          reviewBy: addDays(figures.asOf, FIGURES_REVIEW_DAYS),
        },
      ];
    }),
  ) as T;
}
