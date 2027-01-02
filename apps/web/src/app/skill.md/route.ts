import { NextResponse } from "next/server";
import { loadEndorsedSkills } from "@/components/skills/loadEndorsedSkills";
import {
  CATEGORY_MAP,
  DEFAULT_CATEGORY,
} from "@/components/skills/skillCategories";
import { SOLANA_DEV_SKILLS_REPO_URL } from "@/components/skills/skills";

// Category labelKey → display name
const CATEGORY_LABELS: Record<string, string> = {
  skill: "Skill",
  programs: "Programs",
  testing: "Testing",
  tooling: "Tooling",
  frontend: "Frontend",
  security: "Security",
  tokens: "Tokens",
  payments: "Payments",
  reference: "Reference",
  defi: "DeFi",
  infrastructure: "Infrastructure",
};

export async function GET() {
  let skillEntries: string[] = [];

  try {
    const skills = await loadEndorsedSkills();
    skillEntries = skills.map(({ slug, title, description }) => {
      const category = CATEGORY_MAP[slug] ?? DEFAULT_CATEGORY;
      const categoryLabel =
        CATEGORY_LABELS[category.labelKey] ?? category.labelKey;
      return [
        `### ${title}`,
        description,
        `- **Category**: ${categoryLabel}`,
      ].join("\n");
    });
  } catch (error) {
    console.error("Error loading skills for markdown route:", error);
  }

  const lines = [
    "# Solana Agent Skills",
    "",
    "> Foundation-maintained skills for AI agents building on Solana.",
    "> Install any skill: `npx skills add <url>`",
    "",
    "## Install All Skills",
    "",
    "```",
    `npx skills add ${SOLANA_DEV_SKILLS_REPO_URL}`,
    "```",
    "",
    "## Skills",
    "",
    ...(skillEntries.length > 0
      ? skillEntries.flatMap((entry) => [entry, ""])
      : [`See ${SOLANA_DEV_SKILLS_REPO_URL} for more information.`, ""]),
  ];

  const markdown = lines.join("\n");

  return new NextResponse(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
