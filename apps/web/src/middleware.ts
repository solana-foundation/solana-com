import { createMiddleware, routing } from "@workspace/i18n/middleware";
import { NextRequest, NextResponse } from "next/server";
import { locales } from "@workspace/i18n/config";
import { getPathnameWithoutLocale } from "@workspace/i18n/pathname";
import { prefersAgentsMarkdown } from "@/lib/agents-content-negotiation";

function withAgentsDiscovery(response: Response, markdown = false) {
  const vary = response.headers.get("Vary");
  if (
    !vary?.split(",").some((value) => value.trim().toLowerCase() === "accept")
  ) {
    response.headers.set("Vary", vary ? `${vary}, Accept` : "Accept");
  }
  response.headers.append(
    "Link",
    '<https://solana.com/agents.md>; rel="alternate"; type="text/markdown"; hreflang="en"',
  );
  if (markdown) {
    response.headers.append(
      "Link",
      '<https://solana.com/agents>; rel="canonical"',
    );
  }
  return response;
}

// The main web app uses routing with locale detection enabled
// and doesn't need preserveProxiedLocaleCookie since it's the source of truth
const handleI18nRouting = createMiddleware(routing);
const handleLearnArticleRouting = createMiddleware({
  ...routing,
  alternateLinks: false,
});

function matchesLearnMarkdownPath(path: string) {
  const pathWithoutExtension = path.endsWith(".md") ? path.slice(0, -3) : path;

  return (
    pathWithoutExtension === "/learn" ||
    pathWithoutExtension.startsWith("/learn/")
  );
}

function rewriteToLearnMarkdownApi(
  req: NextRequest,
  segments: string[],
  locale: string | undefined,
) {
  const url = req.nextUrl.clone();
  url.pathname = `/api/markdown/${[locale, ...segments].filter(Boolean).join("/")}`;
  const response = NextResponse.rewrite(url);
  response.headers.append("Vary", "Accept");
  return response;
}

export function isProxiedPath(normalizedPathname: string) {
  return (
    normalizedPathname.startsWith("/accelerate") ||
    normalizedPathname.startsWith("/breakpoint") ||
    normalizedPathname.startsWith("/builder") ||
    normalizedPathname.startsWith("/quantum/readiness-challenges") ||
    normalizedPathname === "/developers" ||
    normalizedPathname.startsWith("/developers/templates") ||
    normalizedPathname.startsWith("/developers/cookbook") ||
    normalizedPathname.startsWith("/developers/bootcamp") ||
    normalizedPathname.startsWith("/developers/docs") ||
    normalizedPathname.startsWith("/docs") ||
    (normalizedPathname.startsWith("/news") &&
      !normalizedPathname.startsWith("/newsletter")) ||
    normalizedPathname.startsWith("/changelog") ||
    normalizedPathname.startsWith("/reports") ||
    normalizedPathname.startsWith("/podcasts") ||
    normalizedPathname === "/upgrade" ||
    normalizedPathname.startsWith("/upgrades") ||
    normalizedPathname.startsWith("/media-assets") ||
    normalizedPathname.startsWith("/templates-assets") ||
    normalizedPathname.startsWith("/opengraph")
  );
}

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const pathSegments = pathname.split("/").filter(Boolean);
  const normalizedPathname = getPathnameWithoutLocale(pathname);

  // Skip i18n for paths that are proxied to other Vercel apps via rewrites
  // These paths are handled by their respective app's middleware
  if (isProxiedPath(normalizedPathname)) {
    return NextResponse.next();
  }

  const canonicalSkillPath = "/SKILL.md";
  if (pathname.toLowerCase() === "/skill.md") {
    if (pathname !== canonicalSkillPath) {
      return NextResponse.redirect(
        `${req.nextUrl.origin}${canonicalSkillPath}`,
        308,
      );
    }

    // Rewrite /SKILL.md to the skills.md route handler
    const rewriteUrl = req.nextUrl.clone();
    rewriteUrl.pathname = "/skill.md";
    return NextResponse.rewrite(rewriteUrl);
  }

  if (pathname !== pathname.toLowerCase()) {
    return NextResponse.redirect(
      `${req.nextUrl.origin + pathname.toLowerCase()}`,
    );
  }

  // Remove duplicate locale segments from path
  const localeSegments = pathSegments.filter((segment) =>
    locales.includes(segment),
  );

  if (localeSegments.length > 1) {
    // Keep only the first locale, remove all others
    const firstLocale = localeSegments[0];
    const cleanedSegments = pathSegments.filter(
      (segment, index) =>
        !locales.includes(segment) ||
        (segment === firstLocale && pathSegments.indexOf(segment) === index),
    );

    const cleanedPath = `/${cleanedSegments.join("/")}`;
    return NextResponse.redirect(
      `${req.nextUrl.origin}${cleanedPath}${req.nextUrl.search}`,
    );
  }

  const hasLocalePrefix = locales.includes(pathSegments[0]);
  const locale = hasLocalePrefix ? pathSegments[0] : undefined;
  const normalizedSegments = hasLocalePrefix
    ? pathSegments.slice(1)
    : pathSegments;
  const normalizedPath = `/${normalizedSegments.join("/")}`;

  // Serve Learn pages as raw markdown when requested with the markdown
  // extension or through content negotiation.
  const acceptHeader = req.headers.get("accept") || "";
  const wantsMarkdown = acceptHeader.includes("text/markdown");

  // /agents has a Markdown twin at /agents.md (English only).
  if (normalizedPath === "/agents" || normalizedPath === "/agents.md") {
    if (
      normalizedPath === "/agents.md" ||
      prefersAgentsMarkdown(acceptHeader)
    ) {
      const url = new URL(req.url);
      url.pathname = "/agents.md";
      const response =
        pathname === "/agents.md"
          ? NextResponse.next()
          : NextResponse.rewrite(url);
      return withAgentsDiscovery(response, true);
    }
    return withAgentsDiscovery(await handleI18nRouting(req));
  }

  if (
    wantsMarkdown &&
    !normalizedPath.endsWith(".md") &&
    matchesLearnMarkdownPath(normalizedPath)
  ) {
    return rewriteToLearnMarkdownApi(req, normalizedSegments, locale);
  }

  if (
    normalizedPath.endsWith(".md") &&
    matchesLearnMarkdownPath(normalizedPath)
  ) {
    const segments = [...normalizedSegments];
    segments[segments.length - 1] = segments[segments.length - 1].slice(0, -3);
    return rewriteToLearnMarkdownApi(req, segments, locale);
  }

  const localeParam = req.nextUrl?.searchParams?.get("locale");
  if (localeParam && !locales.includes(localeParam)) {
    // An invalid locale search param means that the pages router was trying
    // to do a soft navigation and matched the route pages/[locale]/[...slug]
    // the right route will be resolved after the middleware adds the right locale prefix
    // we can safely remove the locale and slug params to avoid poluting the URL
    req.nextUrl.searchParams.delete("locale");
    req.nextUrl.searchParams.delete("slug");
  }

  const response = await (normalizedPath.startsWith("/learn/")
    ? handleLearnArticleRouting(req)
    : handleI18nRouting(req));

  if (matchesLearnMarkdownPath(normalizedPath)) {
    response.headers.append("Vary", "Accept");
  }

  return response;
}

export const config = {
  // Exclude paths that are proxied to other Vercel apps (handled by their own middleware)
  // Also exclude api routes, static files, and Next.js internals
  matcher: [
    "/SKILL.md",
    "/skill.md",
    "/agents.md",
    "/:locale/agents.md",
    "/learn/:path*.md",
    "/:locale/learn/:path*.md",
    "/((?!api|opengraph|_next|_vercel|accelerate|breakpoint|builder|quantum/readiness-challenges|changelog|docs|news(?!letter)|reports|podcasts|upgrade|upgrades|media-assets|templates-assets|.*\\..*).*)",
  ],
  runtime: "nodejs",
};
