import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it, vi } from "vitest";

it("includes podcasts with the default active status in the sitemap", async () => {
  const repoRoot = fs.mkdtempSync(path.join(os.tmpdir(), "media-sitemap-"));
  const podcasts = path.join(repoRoot, "apps", "media", "content", "podcasts");

  try {
    fs.mkdirSync(podcasts, { recursive: true });
    fs.writeFileSync(
      path.join(podcasts, "legacy.mdx"),
      "---\ntitle: Legacy\n---\n",
    );
    fs.writeFileSync(
      path.join(podcasts, "archived.yaml"),
      "status: archived\n",
    );
    fs.writeFileSync(
      path.join(podcasts, "upcoming.yaml"),
      "status: coming-soon\n",
    );

    vi.doMock(
      "../../../../../packages/sitemap/src/constants",
      async (importOriginal) => ({
        ...(await importOriginal<
          typeof import("../../../../../packages/sitemap/src/constants")
        >()),
        repoRoot,
      }),
    );
    const { mediaRoutes } =
      await import("@solana-foundation/solana-com-sitemap");
    const urls = (await mediaRoutes()).map(({ url }) => url);

    expect(urls).toContain("https://solana.com/podcasts/legacy");
    expect(urls).toContain("https://solana.com/podcasts/archived");
    expect(urls).not.toContain("https://solana.com/podcasts/upcoming");
  } finally {
    fs.rmSync(repoRoot, { recursive: true, force: true });
  }
});
