import { defaultLocale, locales } from "@workspace/i18n/config";
import { getAlternates } from "@workspace/i18n/alternates";
import { NextResponse, type NextRequest } from "next/server";
import { config } from "@/config";
import { getLearnPage } from "@/lib/learn";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string[] }> },
) {
  const { slug } = await params;
  const hasLocalePrefix = locales.includes(slug[0]);
  const locale = hasLocalePrefix ? slug[0] : defaultLocale;
  const [section, ...articleSlug] = hasLocalePrefix ? slug.slice(1) : slug;

  if (section !== "learn") {
    return new NextResponse("Not Found", { status: 404 });
  }

  const page = getLearnPage(articleSlug, locale);

  if (!page) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const { canonical } = getAlternates(
    `/learn/${articleSlug[0]}`,
    page.contentLocale,
  );
  const canonicalUrl = new URL(canonical, config.publicUrl);

  return new NextResponse(page.raw, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      "Content-Language": page.contentLocale,
      Link: `<${canonicalUrl}>; rel="canonical"`,
      Vary: "Accept",
      "X-Robots-Tag": "noindex",
    },
  });
}
