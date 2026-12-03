import { StarknetGuide } from "../starknet-guide";
import {
  NEXT_GUIDE_URL,
  CRYPTOGRAPHY_SECTIONS,
  RESOURCE_CARD_URLS,
} from "@/data/developers/evm-to-svm/starknet-cryptography";
import { getAlternates } from "@workspace/i18n/routing";
import { getTranslations } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };

const NAMESPACE = "developers-chain-migration-starknet-cryptography";

export const revalidate = 60;

export default async function Page(_props: Props) {
  return (
    <StarknetGuide
      namespace={NAMESPACE}
      activeUrl="/developers/migrate-to-solana/starknet/cryptography"
      sections={CRYPTOGRAPHY_SECTIONS}
      nextGuideUrl={NEXT_GUIDE_URL}
      resourceCardUrls={RESOURCE_CARD_URLS}
    />
  );
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations(NAMESPACE);
  return {
    title: t("meta.seoTitle"),
    description: t("meta.seoDescription"),
    alternates: getAlternates(
      "/developers/migrate-to-solana/starknet/cryptography",
      locale,
    ),
  };
}
