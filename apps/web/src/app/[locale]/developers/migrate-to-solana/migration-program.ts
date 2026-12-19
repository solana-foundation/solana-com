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

/**
 * Companies that want to be listed open a pull request adding themselves to
 * PARTNERS below. GitHub's edit view forks the repo and opens the PR for them.
 */
export const PARTNER_APPLICATION_URL =
  "https://github.com/solana-foundation/solana-com/edit/main/apps/web/src/app/%5Blocale%5D/developers/migrate-to-solana/migration-program.ts";

/** Recurring migration office hours (event page or calendar). */
export const OFFICE_HOURS_URL = "";

/** Directories for teams that want to compare more providers than the partners. */
export const RPC_DIRECTORY_URL = "/rpc";
export const WALLET_DIRECTORY_URL = "/wallets";

/** What a partner helps with; labels live in partners.supports.<key>. */
export type PartnerSupport =
  | "engineering"
  | "rpc"
  | "privacy"
  | "security"
  | "multisig"
  | "tokens"
  | "liquidity";

export type MigrationPartner = {
  /**
   * Also the i18n key for an optional offer (partners.offers.<id>), shown only
   * for partners who agreed to work with teams from the form, and an optional
   * description (partners.notes.<id>).
   */
  id: string;
  name: string;
  url: string;
  supports: PartnerSupport[];
  /** Omit when the company has no ecosystem-data record yet; the name renders as text. */
  companyId?: CompanyId;
  /** Kept in the config but not shown on the page, e.g. until confirmed. */
  hidden?: boolean;
  /** Extra links shown in the partner's row; labels live in partners.resources.<key>. */
  resources?: { key: string; url: string }[];
};

/** Migration partners, listed in this order. Partners with an offer lead the table. */
export const PARTNERS: MigrationPartner[] = [
  {
    id: "helius",
    name: "Helius",
    url: "https://www.helius.dev",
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
    supports: ["rpc"],
    companyId: "quicknode",
    resources: [
      {
        key: "quicknodeSolanaRpc",
        url: "https://www.quicknode.com/chains/solana",
      },
    ],
  },
  {
    id: "harmonic",
    name: "Harmonic Aristotle",
    url: "https://www.harmonic.fun/aristotle/",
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
    supports: ["multisig"],
    companyId: "squads",
  },
  {
    id: "exo",
    name: "Exo Technologies",
    url: "https://exotechnologies.xyz",
    supports: ["engineering"],
    companyId: "exo-technologies",
    resources: [
      {
        key: "exoMigrationAssessment",
        url: "https://exotechnologies.xyz/contact",
      },
    ],
  },
  {
    id: "moonsong",
    name: "Moonsong Labs",
    url: "https://moonsonglabs.com/",
    supports: ["engineering"],
  },
  {
    id: "ethereal",
    name: "Ethereal Labs",
    url: "https://www.ethereallabs.io/",
    supports: ["engineering"],
  },
  {
    id: "ottersec",
    hidden: true,
    name: "OtterSec",
    url: "https://osec.io",
    supports: ["security"],
  },
  {
    id: "cantina",
    name: "Cantina",
    url: "https://www.cantina.security/",
    supports: ["security"],
  },
  {
    // Native Solana tokens: issue a new token and move holders over with a
    // claim or airdrop, rather than bridging the old one.
    id: "metaplex",
    hidden: true,
    name: "Metaplex",
    url: "https://www.metaplex.com",
    supports: ["tokens"],
    companyId: "metaplex",
  },
  {
    id: "streamflow",
    hidden: true,
    name: "Streamflow",
    url: "https://streamflow.finance",
    supports: ["tokens"],
    companyId: "streamflow",
  },
  {
    // Made by Wormhole Labs: brings assets from other chains to Solana with
    // liquidity from launch.
    id: "sunrise",
    hidden: true,
    name: "Sunrise",
    url: "https://sunrise.xyz/",
    supports: ["tokens", "liquidity"],
    companyId: "sunrise",
  },
  {
    id: "jupiter",
    hidden: true,
    name: "Jupiter",
    url: "https://jup.ag",
    supports: ["liquidity"],
    companyId: "jupiter",
  },
  {
    id: "raydium",
    hidden: true,
    name: "Raydium",
    url: "https://raydium.io",
    supports: ["liquidity"],
    companyId: "raydium",
  },
  {
    id: "meteora",
    hidden: true,
    name: "Meteora",
    url: "https://www.meteora.ag",
    supports: ["liquidity"],
  },
];

export function getPartnerLogoSrc(partner: MigrationPartner) {
  if (!partner.companyId) return undefined;
  // Prefer the white monotone mark made for dark surfaces; fall back to the
  // default logo, which the card renders white with a CSS filter.
  return getCompanyLogoSrc(partner.companyId, { id: "breakpoint-2026-white" });
}

/** Partners shown on the page, in config order. */
export function getVisiblePartners() {
  return PARTNERS.filter((partner) => !partner.hidden);
}
