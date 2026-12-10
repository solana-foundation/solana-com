import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { defaultLocale, locales } from "@workspace/i18n/config";

const learnContentRoot = path.join(process.cwd(), "content", "learn");
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type LearnPageData = {
  title: string;
  h1?: string;
  seoTitle?: string;
  description?: string;
};

export type LearnPage = {
  data: LearnPageData;
  contentLocale: string;
  content: string;
  raw: string;
};

function learnFile(locale: string, slug: string) {
  return path.join(learnContentRoot, locale, `${slug}.mdx`);
}

export function getLearnPageLocales(slug: string) {
  return locales.filter((locale) => fs.existsSync(learnFile(locale, slug)));
}

export function getLearnPage(slug: string[], locale: string): LearnPage | null {
  if (
    !locales.includes(locale) ||
    slug.length !== 1 ||
    !slugPattern.test(slug[0])
  ) {
    return null;
  }

  // Keep a localized URL usable while a newly published page is waiting for
  // its translated source. Metadata uses the language of the source file.
  const localized = learnFile(locale, slug[0]);
  const contentLocale = fs.existsSync(localized) ? locale : defaultLocale;
  const filePath = learnFile(contentLocale, slug[0]);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const metadata = data as LearnPageData;
  const openingHeading = /^\s*# +([^\r\n]+)\r?\n/.exec(content);
  // The article template already renders this title above the MDX body.
  const duplicatesTitle =
    openingHeading?.[1].trim() === (metadata.h1 || metadata.title);

  return {
    data: metadata,
    contentLocale,
    content:
      duplicatesTitle && openingHeading
        ? content.slice(openingHeading[0].length)
        : content,
    raw,
  };
}

export function getLearnSlugs() {
  const defaultLocaleDir = path.join(learnContentRoot, defaultLocale);

  if (!fs.existsSync(defaultLocaleDir)) {
    return [];
  }

  return fs
    .readdirSync(defaultLocaleDir, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        entry.name.endsWith(".mdx") &&
        slugPattern.test(entry.name.slice(0, -4)),
    )
    .map((entry) => entry.name.slice(0, -4))
    .sort();
}
