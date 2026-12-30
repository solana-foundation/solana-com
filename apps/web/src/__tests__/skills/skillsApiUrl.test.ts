import { describe, expect, it } from "vitest";
import { SOLANA_DEV_SKILLS_GITHUB_API_URL } from "@/components/skills/skills";

describe("SOLANA_DEV_SKILLS_GITHUB_API_URL", () => {
  it("requests the recursive solana-dev-skill tree", () => {
    expect(SOLANA_DEV_SKILLS_GITHUB_API_URL).toBe(
      "https://api.github.com/repos/solana-foundation/solana-dev-skill/git/trees/main?recursive=1",
    );
  });
});
