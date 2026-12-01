import { getCompanyLogoSrc, type CompanyId } from "@workspace/ecosystem-data";

/**
 * Settings for the Migrate to Solana program sections of the hub page.
 */

/**
 * Tally intake form. CTAs that open it are hidden while empty. Responses go
 * to Google Sheets through Tally's integration.
 */
export const INTAKE_FORM_URL = "https://tally.so/r/WJzzAQ";

/**
 * Referral tracking for the internal competition: a link such as
 * /developers/migrate-to-solana?ref=jh passes "jh" to the form's hidden field
 * of the same name. The form has a hidden field called `ref`.
 */
export const REFERRAL_PARAM = "ref";

/** Short staff codes only: letters, digits, dashes and underscores. */
export function sanitizeReferral(value: string | null | undefined) {
  if (!value) return "";
  const trimmed = value.trim().toLowerCase();
  return /^[a-z0-9_-]{1,32}$/.test(trimmed) ? trimmed : "";
}

/**
 * Referral recorded for submissions that came through the website without a
 * staff code, so they're distinguishable from direct visits to the form link.
 */
export const WEBSITE_REFERRAL = "website";

/** The intake form URL with the referral code as a query parameter. */
export function buildIntakeUrl(formUrl: string, referral: string) {
  if (!formUrl) return "";
  const url = new URL(formUrl);
  url.searchParams.set(REFERRAL_PARAM, referral || WEBSITE_REFERRAL);
  return url.toString();
}

/** Contact or form for companies that want to be listed as partners. */
export const PARTNER_APPLICATION_URL = "";

/** Recurring migration office hours (event page or calendar). */
export const OFFICE_HOURS_URL = "";

export const GRANTS_URL = "https://solana.org/grants-funding";

export const SUPPORTED_THRESHOLD = {
  tvlUsd: "$1M",
  monthlyActiveUsers: "10,000",
} as const;

/**
 * Pending partners render only in local development, so the public page never
 * lists a company that hasn't agreed to take part. Set a partner to "live"
 * once they confirm.
 */
export type PartnerStatus = "live" | "pending";

/** What a partner helps with; labels live in partners.supports.<key>. */
export type PartnerSupport =
  | "rpc"
  | "privacy"
  | "security"
  | "multisig"
  | "tokens"
  | "liquidity"
  | "wallets";

export type MigrationPartner = {
  /** Also the i18n key for an optional offer: partners.offers.<id> */
  id: string;
  name: string;
  url: string;
  status: PartnerStatus;
  supports: PartnerSupport[];
  /** Omit when the company has no ecosystem-data record yet; the name renders as text. */
  companyId?: CompanyId;
  /** Extra links shown in the partner's row; labels live in partners.resources.<key>. */
  resources?: { key: string; url: string }[];
};

/** Listed in this order; live partners first so the public table leads with them. */
export const PARTNERS: MigrationPartner[] = [
  {
    id: "helius",
    name: "Helius",
    url: "https://www.helius.dev",
    status: "live",
    supports: ["rpc", "privacy"],
    resources: [
      {
        key: "heliusSolanaVsEthereum",
        url: "https://www.helius.dev/solana-vs-ethereum",
      },
      {
        key: "heliusPrivacyDocs",
        url: "https://www.helius.dev/docs/privacy",
      },
      {
        key: "heliusWalletIntegration",
        url: "https://www.helius.dev/docs/privacy/integration/wallet",
      },
    ],
  },
  {
    id: "quicknode",
    name: "QuickNode",
    url: "https://www.quicknode.com",
    status: "live",
    supports: ["rpc"],
    companyId: "quicknode",
  },
  {
    id: "harmonic",
    name: "Harmonic Aristotle",
    url: "https://www.harmonic.fun/aristotle/",
    status: "live",
    supports: ["security"],
    resources: [
      {
        key: "harmonicAristotleCredits",
        url: "https://form.typeform.com/to/kXEFtTiu",
      },
    ],
  },
  {
    id: "squads",
    name: "Squads",
    url: "https://squads.xyz/multisig",
    status: "live",
    supports: ["multisig"],
    companyId: "squads",
  },
  {
    id: "triton",
    name: "Triton One",
    url: "https://triton.one",
    status: "pending",
    supports: ["rpc"],
    companyId: "triton",
  },
  {
    id: "ottersec",
    name: "OtterSec",
    url: "https://osec.io",
    status: "pending",
    supports: ["security"],
  },
  {
    id: "cantina",
    name: "Cantina",
    url: "https://cantina.xyz",
    status: "pending",
    supports: ["security"],
  },
  {
    // Native Solana tokens: issue a new token and move holders over with a
    // claim or airdrop, rather than bridging the old one.
    id: "metaplex",
    name: "Metaplex",
    url: "https://www.metaplex.com",
    status: "pending",
    supports: ["tokens"],
    companyId: "metaplex",
  },
  {
    id: "streamflow",
    name: "Streamflow",
    url: "https://streamflow.finance",
    status: "pending",
    supports: ["tokens"],
    companyId: "streamflow",
  },
  {
    id: "jupiter",
    name: "Jupiter",
    url: "https://jup.ag",
    status: "pending",
    supports: ["liquidity"],
    companyId: "jupiter",
  },
  {
    id: "raydium",
    name: "Raydium",
    url: "https://raydium.io",
    status: "pending",
    supports: ["liquidity"],
    companyId: "raydium",
  },
  {
    id: "meteora",
    name: "Meteora",
    url: "https://www.meteora.ag",
    status: "pending",
    supports: ["liquidity"],
  },
  {
    id: "solflare",
    name: "Solflare",
    url: "https://www.solflare.com",
    status: "pending",
    supports: ["wallets"],
    companyId: "solflare",
  },
  {
    id: "backpack",
    name: "Backpack",
    url: "https://backpack.app",
    status: "pending",
    supports: ["wallets"],
  },
  {
    id: "phantom",
    name: "Phantom",
    url: "https://phantom.com",
    status: "pending",
    supports: ["wallets"],
    companyId: "phantom",
  },
];

export function getPartnerLogoSrc(partner: MigrationPartner) {
  if (!partner.companyId) return undefined;
  // Prefer the white monotone mark made for dark surfaces; fall back to the
  // default logo, which the card renders white with a CSS filter.
  return getCompanyLogoSrc(partner.companyId, { id: "breakpoint-2026-white" });
}

export function getVisiblePartners(showPending: boolean) {
  return PARTNERS.filter((partner) => partner.status === "live" || showPending);
}
