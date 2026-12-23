import type { Product } from "@/components/solutions/products.v2";
import { VideoBadge } from "@/components/solutions/video-grid.v2";
import type { SolutionNewsQuery } from "@/lib/media/solution-news";
import { getCompanyLogoSrc } from "@workspace/ecosystem-data";
import { BadgeCheck } from "@boxicons/react/BadgeCheck";
import { Bank } from "@boxicons/react/Bank";
import { Candlestick as CandlestickChart } from "@boxicons/react/Candlestick";
import { Database as DatabaseZap } from "@boxicons/react/Database";
import { Gem } from "@boxicons/react/Gem";
import { Landmark } from "@boxicons/react/Landmark";
import { Layers as Layers3 } from "@boxicons/react/Layers";
import { LockKeyhole } from "@boxicons/react/LockKeyhole";
import { CheckShield as ShieldCheck } from "@boxicons/react/CheckShield";
import { UserCheck } from "@boxicons/react/UserCheck";
import { Formats, TranslationValues } from "next-intl";
import type { MetricKey } from "@/lib/metrics/registry";

/**
 * `metric` replaces the card's stat; `descriptionMetric` fills the
 * `{buidlValue}` placeholder in the card description.
 */
export const PROJECTS: {
  src: string;
  key: string;
  href: string;
  metric?: MetricKey;
  descriptionMetric?: MetricKey;
}[] = [
  {
    src: getCompanyLogoSrc("jupiter", { theme: "dark" }) ?? "",
    key: "jupiter",
    href: "/news/solana-ecosystem-roundup-april-2026",
  },
  {
    src: getCompanyLogoSrc("kamino", { theme: "dark" }) ?? "",
    key: "kamino",
    href: "/news/state-of-solana-february-2026",
    metric: "rwa.protocol-market-size.kamino",
  },
  {
    src: getCompanyLogoSrc("raydium", { theme: "dark" }) ?? "",
    key: "raydium",
    href: "/news/case-study-xstocks",
  },
  {
    src: getCompanyLogoSrc("loopscale", { theme: "dark" }) ?? "",
    key: "loopscale",
    href: "/news/solana-ecosystem-roundup-march-2026",
  },
  {
    src: getCompanyLogoSrc("franklin-templeton") ?? "",
    key: "franklinTempleton",
    href: "/news/state-of-solana-breakpoint-2024",
  },
  {
    src: getCompanyLogoSrc("blackrock") ?? "",
    key: "blackrock",
    href: "/news/state-of-solana-february-2026",
    descriptionMetric: "rwa.asset-value.buidl",
  },
  {
    src: getCompanyLogoSrc("apollo") ?? "",
    key: "apollo",
    href: "/news/solana-ecosystem-roundup-march-2026",
  },
];

export const LOGOS = [
  {
    src: getCompanyLogoSrc("jupiter", { theme: "dark" }) ?? "",
    alt: "Jupiter",
  },
  {
    src: getCompanyLogoSrc("kamino", { theme: "dark" }) ?? "",
    alt: "Kamino",
  },
  {
    src: getCompanyLogoSrc("raydium", { theme: "dark" }) ?? "",
    alt: "Raydium",
  },
  {
    src: getCompanyLogoSrc("loopscale", { theme: "dark" }) ?? "",
    alt: "Loopscale",
  },
  {
    src: getCompanyLogoSrc("franklin-templeton") ?? "",
    alt: "Franklin Templeton",
  },
  {
    src: getCompanyLogoSrc("blackrock") ?? "",
    alt: "BlackRock",
  },
  {
    src: getCompanyLogoSrc("apollo") ?? "",
    alt: "Apollo",
  },
  {
    src: getCompanyLogoSrc("hamilton-lane") ?? "",
    alt: "Hamilton Lane",
  },
  {
    src: getCompanyLogoSrc("brevan-howard") ?? "",
    alt: "Brevan Howard",
  },
];

export const PRODUCTS: Product[] = [
  {
    key: "equities",
    Icon: CandlestickChart,
    href: "/news/case-study-xstocks",
  },
  {
    key: "etfs",
    Icon: Layers3,
    href: "/news/ondo-global-markets-tokenized-stocks-etfs-solana",
  },
  {
    key: "metals",
    Icon: Gem,
    href: "/news/matrixdock-xaum-launch",
  },
  {
    key: "treasuries",
    Icon: Landmark,
    href: "/news/wisdomtree-tokenization-solana",
  },
  {
    // The money market fund page, which leads to the in-browser demo. It
    // opens in the same tab.
    key: "moneyMarketFunds",
    Icon: Bank,
    href: "/tokenized-fund",
    external: false,
  },
  {
    key: "marketData",
    Icon: DatabaseZap,
    href: "/news/inside-tokens-xyz",
  },
];

export const COMPLIANCE = [
  {
    key: "tokenExtensions",
    Icon: BadgeCheck,
    href: "/solutions/token-extensions",
  },
  {
    key: "permissioned",
    Icon: ShieldCheck,
    href: "/solutions/solana-permissioned-environments",
  },
  {
    key: "identity",
    Icon: UserCheck,
    href: "/solutions/token-extensions",
  },
  {
    key: "confidential",
    Icon: LockKeyhole,
    href: "/solutions/token-extensions",
  },
];

export const VIDEOS = (
  t: (_key: string, _values?: TranslationValues, _formats?: Formats) => string,
) => [
  {
    id: "PC3N-qQVA3w",
    thumbnail: "/src/img/solutions/icm/video3.webp",
    title: t("real-world-assets-solution.videoPlayer.videos.0.title"),
    description: t(
      "real-world-assets-solution.videoPlayer.videos.0.description",
    ),
    alt: t("real-world-assets-solution.videoPlayer.videos.0.alt"),
    badge: VideoBadge.Originals,
  },
  {
    id: "gYOTFfy5n3E",
    thumbnail: "/src/img/solutions/icm/video1.webp",
    title: t("real-world-assets-solution.videoPlayer.videos.1.title"),
    description: t(
      "real-world-assets-solution.videoPlayer.videos.1.description",
    ),
    alt: t("real-world-assets-solution.videoPlayer.videos.1.alt"),
    badge: VideoBadge.Podcast,
  },
  {
    id: "qLbcvtIAPnI",
    thumbnail: "/src/img/solutions/icm/video4.webp",
    title: t("real-world-assets-solution.videoPlayer.videos.2.title"),
    description: t(
      "real-world-assets-solution.videoPlayer.videos.2.description",
    ),
    alt: t("real-world-assets-solution.videoPlayer.videos.2.alt"),
    badge: VideoBadge.Event,
  },
  {
    id: "8AGUcNIV5oo",
    thumbnail: "/src/img/solutions/icm/video2.webp",
    title: t("real-world-assets-solution.videoPlayer.videos.3.title"),
    description: t(
      "real-world-assets-solution.videoPlayer.videos.3.description",
    ),
    alt: t("real-world-assets-solution.videoPlayer.videos.3.alt"),
    badge: VideoBadge.Interview,
  },
];

export const LATEST_NEWS_QUERY: SolutionNewsQuery = {
  categories: ["institutions"],
  limit: 6,
  includePosts: true,
  includeLinks: true,
  fallbackImage: "/src/img/solutions/icm/og-image.webp",
  fallbackImageAspectRatio: "1200 / 630",
};

/** Registry keys for the live hero stats, in display order. */
export const HERO_METRICS = [
  "rwa.distributed-value",
  "rwa.asset-count",
  "rwa.holders",
] as const;
