// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadEndorsedSkills } from "@/components/skills/loadEndorsedSkills";
import { GET } from "@/app/skill.md/route";

const root = "skills/solana-dev/references";
const sha = "a".repeat(40);
const blob = (name: string) => ({ type: "blob", path: `${root}/${name}` });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("skill.md", () => {
  it("includes nested references and distinguishes identical filenames", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({
          sha,
          truncated: false,
          tree: [
            blob("testing.md"),
            blob("kit/overview.md"),
            blob("surfpool/overview.md"),
            blob("kit/programs/token.md"),
            blob("programs/anchor.md"),
            blob("kit/SKILL.md"),
            blob("kit/file.txt"),
            blob("../other.md"),
            { type: "tree", path: `${root}/directory.md` },
            { type: "blob", path: "skills/other/references/extra.md" },
          ],
        }),
      )
      .mockImplementation(async () => new Response("# Example"));
    vi.stubGlobal("fetch", fetchMock);

    const markdown = await (await GET()).text();
    expect(markdown).toContain("### testing");
    expect(markdown).toContain("### kit/overview");
    expect(markdown).toContain("### surfpool/overview");
    expect(markdown).toContain("### kit/programs/token");
    expect(markdown).toContain(
      "### programs/anchor\n\n- **Category**: Programs",
    );
    expect(fetchMock).toHaveBeenCalledTimes(6);
    expect(fetchMock).toHaveBeenCalledWith(
      `https://raw.githubusercontent.com/solana-foundation/solana-dev-skill/${sha}/${root}/kit/programs/token.md`,
      { next: { revalidate: 3600 } },
    );
  });

  it("keeps the nested path in the skill card link", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          Response.json({
            sha,
            truncated: false,
            tree: [blob("kit/programs/token.md")],
          }),
        )
        .mockResolvedValueOnce(new Response("---\ntitle: Tokens\n---\n")),
    );
    expect(await loadEndorsedSkills()).toMatchObject([
      {
        slug: "kit/programs/token",
        title: "Tokens",
        githubUrl: `https://github.com/solana-foundation/solana-dev-skill/blob/main/${root}/kit/programs/token.md`,
      },
    ]);
  });

  it("skips a failed download without dropping other entries", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          Response.json({
            sha,
            truncated: false,
            tree: [blob("missing.md"), blob("kit/react.md")],
          }),
        )
        .mockResolvedValueOnce(new Response("Not Found", { status: 404 }))
        .mockResolvedValueOnce(new Response("---\ntitle: React guide\n---\n")),
    );
    const markdown = await (await GET()).text();
    expect(markdown).not.toContain("### missing");
    expect(markdown).toContain("### React guide");
  });

  it("uses the repository fallback for an incomplete tree", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({ sha, truncated: true, tree: [blob("testing.md")] }),
      );
    vi.stubGlobal("fetch", fetchMock);
    expect(await (await GET()).text()).toContain(
      "See https://github.com/solana-foundation/solana-dev-skill",
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
