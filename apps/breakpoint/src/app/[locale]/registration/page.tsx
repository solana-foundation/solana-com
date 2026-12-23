import type { Metadata } from "next";
import { getTranslations } from "@workspace/i18n/server";
import RegistrationPage from "@/components/pages/registration/RegistrationPage";
import { getPageMetadata } from "@/app/metadata";
import { NEXT_EDITION } from "@/content/next-edition";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale,
    namespace: "breakpoint.pages.registration.next",
  });
  const title = t("heroTitle", { year: NEXT_EDITION.year });
  const metadata = await getPageMetadata(locale, {
    path: "/registration",
    title,
    description: t("metadataDescription", {
      year: NEXT_EDITION.year,
      price: NEXT_EDITION.flashSalePrice,
    }),
  });
  return {
    ...metadata,
    title: { absolute: title },
    openGraph: { ...metadata.openGraph, title },
    twitter: { ...metadata.twitter, title },
  };
}

export default async function LocaleRegistrationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return <RegistrationPage locale={locale} />;
}
