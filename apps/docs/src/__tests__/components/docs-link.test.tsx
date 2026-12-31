import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

// DocsLink prefetches through the app router, which tests don't mount.
vi.mock("next/navigation", () => ({
  useRouter: () => ({ prefetch: vi.fn() }),
}));

const { DocsLink, DocsLocale } = await import("@/components/docs/docs-link");
const { docsComponents } = await import("@/components/docs/docs-components");

function hrefOf(name: string) {
  return screen.getByRole("link", { name }).getAttribute("href");
}

describe("DocsLink", () => {
  it("keeps the page's locale on docs links", () => {
    render(
      <DocsLocale value="es">
        <DocsLink href="/developers/docs/core/fees#fee-structure">
          Comisiones
        </DocsLink>
        <DocsLink href="/es/developers/docs/core/pda">PDA</DocsLink>
        <DocsLink href="/developers/templates">Plantillas</DocsLink>
      </DocsLocale>,
    );
    expect(hrefOf("Comisiones")).toBe(
      "/es/developers/docs/core/fees#fee-structure",
    );
    expect(hrefOf("PDA")).toBe("/es/developers/docs/core/pda");
    expect(hrefOf("Plantillas")).toBe("/developers/templates");
  });

  it("leaves links alone on English pages and outside a docs page", () => {
    render(
      <>
        <DocsLocale value="en">
          <DocsLink href="/developers/docs/core/fees">Fees</DocsLink>
        </DocsLocale>
        <DocsLink href="/developers/docs/core/pda">PDA</DocsLink>
      </>,
    );
    expect(hrefOf("Fees")).toBe("/developers/docs/core/fees");
    expect(hrefOf("PDA")).toBe("/developers/docs/core/pda");
  });

  it("localizes the links and cards of a page's Markdown", () => {
    const A = docsComponents.a as (props: {
      href: string;
      children: string;
    }) => React.ReactElement;
    const { Card } = docsComponents as unknown as {
      Card: (props: { title: string; href: string }) => React.ReactElement;
    };
    render(
      <DocsLocale value="pt">
        <A href="/developers/docs/core/transactions#instructions">Transações</A>
        <Card title="Taxas" href="/developers/docs/core/fees" />
      </DocsLocale>,
    );
    expect(hrefOf("Transações")).toBe(
      "/pt/developers/docs/core/transactions#instructions",
    );
    expect(hrefOf("Taxas")).toBe("/pt/developers/docs/core/fees");
  });
});
