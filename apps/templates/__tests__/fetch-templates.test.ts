import { afterEach, describe, expect, it, vi } from "vitest";
import { GITHUB_RAW_BASE, GITHUB_TEMPLATES_JSON } from "@/lib/config/github";
import { fetchTemplatesFromGitHub } from "@/lib/fetch-templates";

function mockGithub() {
  const templates = ["first", "second"].map((name) => ({
    name,
    path: `examples/${name}`,
  }));
  const fetch = vi.fn(async (url: string) =>
    url === GITHUB_TEMPLATES_JSON
      ? Response.json([{ templates }])
      : new Response("# Template README"),
  );
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

afterEach(() => vi.unstubAllGlobals());

describe("Templates GitHub catalog", () => {
  it("loads only catalog metadata for the listing", async () => {
    const fetch = mockGithub();
    const templates = await fetchTemplatesFromGitHub({ readme: false });

    expect(templates.map(({ name }) => name)).toEqual(["first", "second"]);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("loads the requested detail's README while retaining the catalog", async () => {
    const fetch = mockGithub();
    const [first, second] = await fetchTemplatesFromGitHub({
      readme: "second",
    });

    expect(first?.readme).toBe("");
    expect(second?.readme).toContain("<h2>Template README</h2>");
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      GITHUB_TEMPLATES_JSON,
      `${GITHUB_RAW_BASE}/examples/second/README.md`,
    ]);
  });
});
