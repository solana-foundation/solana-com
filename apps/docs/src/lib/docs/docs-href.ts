import { defaultLocale, locales } from "@workspace/i18n/config";

/**
 * Paths rendered by the docs routes of this app. Links between them are
 * client-side navigations (the chrome stays, only the page changes); links
 * anywhere else are plain anchors, so pages with their own layout (and their
 * own stylesheets) always load fresh.
 */
const DOCS_PATH = /^\/(?:[a-z]{2}\/)?developers\/(?:docs|cookbook)(?:[/?#]|$)/;

export function isDocsHref(href: string | undefined): href is string {
  return !!href && DOCS_PATH.test(href) && !/\.(?:md|txt)(?:[?#]|$)/.test(href);
}

/**
 * A docs link in the reader's locale. The docs content links to the English
 * paths (`/developers/docs/...`), translations included, so a link on a
 * translated page would take its reader back to English. Every locale URL
 * answers, with the English page where a page is not translated yet.
 * Links that already name a locale, and links outside the docs, are kept.
 */
export function localizeDocsHref(href: string, locale?: string): string {
  if (!locale || locale === defaultLocale || !locales.includes(locale))
    return href;
  if (!isDocsHref(href)) return href;
  const first = href.slice(1).split(/[/?#]/, 1)[0];
  if (locales.includes(first)) return href;
  return `/${locale}${href}`;
}
