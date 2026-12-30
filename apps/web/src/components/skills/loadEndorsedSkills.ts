import matter from "gray-matter";
import type { SkillItem } from "./SkillCard";
import {
  SOLANA_DEV_SKILLS_GITHUB_API_URL,
  SOLANA_DEV_SKILLS_REPO_URL,
} from "./skills";

const REFERENCES_PATH = "skills/solana-dev/references/";
const CANONICAL_SKILLS_URL_ORIGIN = "https://github.com";
const CANONICAL_SKILLS_PATH_PREFIX = `/solana-foundation/solana-dev-skill/blob/main/${REFERENCES_PATH}`;

function resolveEndorsedSkillUrl(
  frontmatterUrl: unknown,
  htmlUrl: string,
): string {
  // Use the reference path from the tree as the fallback link.
  // Only honor a frontmatter `url` when its parsed origin is github.com and
  // its pathname *starts with* the fully-qualified canonical reference blob
  // path. Anchoring with `startsWith` on the parsed pathname keeps the check
  // position-sensitive: stale/invalid metadata (e.g. the singular
  // `/skill/references/...` path, a canonical segment smuggled into a
  // query/fragment, or the segment planted inside a crafted branch ref such
  // as `/blob/skills/solana-dev/references/main/evil.md`) all fall back to
  // `html_url` so links never point at a 404 or the wrong page.
  if (typeof frontmatterUrl === "string") {
    try {
      const parsed = new URL(frontmatterUrl);
      if (
        parsed.origin === CANONICAL_SKILLS_URL_ORIGIN &&
        parsed.pathname.startsWith(CANONICAL_SKILLS_PATH_PREFIX)
      ) {
        return frontmatterUrl;
      }
    } catch {
      // Malformed URL: fall back to the canonical html_url below.
    }
  }

  return htmlUrl;
}

export function parseSkillMarkdown(
  filename: string,
  content: string,
  htmlUrl: string,
): SkillItem {
  const slug = filename.replace(/\.md$/, "");
  const { data } = matter(content);

  return {
    slug,
    title: typeof data.title === "string" ? data.title : slug,
    description: typeof data.description === "string" ? data.description : "",
    githubUrl: resolveEndorsedSkillUrl(data.url, htmlUrl),
    sourceType: "official",
  };
}

const fetchOptions = { next: { revalidate: 3600 } };

export async function loadEndorsedSkills(): Promise<SkillItem[]> {
  // One recursive listing covers nested guides without a GitHub API call per directory.
  const response = await fetch(SOLANA_DEV_SKILLS_GITHUB_API_URL, fetchOptions);
  if (!response.ok) {
    throw new Error(`Skill tree request failed (${response.status})`);
  }
  const { tree, sha, truncated } = await response.json();
  if (
    !Array.isArray(tree) ||
    truncated ||
    typeof sha !== "string" ||
    !/^[a-f0-9]{40}$/.test(sha)
  ) {
    throw new Error("Invalid or incomplete skill tree");
  }

  const paths: string[] = [];
  for (const entry of tree) {
    const path = entry?.path;
    if (
      entry?.type !== "blob" ||
      typeof path !== "string" ||
      !path.startsWith(REFERENCES_PATH) ||
      !path.endsWith(".md") ||
      path.endsWith("/SKILL.md") ||
      path.split("/").some((part) => !part || part === "." || part === "..")
    ) {
      continue;
    }
    paths.push(path);
  }

  const results = await Promise.allSettled(
    paths.map(async (path) => {
      const encoded = path.split("/").map(encodeURIComponent).join("/");
      const raw = await fetch(
        `https://raw.githubusercontent.com/solana-foundation/solana-dev-skill/${sha}/${encoded}`,
        fetchOptions,
      );
      if (!raw.ok) throw new Error(`Failed to load ${path} (${raw.status})`);
      return parseSkillMarkdown(
        path.slice(REFERENCES_PATH.length),
        await raw.text(),
        `${SOLANA_DEV_SKILLS_REPO_URL}/blob/main/${encoded}`,
      );
    }),
  );

  const skills: SkillItem[] = [];
  for (const result of results) {
    if (result.status === "fulfilled") skills.push(result.value);
    else console.error("Error loading skill reference:", result.reason);
  }
  return skills;
}
