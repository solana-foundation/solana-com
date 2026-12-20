"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  type AnchorHTMLAttributes,
  type ReactNode,
} from "react";
import { isDocsHref, localizeDocsHref } from "@/lib/docs/docs-href";

const DocsLocaleContext = createContext<string | undefined>(undefined);

/** The locale of the docs page, for the links rendered inside it. */
export function DocsLocale({
  value,
  children,
}: {
  value: string;
  children: ReactNode;
}) {
  return (
    <DocsLocaleContext.Provider value={value}>
      {children}
    </DocsLocaleContext.Provider>
  );
}

/**
 * A link that navigates client-side within the docs. Prefetches on hover or
 * focus only (a page links to dozens of others). Inside a translated page,
 * docs links keep the page's locale (localizeDocsHref).
 */
export function DocsLink({
  href: source,
  children,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const router = useRouter();
  const href = localizeDocsHref(source, useContext(DocsLocaleContext));
  if (!isDocsHref(href)) {
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  }
  const prefetch = () => router.prefetch(href);
  return (
    <Link
      href={href}
      prefetch={false}
      {...rest}
      onMouseEnter={(event) => {
        prefetch();
        rest.onMouseEnter?.(event);
      }}
      onFocus={(event) => {
        prefetch();
        rest.onFocus?.(event);
      }}
    >
      {children}
    </Link>
  );
}
