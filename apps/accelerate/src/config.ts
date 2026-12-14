/**
 * Asset prefix for static files (images, etc.) when deployed behind the main solana.com proxy.
 * This matches the assetPrefix in next.config.ts and uses the same proxy path.
 */
export const ASSET_PREFIX = "/accelerate-assets";

/**
 * Prefixes a path with the asset prefix for static files.
 * Use this for all image src attributes to ensure they work in production.
 * @param path - The path to prefix (e.g., "/images/logo.svg")
 * @returns The prefixed path (e.g., "/accelerate-assets/images/logo.svg")
 */
export function getImagePath(path: string): string {
  if (!path) return path;
  // Already has the asset prefix, is an external URL, or is an imported data/blob URL
  if (
    path.startsWith(ASSET_PREFIX) ||
    path.startsWith("http") ||
    path.startsWith("data:") ||
    path.startsWith("blob:")
  ) {
    return path;
  }
  // Ensure path starts with /
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${ASSET_PREFIX}${normalizedPath}`;
}

import faviconPng from "@solana-com/ui-chrome/assets/favicon.png";

const PUBLIC_SITE_URL = "https://solana.com/accelerate";

const getSiteUrl = () => {
  if (process.env.NODE_ENV === `development`) {
    return `http://localhost:3004`;
  }
  if (process.env.VERCEL_ENV !== "production" && !!process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return PUBLIC_SITE_URL;
};

const siteUrl = getSiteUrl();
// Assets are served from the root with an /accelerate-assets prefix; in production
// the site URL includes /accelerate, so strip it to build absolute asset URLs.
const assetBaseUrl = siteUrl.replace(/\/accelerate$/, "");

export const config = {
  siteMetadata: {
    title: `Solana Accelerate`,
    description: `Solana Accelerate brings the Solana community together at events in Hong Kong and Miami. The 2027 series runs February 2–3 in Hong Kong and May 4–6 in Miami.`,
    shortDescription: `Solana Accelerate — Global event series`,
    keywords: [
      "Solana",
      "blockchain",
      "cryptocurrency",
      "web3",
      "Hong Kong",
      "Miami",
      "APAC",
      "conference",
      "event",
      "crypto event",
      "blockchain conference",
    ],
    socialShare: `${assetBaseUrl}${getImagePath("/images/social-card.jpg")}`,
    author: `@solana`,
  },
  siteUrl,
  publicUrl: PUBLIC_SITE_URL,
  social: {
    twitter: {
      name: `solana`,
    },
  },
  siteIcon: faviconPng.src,
  events: {
    hongKong2027: {
      name: "Solana Accelerate Hong Kong",
      location: {
        name: "Hong Kong Convention & Exhibition Centre",
        city: "Hong Kong",
        address: "1 Expo Drive, Wan Chai, Hong Kong",
      },
      startDate: "2027-02-02",
      endDate: "2027-02-03",
      description:
        "Solana Accelerate returns to Hong Kong on 2–3 February 2027 at the Hong Kong Convention & Exhibition Centre.",
    },
    miami2027: {
      name: "Solana Accelerate Miami",
      location: {
        name: "Miami Beach Convention Center",
        city: "Miami Beach",
        address: "Miami Beach, FL",
      },
      startDate: "2027-05-04",
      endDate: "2027-05-06",
      description:
        "Solana Accelerate returns to Miami on 4–6 May 2027 at the Miami Beach Convention Center.",
    },
    hongKong: {
      name: "Solana Accelerate APAC",
      location: {
        name: "Hong Kong",
        address: "Hong Kong",
      },
      startDate: "2026-02-11",
      endDate: "2026-02-11",
      description:
        "Join us at Solana Accelerate APAC in Hong Kong on 11 February 2026. Connect with the Solana ecosystem, meet builders, and explore the future of blockchain.",
    },
    miami: {
      name: "Solana Accelerate Miami",
      location: {
        name: "Miami",
        address: "Miami, FL",
      },
      startDate: "2026-05-05",
      endDate: "2026-05-05",
      description:
        "Solana Accelerate comes to Miami on 5 May 2026. Connect with builders, developers, and the global Solana community.",
      lumaUrl: "https://lu.ma/accelerate-miami",
    },
  },
  event: {
    name: "Solana Accelerate APAC",
    location: {
      name: "Hong Kong",
      address: "Hong Kong",
    },
    startDate: "2026-02-11",
    endDate: "2026-02-11",
    description:
      "Join us at Solana Accelerate APAC in Hong Kong on 11 February 2026. Connect with the Solana ecosystem, meet builders, and explore the future of blockchain.",
  },
};
