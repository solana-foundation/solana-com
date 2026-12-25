/**
 * Fetch templates.json from GitHub and transform to Template format
 */

import { Template, TemplateSource } from "./types/templates";
import { markdownToHtml } from "./markdown-to-html";
import { GITHUB_TEMPLATES_JSON, GITHUB_RAW_BASE } from "./config/github";

const source: TemplateSource = {
  id: "solana",
  name: "Solana",
  source: "gh:solana-foundation/templates",
  provider: "gh",
  owner: "solana-foundation",
  repo: "templates",
};

type TemplatesJsonGroup = {
  description: string;
  name: string;
  path: string;
  templates: {
    description: string;
    displayName: string;
    id: string;
    image: string;
    keywords: string[];
    name: string;
    path: string;
    usecase: string;
  }[];
};

/** Load the catalog, with READMEs for all templates or a single detail page. */
export async function fetchTemplatesFromGitHub({
  readme = true,
}: { readme?: boolean | string } = {}): Promise<Template[]> {
  try {
    const response = await fetch(GITHUB_TEMPLATES_JSON, {
      next: { revalidate: 60 }, // Revalidate every minute (ISR)
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch templates: ${response.statusText}`);
    }

    const data: TemplatesJsonGroup[] = await response.json();

    // Transform to Template format
    const templates: Template[] = [];

    for (const group of data) {
      for (const template of group.templates) {
        let readmeHtml = "";
        if (readme === true || readme === template.name) {
          try {
            const readmeResponse = await fetch(
              `${GITHUB_RAW_BASE}/${template.path}/README.md`,
              { next: { revalidate: 60 } },
            );
            if (readmeResponse.ok) {
              readmeHtml = await markdownToHtml(await readmeResponse.text(), {
                embedded: true,
              });
            }
          } catch (error) {
            console.warn(`Failed to fetch readme for ${template.name}`, error);
          }
        }

        templates.push({
          source,
          description: template.description,
          displayName: template.displayName,
          id: template.id,
          image: template.image,
          keywords: template.keywords,
          name: template.name,
          path: template.path,
          readme: readmeHtml,
          repoUrl: `https://github.com/solana-foundation/templates/tree/main/${template.path}`,
          usecase: template.usecase,
        });
      }
    }

    return templates;
  } catch (error) {
    console.error("Failed to fetch templates from GitHub:", error);
    // Fallback to empty array or throw
    throw error;
  }
}
