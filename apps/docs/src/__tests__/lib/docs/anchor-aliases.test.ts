import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { VFile } from "vfile";
import { describe, expect, it } from "vitest";
import { remarkHeading } from "fumadocs-core/mdx-plugins";
import { docsSlug } from "@/lib/docs/remark-docs-compat.mjs";
import {
  githubSlugBase,
  rehypeDocsCompat,
} from "@/lib/docs/rehype-docs-compat.mjs";

type Node = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};
type Processor = {
  parse: (file: VFile) => unknown;
  run: (tree: unknown, file: VFile) => Promise<unknown>;
};

// The MDX compiler fumadocs-mdx uses (the docs app has no direct dependency).
const require = createRequire(import.meta.url);
const { createProcessor } = (await import(
  createRequire(require.resolve("fumadocs-mdx/config")).resolve("@mdx-js/mdx")
)) as { createProcessor: (options: object) => Processor };

/** Each heading's id and anchor aliases, compiled as source.config.ts does. */
async function headings(value: string, frontmatter: object = {}) {
  let tree: Node | undefined;
  const processor = createProcessor({
    remarkPlugins: [[remarkHeading, { slug: docsSlug }]],
    rehypePlugins: [
      rehypeDocsCompat,
      () => (t: Node) => {
        tree = structuredClone(t);
      },
    ],
  });
  const file = new VFile({ path: "page.mdx", value, data: { frontmatter } });
  await processor.run(processor.parse(file), file);
  const out: [unknown, unknown][] = [];
  const walk = (n: Node) => {
    if (n.type === "element" && /^h[1-6]$/.test(n.tagName ?? ""))
      out.push([n.properties?.id, n.properties?.dataAnchorAliases]);
    n.children?.forEach(walk);
  };
  walk(tree!);
  return out;
}

describe("anchor aliases", () => {
  it("slugs headings as github-slugger does", () => {
    expect(githubSlugBase("Fees & Compute")).toBe("fees--compute");
    expect(githubSlugBase("C# Client")).toBe("c-client");
    expect(githubSlugBase("actions.json")).toBe("actionsjson");
    expect(githubSlugBase("Call stack depth - CallDepthExceeded error")).toBe(
      "call-stack-depth---calldepthexceeded-error",
    );
    expect(githubSlugBase("What's new? 🚀")).toBe("whats-new-");
  });

  it("gives a heading its github-slugger id when that differs", async () => {
    expect(
      await headings(
        [
          "## Accounts",
          "## Fees & Compute",
          "## Solana Web3.js v3",
          "## Create Next.js Project",
        ].join("\n\n"),
      ),
    ).toEqual([
      ["accounts", undefined],
      ["fees-&-compute", "fees--compute"],
      ["solana-web3-js-v3", "solana-web3js-v3"],
      ["create-next-js-project", "create-nextjs-project"],
    ]);
  });

  it("numbers repeats -1, -2 as github-slugger does", async () => {
    expect(
      await headings(
        ["## Prerequisites", "## Prerequisites", "## Prerequisites"].join(
          "\n\n",
        ),
      ),
    ).toEqual([
      ["prerequisites", undefined],
      // The old #prerequisites-2 is the third heading, as it was.
      ["prerequisites-1", undefined],
      ["prerequisites-2", undefined],
    ]);
  });

  it("skips a repeat number another heading already has", async () => {
    expect(
      await headings(["## Output", "## Output 1", "## Output"].join("\n\n")),
    ).toEqual([
      ["output", undefined],
      ["output-1", undefined],
      ["output-2", undefined],
    ]);
  });

  it("numbers repeats by the docs slug and aliases the github-slugger id", async () => {
    expect(
      await headings(["## Fees & Compute", "## Fees & Compute"].join("\n\n")),
    ).toEqual([
      ["fees-&-compute", "fees--compute"],
      ["fees-&-compute-1", "fees--compute-1"],
    ]);
  });

  it("adds the frontmatter's anchorAliases to the headings they name", async () => {
    expect(
      await headings("## Add the Solana MCP server\n\n## Try it", {
        anchorAliases: {
          "set-up-solana-mcp": "add-the-solana-mcp-server",
          "using-solana-mcp": "add-the-solana-mcp-server",
          "example-use-cases": "try-it",
          // No heading has this id: ignored.
          "old-section": "missing-heading",
        },
      }),
    ).toEqual([
      ["add-the-solana-mcp-server", "set-up-solana-mcp using-solana-mcp"],
      ["try-it", "example-use-cases"],
    ]);
  });

  it("adds the frontmatter's anchorAliases to the steps they name", async () => {
    let tree: Node | undefined;
    const processor = createProcessor({
      remarkPlugins: [[remarkHeading, { slug: docsSlug }]],
      rehypePlugins: [
        rehypeDocsCompat,
        () => (t: Node) => {
          tree = structuredClone(t);
        },
      ],
    });
    const file = new VFile({
      path: "page.mdx",
      value: [
        "<Steps>",
        '  <Step title="Set up instance management tooling">',
        "    Text.",
        "  </Step>",
        "</Steps>",
      ].join("\n"),
      data: {
        frontmatter: {
          anchorAliases: {
            "set-up-the-admin-ui": "set-up-instance-management-tooling",
          },
        },
      },
    });
    await processor.run(processor.parse(file), file);
    const steps: Record<string, unknown>[] = [];
    const walk = (
      n: Node & {
        name?: string;
        attributes?: { name: string; value: unknown }[];
      },
    ) => {
      if (n.type === "mdxJsxFlowElement" && n.name === "Step")
        steps.push(
          Object.fromEntries(
            (n.attributes ?? []).map((a) => [a.name, a.value]),
          ),
        );
      (n.children as (typeof n)[] | undefined)?.forEach(walk);
    };
    walk(tree!);
    expect(steps).toEqual([
      {
        title: "Set up instance management tooling",
        "data-step-id": "set-up-instance-management-tooling",
        "data-anchor-aliases": "set-up-the-admin-ui",
      },
    ]);
  });

  it("keeps a custom heading id and adds its slug as an alias", async () => {
    expect(
      await headings("## surfnet\\_setAccount [#surfnet\\_setAccount]"),
    ).toEqual([["surfnet_setAccount", "surfnet_setaccount"]]);
  });
});

describe("anchor aliases of translated pages", () => {
  /** Writes content/docs/<locale>/page.mdx files in a temporary folder. */
  function docs(pages: Record<string, string>) {
    const root = mkdtempSync(join(tmpdir(), "docs-aliases-"));
    for (const [locale, value] of Object.entries(pages)) {
      mkdirSync(join(root, "content/docs", locale), { recursive: true });
      writeFileSync(join(root, "content/docs", locale, "page.mdx"), value);
    }
    return (locale: string) => join(root, "content/docs", locale, "page.mdx");
  }

  /** Each section's id and anchor aliases: headings, then steps. */
  async function sections(path: string, value: string, cwd?: string) {
    let tree: Node | undefined;
    const processor = createProcessor({
      remarkPlugins: [[remarkHeading, { slug: docsSlug }]],
      rehypePlugins: [
        rehypeDocsCompat,
        () => (t: Node) => {
          tree = structuredClone(t);
        },
      ],
    });
    const file = new VFile({ path, value, cwd, data: { frontmatter: {} } });
    await processor.run(processor.parse(file), file);
    const out: [unknown, unknown][] = [];
    const walk = (
      n: Node & {
        name?: string;
        attributes?: { name: string; value: unknown }[];
      },
    ) => {
      if (
        n.type === "element" &&
        /^h[1-6]$/.test(n.tagName ?? "") &&
        !("dataStepTitle" in (n.properties ?? {}))
      )
        out.push([n.properties?.id, n.properties?.dataAnchorAliases]);
      if (n.type === "mdxJsxFlowElement" && n.name === "Step") {
        const a = Object.fromEntries(
          (n.attributes ?? []).map((x) => [x.name, x.value]),
        );
        out.push([a["data-step-id"], a["data-anchor-aliases"]]);
      }
      (n.children as (typeof n)[] | undefined)?.forEach(walk);
    };
    walk(tree!);
    return out;
  }

  const english = [
    "---",
    "title: Account types",
    "---",
    "## Data accounts",
    "### Program state",
    "## Next steps",
    "<Steps>",
    '  <Step title="Install the CLI">Text.</Step>',
    "</Steps>",
  ].join("\n\n");

  it("gives each section the id of its English section", async () => {
    const spanish = [
      "## Cuentas de datos",
      "### Estado del programa",
      // Kept in English by the translation: already the English id.
      "## Next steps",
      "<Steps>",
      '  <Step title="Instala la CLI">Texto.</Step>',
      "</Steps>",
    ].join("\n\n");
    const path = docs({ en: english, es: spanish });
    expect(await sections(path("es"), spanish)).toEqual([
      ["cuentas-de-datos", "data-accounts"],
      ["estado-del-programa", "program-state"],
      ["next-steps", undefined],
      ["instala-la-cli", "install-the-cli"],
    ]);
  });

  it("finds the English page from a path relative to the app folder", async () => {
    // fumadocs compiles translations as content/docs/<locale>/... from cwd.
    const spanish = "## Cuentas de datos";
    const path = docs({ en: "## Data accounts", es: spanish });
    const root = path("es").replace(
      /content[\\/]docs[\\/]es[\\/]page\.mdx$/,
      "",
    );
    expect(await sections("content/docs/es/page.mdx", spanish, root)).toEqual([
      ["cuentas-de-datos", "data-accounts"],
    ]);
  });

  it("adds none when the sections differ from the English page", async () => {
    const spanish = [
      "## Cuentas de datos",
      // A level the English page does not have here.
      "#### Estado del programa",
      "## Próximos pasos",
    ].join("\n\n");
    const path = docs({ en: english, es: spanish });
    expect(await sections(path("es"), spanish)).toEqual([
      ["cuentas-de-datos", undefined],
      ["estado-del-programa", undefined],
      ["próximos-pasos", undefined],
    ]);
  });

  it("does not take an id another section of the page has", async () => {
    const en = ["## Overview", "## Fees"].join("\n\n");
    // The second heading kept "Overview" from an older English text.
    const es = ["## Resumen", "## Overview"].join("\n\n");
    const path = docs({ en, es });
    expect(await sections(path("es"), es)).toEqual([
      ["resumen", undefined],
      ["overview", "fees"],
    ]);
  });

  it("leaves English pages and pages without an English twin alone", async () => {
    const path = docs({ en: english, es: "## Solo en español" });
    expect(await sections(path("en"), english.split("---")[2])).toEqual([
      ["data-accounts", undefined],
      ["program-state", undefined],
      ["next-steps", undefined],
      ["install-the-cli", undefined],
    ]);
    expect(
      await sections(path("es").replace("page.mdx", "other.mdx"), "## Hola"),
    ).toEqual([["hola", undefined]]);
  });
});
