import { describe, expect, it } from "vitest";
import { QUANTUM_READINESS_URL } from "@@/apps-urls";
import rewritesAndRedirects from "@@/rewrites-redirects";
import { config, isProxiedPath } from "@@/src/middleware";

const beforeFiles = rewritesAndRedirects.rewrites.beforeFiles;
const redirects = rewritesAndRedirects.redirects;

describe("Quantum Readiness Challenges", () => {
  it("proxies /quantum/readiness-challenges to its Vercel project, path kept", () => {
    expect(beforeFiles).toEqual(
      expect.arrayContaining([
        {
          source: "/quantum/readiness-challenges",
          destination: `${QUANTUM_READINESS_URL}/quantum/readiness-challenges`,
          locale: false,
        },
        {
          source: "/quantum/readiness-challenges/:path*",
          destination: `${QUANTUM_READINESS_URL}/quantum/readiness-challenges/:path*`,
          locale: false,
        },
      ]),
    );
  });

  it("bypasses the main app middleware, so player addresses keep their case", () => {
    const appRouteMatcher = new RegExp(`^${config.matcher.at(-1)}$`);

    expect(isProxiedPath("/quantum/readiness-challenges")).toBe(true);
    expect(
      isProxiedPath("/quantum/readiness-challenges/u/DZHS8ULyJq6gD9r8aLHTaPA4"),
    ).toBe(true);
    expect(appRouteMatcher.test("/quantum/readiness-challenges")).toBe(false);
    expect(
      appRouteMatcher.test("/quantum/readiness-challenges/challenge/1"),
    ).toBe(false);
  });

  it("sends locale-prefixed URLs to the English-only site, never in a loop", () => {
    expect(redirects).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source:
            "/:locale(en|ar|de|el|es|fi|fr|id|it|ja|ko|nl|pl|pt|ru|tr|uk|vi|zh)/quantum/readiness-challenges/:path*",
          destination: "/quantum/readiness-challenges/:path*",
          permanent: false,
        }),
      ]),
    );
    expect(
      redirects.filter((r) =>
        r.source.startsWith("/quantum/readiness-challenges"),
      ),
    ).toEqual([]);
  });

  it("moves links from the launch path, /quantum/readiness-challenge", () => {
    expect(redirects).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: "/quantum/readiness-challenge",
          destination: "/quantum/readiness-challenges",
          permanent: true,
        }),
        expect.objectContaining({
          source: "/quantum/readiness-challenge/:path*",
          destination: "/quantum/readiness-challenges/:path*",
          permanent: true,
        }),
      ]),
    );
  });
});
