import { describe, expect, it } from "vitest";
import { QUANTUM_READINESS_URL } from "@@/apps-urls";
import rewritesAndRedirects from "@@/rewrites-redirects";
import { config, isProxiedPath } from "@@/src/middleware";

const beforeFiles = rewritesAndRedirects.rewrites.beforeFiles;
const redirects = rewritesAndRedirects.redirects;

describe("Quantum Readiness Challenges", () => {
  it("proxies /quantum/readiness-challenge to its Vercel project, path kept", () => {
    expect(beforeFiles).toEqual(
      expect.arrayContaining([
        {
          source: "/quantum/readiness-challenge",
          destination: `${QUANTUM_READINESS_URL}/quantum/readiness-challenge`,
          locale: false,
        },
        {
          source: "/quantum/readiness-challenge/:path*",
          destination: `${QUANTUM_READINESS_URL}/quantum/readiness-challenge/:path*`,
          locale: false,
        },
      ]),
    );
  });

  it("bypasses the main app middleware, so player addresses keep their case", () => {
    const appRouteMatcher = new RegExp(`^${config.matcher.at(-1)}$`);

    expect(isProxiedPath("/quantum/readiness-challenge")).toBe(true);
    expect(
      isProxiedPath("/quantum/readiness-challenge/u/DZHS8ULyJq6gD9r8aLHTaPA4"),
    ).toBe(true);
    expect(appRouteMatcher.test("/quantum/readiness-challenge")).toBe(false);
    expect(
      appRouteMatcher.test("/quantum/readiness-challenge/challenge/1"),
    ).toBe(false);
  });

  it("sends locale-prefixed URLs to the English-only site, never in a loop", () => {
    expect(redirects).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source:
            "/:locale(en|ar|de|el|es|fi|fr|id|it|ja|ko|nl|pl|pt|ru|tr|uk|vi|zh)/quantum/readiness-challenge/:path*",
          destination: "/quantum/readiness-challenge/:path*",
          permanent: false,
        }),
      ]),
    );
    expect(
      redirects.filter((r) =>
        r.source.startsWith("/quantum/readiness-challenge"),
      ),
    ).toEqual([]);
  });
});
