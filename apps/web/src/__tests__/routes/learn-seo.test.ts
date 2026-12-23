import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "@/app/api/markdown/[...slug]/route";
import { getLearnPage } from "@/lib/learn";
import middleware from "@/middleware";

const slug = "what-is-solana";

describe("Learn crawler metadata", () => {
  it("keeps the original title in markdown and removes its duplicate from the HTML body", () => {
    const page = getLearnPage([slug], "en");
    expect(page?.raw).toMatch(/^# What is Solana\?$/m);
    expect(page?.content).not.toMatch(/^# /m);
  });

  it("serves localized markdown with a canonical link to the article", async () => {
    const canonical = `https://solana.com/es/learn/${slug}`;
    const request = new NextRequest(canonical, {
      headers: { Accept: "text/markdown" },
    });
    const rewritten = await middleware(request);
    expect(rewritten.headers.get("x-middleware-rewrite")).toBe(
      `https://solana.com/api/markdown/es/learn/${slug}`,
    );

    const response = await GET(request, {
      params: Promise.resolve({ slug: ["es", "learn", slug] }),
    });
    expect(response.headers.get("Content-Language")).toBe("es");
    expect(response.headers.get("Link")).toBe(
      `<${canonical}>; rel="canonical"`,
    );
    expect(response.headers.get("Vary")).toBe("Accept");
    expect(response.headers.get("X-Robots-Tag")).toBe("noindex");
    expect(await response.text()).toContain("# ¿Qué es Solana?");
  });

  it("leaves Learn hreflang to the article metadata", async () => {
    const response = await middleware(
      new NextRequest(`https://solana.com/es/learn/${slug}`),
    );
    expect(response.headers.get("Link")).toBeNull();
    expect(response.headers.get("Vary")).toContain("Accept");
  });
});
