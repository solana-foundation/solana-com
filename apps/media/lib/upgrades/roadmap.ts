import "server-only";
import { reader } from "@/lib/reader";
import { safeHref } from "@/lib/mdx-security";
import type { UpgradeListItem } from "@/lib/upgrades/group-by-release";

function toStringValue(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Roadmap items are planned changes that have no upgrade article yet. They
 * join the /upgrades listing as rows without a page: the subtitle carries the
 * SIMD number and the row links out to the proposal.
 */
export async function getRoadmapItems(): Promise<UpgradeListItem[]> {
  const slugs = await reader.collections.roadmap.list();
  const items = await Promise.all(
    slugs.map(async (slug: string): Promise<UpgradeListItem | null> => {
      const entry = (await reader.collections.roadmap.read(slug)) as Record<
        string,
        unknown
      > | null;
      const release = toStringValue(entry?.release);

      if (!entry || !release) {
        return null;
      }

      return {
        slug: `roadmap-${slug}`,
        title: toStringValue(entry.title) || slug,
        description: "",
        subtitle: toStringValue(entry.simd),
        publishedAt: null,
        stage: "planned",
        metrics: [],
        release,
        order: typeof entry.order === "number" ? entry.order : null,
        phases: [],
        wip: true,
        externalUrl: safeHref(toStringValue(entry.url) || null) ?? null,
      };
    }),
  );

  return items.filter((item): item is UpgradeListItem => item !== null);
}
