import { describe, expect, it } from "vitest";
import {
  ACCELERATE_APP_URL,
  BREAKPOINT_APP_URL,
  BUILDER_APP_URL,
  DOCS_APP_URL,
  MEDIA_APP_URL,
  templatesAppUrl,
} from "@@/apps-urls";
import rewritesAndRedirects from "@@/rewrites-redirects";

const beforeFiles = rewritesAndRedirects.rewrites.beforeFiles;

function expectBeforeFileRewrite(
  source: string,
  destination: string,
  extra?: Record<string, unknown>,
) {
  expect(beforeFiles).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        source,
        destination,
        locale: false,
        ...extra,
      }),
    ]),
  );
}

function expectSourceIndex(source: string) {
  const index = beforeFiles.findIndex((rewrite) => rewrite.source === source);

  expect(index).toBeGreaterThanOrEqual(0);

  return index;
}

describe("Cross-app rewrites", () => {
  it("proxies app-owned route namespaces to their owning deployments", () => {
    expectBeforeFileRewrite("/news", `${MEDIA_APP_URL}/news`);
    expectBeforeFileRewrite("/changelog", `${MEDIA_APP_URL}/changelog`);
    expectBeforeFileRewrite(
      "/changelog/:path*",
      `${MEDIA_APP_URL}/changelog/:path*`,
    );
    expectBeforeFileRewrite(
      "/:locale/changelog/:path*",
      `${MEDIA_APP_URL}/:locale/changelog/:path*`,
    );
    expectBeforeFileRewrite(
      "/:locale/changelog",
      `${MEDIA_APP_URL}/:locale/changelog`,
    );
    expectBeforeFileRewrite(
      "/podcasts/:path*",
      `${MEDIA_APP_URL}/podcasts/:path*`,
    );
    expectBeforeFileRewrite("/docs/:path*", `${DOCS_APP_URL}/docs/:path*`);
    expectBeforeFileRewrite(
      "/api/ask/:path*",
      `${DOCS_APP_URL}/api/ask/:path*`,
    );
    expectBeforeFileRewrite(
      "/developers/cookbook/:path*",
      `${DOCS_APP_URL}/developers/cookbook/:path*`,
    );
    expectBeforeFileRewrite(
      "/developers/templates/:path*",
      `${templatesAppUrl}/developers/templates/:path*`,
    );
    expectBeforeFileRewrite(
      "/accelerate/:path*",
      `${ACCELERATE_APP_URL}/accelerate/:path*`,
    );
    expectBeforeFileRewrite(
      "/breakpoint/:path*",
      `${BREAKPOINT_APP_URL}/breakpoint/:path*`,
    );
    expectBeforeFileRewrite(
      "/builder/:path*",
      `${BUILDER_APP_URL}/builder/:path*`,
    );

    expect(beforeFiles.some(({ source }) => source.startsWith("/learn"))).toBe(
      false,
    );
  });

  it("proxies every docs-app path to the same path on the docs app", () => {
    for (const source of [
      "/docs-assets/:path+",
      "/opengraph/:path+",
      "/llms.txt",
      "/llms-full.txt",
      "/api/demo/:path+",
      "/api/devnet-airdrop",
      "/api/slot-time/tip",
      "/api/docs-search",
      ...["", "/:locale"].flatMap((prefix) =>
        [
          "/docs",
          "/docs/:path*.md",
          "/docs/:path*",
          "/developers",
          "/developers/:path*.md",
          "/developers/docs",
          "/developers/docs/:path*",
          "/developers/cookbook",
          "/developers/cookbook/:path*",
          "/developers/guides",
          "/developers/guides/:path*",
          "/developers/bootcamp",
          "/developers/bootcamp/:path*",
        ].map((path) => `${prefix}${path}`),
      ),
      "/docs.md",
    ]) {
      expectBeforeFileRewrite(source, `${DOCS_APP_URL}${source}`);
    }
  });

  it("keeps templates rewrites before generic developer docs rewrites", () => {
    expect(expectSourceIndex("/developers/templates")).toBeLessThan(
      expectSourceIndex("/developers"),
    );
    expect(expectSourceIndex("/developers/templates/:path*")).toBeLessThan(
      expectSourceIndex("/developers/:path*.md"),
    );
    expect(expectSourceIndex("/developers/templates/:path*")).toBeLessThan(
      expectSourceIndex("/developers/cookbook/:path*"),
    );
  });

  it("keeps specific Accelerate asset rewrites before the generic fallback", () => {
    expect(expectSourceIndex("/accelerate-assets/_next/:path+")).toBeLessThan(
      expectSourceIndex("/accelerate-assets/:path+"),
    );
    expect(expectSourceIndex("/accelerate-assets/images/:path+")).toBeLessThan(
      expectSourceIndex("/accelerate-assets/:path+"),
    );
  });

  it("proxies deployed app asset prefixes through the main site", () => {
    expectBeforeFileRewrite(
      "/breakpoint-assets/:path+",
      `${BREAKPOINT_APP_URL}/breakpoint-assets/:path+`,
    );
    expectBeforeFileRewrite(
      "/builder-assets/:path+",
      `${BUILDER_APP_URL}/builder-assets/:path+`,
    );
    expectBeforeFileRewrite(
      "/media-assets/:path+",
      `${MEDIA_APP_URL}/media-assets/:path+`,
    );
    expectBeforeFileRewrite(
      "/templates-assets/:path+",
      `${templatesAppUrl}/templates-assets/:path+`,
    );
    expectBeforeFileRewrite(
      "/accelerate-assets/_next/:path+",
      `${ACCELERATE_APP_URL}/_next/:path+`,
    );
    expectBeforeFileRewrite(
      "/docs-assets/:path+",
      `${DOCS_APP_URL}/docs-assets/:path+`,
    );
  });

  it("proxies media upload images to the media app image optimizer", () => {
    expectBeforeFileRewrite(
      "/_next/image",
      `${MEDIA_APP_URL}/media-assets/_next/image`,
      {
        has: [{ type: "query", key: "url", value: "/uploads/(.*)" }],
      },
    );
    expectBeforeFileRewrite(
      "/uploads/:path+",
      `${MEDIA_APP_URL}/media-assets/uploads/:path+`,
    );
  });

  it("proxies APIs owned by the media app", () => {
    expectBeforeFileRewrite(
      "/api/developer-updates/latest",
      `${MEDIA_APP_URL}/api/developer-updates/latest`,
    );
    expectBeforeFileRewrite(
      "/api/changelog/:path*",
      `${MEDIA_APP_URL}/api/changelog/:path*`,
    );
    expectBeforeFileRewrite(
      "/api/posts/:path*",
      `${MEDIA_APP_URL}/api/posts/:path*`,
    );
  });
});
