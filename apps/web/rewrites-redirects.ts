import {
  MEDIA_APP_URL,
  DOCS_APP_URL,
  templatesAppUrl,
  ACCELERATE_APP_URL,
  BREAKPOINT_APP_URL,
  BREAKPOINT_BADGE_URL,
  BUILDER_APP_URL,
  QUANTUM_READINESS_URL,
} from "./apps-urls";
import { locales } from "@workspace/i18n/config";

const LOCALE_REGEX = locales.join("|");

type RedirectInput = {
  source: string;
  destination: string;
  localeDestination?: string;
  permanent?: boolean;
};

type LocaleRedirect = RedirectInput & { locale: false };

/**
 * Generates both bare-path and locale-prefixed versions of each redirect.
 * - For internal destinations: `:locale` param is prepended to both source and destination
 * - `localeDestination` overrides that destination when the resource exists only at the root
 * - For external destinations (http/https): `:locale` param is only prepended to source
 * - All generated redirects use `locale: false` for explicit path control
 */
function withLocaleRedirects(redirects: RedirectInput[]): LocaleRedirect[] {
  return redirects.flatMap(
    ({ source, destination, localeDestination: override, ...rest }) => {
      const isExternalDest =
        destination.startsWith("https://") || destination.startsWith("http://");

      const localeDestination =
        override ??
        (isExternalDest
          ? destination
          : destination.startsWith("/")
            ? `/:locale${destination}`
            : `/:locale/${destination}`);

      return [
        // Bare path (e.g. /brand → /branding)
        { source, destination, locale: false, ...rest },
        // Locale-prefixed (e.g. /:locale/brand → /:locale/branding)
        {
          source: `/:locale(${LOCALE_REGEX})${source}`,
          destination: localeDestination,
          locale: false,
          ...rest,
        },
      ];
    },
  );
}

/**
 * Adds a `.md` twin for each redirect so the raw-markdown variants of moved
 * pages (served via the docs app's markdown middleware) keep working.
 * Skipped for external destinations. Anchors are preserved after the `.md`
 * suffix.
 */
function withMdVariants(redirects: RedirectInput[]): RedirectInput[] {
  return redirects.flatMap((redirect) => {
    const { source, destination } = redirect;
    const isExternalDest =
      destination.startsWith("https://") || destination.startsWith("http://");
    if (isExternalDest) {
      return [redirect];
    }
    const markdownDestination = destination.replace(/(#|$)/, ".md$1");
    return [
      redirect,
      { ...redirect, source: `${source}.md`, destination: markdownDestination },
    ];
  });
}

/**
 * The /developers/guides section was dissolved in the docs restructure.
 * Every page has a specific destination - mapped page by page, never a
 * blanket redirect. Do not remove entries: external links and AI agents
 * hold these URLs indefinitely.
 */
const dissolvedGuideRedirects: RedirectInput[] = withMdVariants([
  // Section and category indexes
  { source: "/developers/guides", destination: "/docs" },
  { source: "/developers/guides/advanced", destination: "/docs" },
  {
    source: "/developers/guides/games",
    destination:
      "/developers/cookbook/games/getting-started-with-game-development",
  },
  {
    source: "/developers/guides/getstarted",
    destination: "/docs/intro/quick-start",
  },
  {
    source: "/developers/guides/dapps",
    destination: "/developers/bootcamp/fullstack-apps",
  },
  {
    source: "/developers/guides/depin",
    destination: "/developers/cookbook/depin",
  },
  {
    source: "/developers/guides/token-extensions",
    destination: "/docs/tokens/extensions",
  },
  // advanced/* → verticals, programs, tools, and cookbook
  {
    source: "/developers/guides/advanced/acl",
    destination: "/docs/tokenization/token-acl",
  },
  {
    source: "/developers/guides/advanced/dvp",
    destination: "/docs/tokenization/dvp",
  },
  {
    source: "/developers/guides/advanced/nav-strikes",
    destination: "/docs/tokenization/nav-strikes",
  },
  {
    source: "/developers/guides/advanced/exchange",
    destination: "/docs/defi/exchange",
  },
  {
    source: "/developers/guides/advanced/mev-protection",
    destination: "/docs/defi/mev-protection",
  },
  {
    source: "/developers/guides/advanced/stake-weighted-qos",
    destination: "/docs/defi/stake-weighted-qos",
  },
  {
    source: "/developers/guides/advanced/idls",
    destination: "/docs/programs/idls",
  },
  {
    source: "/developers/guides/advanced/actions",
    destination: "/docs/tools",
  },
  {
    source: "/developers/guides/advanced/security-best-practices",
    destination: "/docs/tools/security",
  },
  {
    source: "/developers/guides/advanced/confirmation",
    destination: "/developers/cookbook/transactions/confirmation",
  },
  {
    source: "/developers/guides/advanced/retry",
    destination: "/developers/cookbook/transactions/retry",
  },
  {
    source: "/developers/guides/advanced/versions",
    destination: "/developers/cookbook/transactions/versions",
  },
  {
    source: "/developers/guides/advanced/lookup-tables",
    destination: "/developers/cookbook/transactions/lookup-tables",
  },
  {
    source: "/developers/guides/advanced/introduction-to-durable-nonces",
    destination: "/developers/cookbook/transactions/durable-nonces",
  },
  {
    source: "/developers/guides/advanced/how-to-optimize-compute",
    destination: "/developers/cookbook/transactions/optimize-compute",
  },
  {
    source: "/developers/guides/advanced/auto-approve",
    destination: "/developers/cookbook/wallets/auto-approve",
  },
  // dapps and depin → bootcamp
  {
    source: "/developers/guides/dapps/journal",
    destination: "/developers/cookbook/development/crud-dapp",
  },
  {
    source: "/developers/guides/depin/getting-started",
    destination: "/developers/cookbook/depin",
  },
  // games/* → cookbook games category
  {
    source: "/developers/guides/games/energy-system",
    destination: "/developers/cookbook/games/energy-system",
  },
  {
    source: "/developers/guides/games/game-examples",
    destination: "/developers/cookbook/games/game-examples",
  },
  {
    source: "/developers/guides/games/getting-started-with-game-development",
    destination:
      "/developers/cookbook/games/getting-started-with-game-development",
  },
  {
    source: "/developers/guides/games/hello-world",
    destination: "/developers/cookbook/games/hello-world",
  },
  {
    source: "/developers/guides/games/interact-with-tokens",
    destination: "/developers/cookbook/games/interact-with-tokens",
  },
  {
    source: "/developers/guides/games/nfts-in-games",
    destination: "/developers/cookbook/games/nfts-in-games",
  },
  {
    source: "/developers/guides/games/porting-anchor-to-unity",
    destination: "/developers/cookbook/games/porting-anchor-to-unity",
  },
  {
    source: "/developers/guides/games/saving-game-state",
    destination: "/developers/cookbook/games/saving-game-state",
  },
  {
    source: "/developers/guides/games/store-sol-in-pda",
    destination: "/developers/cookbook/games/store-sol-in-pda",
  },
  // getstarted/* → payments, tools, cookbook
  {
    source: "/developers/guides/getstarted/intro-to-x402",
    destination: "/docs/payments/agentic-payments/x402",
  },
  {
    source: "/developers/guides/getstarted/build-a-x402-facilitator",
    destination: "/docs/tools/x402-facilitator",
  },
  {
    // The AI agents guide is the docs' Tools > AI page (not "Build with AI
    // agents", intro/coding-with-agents).
    source: "/developers/guides/getstarted/intro-to-ai",
    destination: "/developers/docs/tools/ai",
  },
  {
    source: "/developers/guides/getstarted/how-to-verify-a-token",
    destination: "/docs/tokens/how-to-verify-a-token",
  },
  {
    source: "/developers/guides/getstarted/tokens",
    destination: "/docs/tokens",
  },
  {
    source: "/developers/guides/getstarted/actions",
    destination: "/docs/tools",
  },
  {
    source: "/developers/guides/getstarted/solana-token-airdrop-and-faucets",
    destination: "/developers/cookbook/development/airdrops-and-faucets",
  },
  {
    source: "/developers/guides/getstarted/supabase-auth-guide",
    destination: "/developers/cookbook/wallets/supabase-auth",
  },
  {
    source: "/developers/guides/permissioned-environments",
    destination: "https://launch.solana.com/products/private-channels",
  },
  // token-extensions/* → tokens extensions reference
  {
    source: "/developers/guides/token-extensions/transfer-hook",
    destination: "/docs/tokens/extensions/transfer-hook",
  },
  {
    source: "/developers/guides/token-extensions/dynamic-meta-data-nft",
    destination: "/docs/tokens/extensions/dynamic-metadata-nft",
  },
]);

const movedDocsRedirects: RedirectInput[] = withMdVariants([
  {
    source: "/docs/payments/agentic-payments/intro-to-x402",
    destination: "/docs/payments/agentic-payments/x402",
  },
  {
    source: "/docs/payments/agentic-payments/x402-quickstart",
    destination: "/docs/payments/agentic-payments/x402/making-a-payment",
  },
  {
    source: "/docs/payments/agentic-payments/x402-facilitator",
    destination: "/docs/tools/x402-facilitator",
  },
  {
    // /docs/tools/ai is a docs page again (Build onchain AI agents). Links
    // from before #1771 to its old sections (now intro/coding-with-agents)
    // are sent there by the docs app's legacy anchors.
    source: "/docs/tools/ai",
    destination: "/developers/docs/tools/ai",
  },
  {
    source: "/docs/references",
    destination: "/docs/references/clusters",
  },
  {
    // Page was renamed during the tokens docs restructure; old URL is
    // still indexed/bookmarked and 404s without this redirect.
    source: "/docs/tokens/spl-token-basics",
    destination: "/docs/tokens/quickstart",
  },
  {
    source: "/docs/clients/javascript",
    destination: "/docs/clients/official/javascript",
  },
  {
    source: "/docs/clients/game-sdks",
    destination: "/docs/clients/community/game-sdks",
  },
  {
    source: "/docs/clients/go",
    destination: "/docs/clients/community/go",
  },
  {
    source: "/docs/clients/java",
    destination: "/docs/clients/community/java",
  },
  {
    source: "/docs/clients/python",
    destination: "/docs/clients/community/python",
  },
  {
    source: "/docs/clients/rust",
    destination: "/docs/clients/official/rust",
  },
  {
    source: "/docs/frontend/kit",
    destination: "/docs/frontend/client",
  },
  {
    source: "/docs/intro/quick-start/cross-program-invocation",
    destination: "/docs/core/cpi",
  },
  {
    source: "/docs/intro/quick-start/deploying-programs",
    destination: "/docs/intro/quick-start/build-first-program",
  },
  {
    source: "/docs/intro/quick-start/program-derived-address",
    destination: "/docs/core/pda",
  },
  {
    source: "/docs/references/economics/staking",
    destination: "/docs/references/staking",
  },
  {
    source: "/docs/advanced/actions",
    destination: "/docs/tools",
  },
  {
    source: "/developers/guides/token-extensions/confidential-transfer",
    destination: "/docs/tokens/extensions/confidential-transfer",
  },
]);

/**
 * The badge site is English only: locale-prefixed URLs go to the one page
 * (not through withLocaleRedirects: its bare-path twins would redirect to themselves).
 */
const breakpointBadgeLocaleRedirects: LocaleRedirect[] = [
  {
    source: `/:locale(${LOCALE_REGEX})/breakpoint/badge`,
    destination: "/breakpoint/badge",
    locale: false,
    permanent: false,
  },
  {
    source: `/:locale(${LOCALE_REGEX})/breakpoint/badge/:path*`,
    destination: "/breakpoint/badge/:path*",
    locale: false,
    permanent: false,
  },
];

const breakpointSubrouteRedirects: RedirectInput[] = [
  { source: "/agenda", destination: "/breakpoint/schedule" },
  { source: "/faq", destination: "/breakpoint/faq" },
  { source: "/registration", destination: "/breakpoint/registration" },
  { source: "/schedule", destination: "/breakpoint/schedule" },
  { source: "/speakers", destination: "/breakpoint/speakers" },
  { source: "/sponsors", destination: "/breakpoint/sponsors" },
  { source: "/tickets", destination: "/breakpoint/registration" },
  { source: "/travel", destination: "/breakpoint/travel" },
  { source: "/breakpoint/tickets", destination: "/breakpoint/registration" },
];

/**
 * The chain migration guides moved into the developer docs, under the Migrate
 * to Solana tab (/developers/docs/migrate-to-solana). Every URL they have had
 * redirects straight to its docs page: external links and AI agents hold
 * them indefinitely. Specific pages come before the catch-alls.
 */
const chainMigrationRedirects: RedirectInput[] = [
  // /developers/migrate-to-solana itself stays on the web app: it's the
  // migration program page (partners, launch support, grants), which links
  // to these guides.
  {
    source: "/developers/migrate-to-solana/ethereum",
    destination: "/developers/docs/migrate-to-solana/ethereum",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/complete-guide",
    destination: "/developers/docs/migrate-to-solana/ethereum/complete-guide",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/erc-standards",
    destination: "/developers/docs/migrate-to-solana/ethereum/standards",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/cosmos",
    destination: "/developers/docs/migrate-to-solana/cosmos/cosmwasm",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/cosmwasm",
    destination: "/developers/docs/migrate-to-solana/cosmos/cosmwasm",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/cosmos/cosmwasm",
    destination: "/developers/docs/migrate-to-solana/cosmos/cosmwasm",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/cosmos/app-chain",
    destination: "/developers/docs/migrate-to-solana/cosmos/app-chain",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/cosmos/app-chain/halt-and-claim",
    destination:
      "/developers/docs/migrate-to-solana/cosmos/app-chain/halt-and-claim",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/cosmos/app-chain/ibc-bridge",
    destination:
      "/developers/docs/migrate-to-solana/cosmos/app-chain/ibc-bridge",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/erc20",
    destination: "/developers/docs/migrate-to-solana/ethereum/standards/erc20",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/erc721",
    destination: "/developers/docs/migrate-to-solana/ethereum/standards/erc721",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/erc1155",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/standards/erc1155",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/erc2981",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/standards/erc2981",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/erc4337",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/standards/erc4337",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/erc3643",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/standards/erc3643",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/erc4626",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/standards/erc4626",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/eip2612",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/standards/eip2612",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/erc5192",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/standards/erc5192",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/erc6551",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/standards/erc6551",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/eip712",
    destination: "/developers/docs/migrate-to-solana/ethereum/standards/eip712",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/eip1967",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/standards/eip1967",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/consensus",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/complete-guide#consensus",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/accounts",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/complete-guide#accounts",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/smart-contracts",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/complete-guide#programs",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/client-differences",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/complete-guide#clients-and-nodes",
    permanent: true,
  },
  {
    source: "/developers/migrate-to-solana/:path+",
    destination: "/developers/docs/migrate-to-solana",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm",
    destination: "/developers/docs/migrate-to-solana/ethereum",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/complete-guide",
    destination: "/developers/docs/migrate-to-solana/ethereum/complete-guide",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/erc20",
    destination: "/developers/docs/migrate-to-solana/ethereum/standards/erc20",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/erc721",
    destination: "/developers/docs/migrate-to-solana/ethereum/standards/erc721",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/erc4337",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/standards/erc4337",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/erc3643",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/standards/erc3643",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/erc4626",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/standards/erc4626",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/eip2612",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/standards/eip2612",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/erc-standards",
    destination: "/developers/docs/migrate-to-solana/ethereum/standards",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/erc1155",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/standards/erc1155",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/erc2981",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/standards/erc2981",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/erc5192",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/standards/erc5192",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/erc6551",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/standards/erc6551",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/eip712",
    destination: "/developers/docs/migrate-to-solana/ethereum/standards/eip712",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/eip1967",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/standards/eip1967",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/consensus",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/complete-guide#consensus",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/accounts",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/complete-guide#accounts",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/smart-contracts",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/complete-guide#programs",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/client-differences",
    destination:
      "/developers/docs/migrate-to-solana/ethereum/complete-guide#clients-and-nodes",
    permanent: true,
  },
  {
    source: "/developers/evm-to-svm/:path+",
    destination: "/developers/docs/migrate-to-solana/ethereum",
    permanent: true,
  },
  {
    source: "/developers/cosmos-to-svm",
    destination: "/developers/docs/migrate-to-solana/cosmos/cosmwasm",
    permanent: true,
  },
];

/**
 * The Quantum Readiness Challenges site is English only, like the badge site.
 * It first launched at /quantum/readiness-challenge (no "s"); those links move too.
 */
const quantumReadinessLocaleRedirects: LocaleRedirect[] = [
  {
    source: "/quantum/readiness-challenge",
    destination: "/quantum/readiness-challenges",
    locale: false,
    permanent: true,
  },
  {
    source: "/quantum/readiness-challenge/:path*",
    destination: "/quantum/readiness-challenges/:path*",
    locale: false,
    permanent: true,
  },
  {
    source: `/:locale(${LOCALE_REGEX})/quantum/readiness-challenges`,
    destination: "/quantum/readiness-challenges",
    locale: false,
    permanent: false,
  },
  {
    source: `/:locale(${LOCALE_REGEX})/quantum/readiness-challenges/:path*`,
    destination: "/quantum/readiness-challenges/:path*",
    locale: false,
    permanent: false,
  },
];

export default {
  rewrites: {
    beforeFiles: [
      // Quantum Readiness Challenges (a separate Vercel project, path kept)
      {
        source: "/quantum/readiness-challenges",
        destination: `${QUANTUM_READINESS_URL}/quantum/readiness-challenges`,
        locale: false,
      },
      {
        source: "/quantum/readiness-challenges/:path*",
        destination: `${QUANTUM_READINESS_URL}/quantum/readiness-challenges/:path*`,
        locale: false,
      },
      // Breakpoint badge site, before the Breakpoint app's catch-all below
      {
        source: "/breakpoint/badge",
        destination: `${BREAKPOINT_BADGE_URL}/breakpoint/badge`,
        locale: false,
      },
      {
        source: "/breakpoint/badge/:path*",
        destination: `${BREAKPOINT_BADGE_URL}/breakpoint/badge/:path*`,
        locale: false,
      },
      {
        source: "/breakpoint",
        destination: `${BREAKPOINT_APP_URL}/breakpoint`,
        locale: false,
      },
      // everything underneath
      {
        source: "/breakpoint/:path*",
        destination: `${BREAKPOINT_APP_URL}/breakpoint/:path*`,
        locale: false,
      },
      // Breakpoint app – locale-prefixed
      {
        source: "/:locale/breakpoint",
        destination: `${BREAKPOINT_APP_URL}/:locale/breakpoint`,
        locale: false,
      },
      {
        source: "/:locale/breakpoint/:path*",
        destination: `${BREAKPOINT_APP_URL}/:locale/breakpoint/:path*`,
        locale: false,
      },
      {
        source: "/breakpoint-assets/:path+",
        destination: `${BREAKPOINT_APP_URL}/breakpoint-assets/:path+`,
        locale: false,
      },
      // Media app rewrites - new routes. The CMS (/keystatic) is deliberately
      // not proxied: editor cookies must stay on the media host, not solana.com.
      {
        source: "/news",
        destination: `${MEDIA_APP_URL}/news`,
        locale: false,
      },
      {
        source: "/news/:path*",
        destination: `${MEDIA_APP_URL}/news/:path*`,
        locale: false,
      },
      {
        source: "/changelog",
        destination: `${MEDIA_APP_URL}/changelog`,
        locale: false,
      },
      {
        source: "/changelog/:path*",
        destination: `${MEDIA_APP_URL}/changelog/:path*`,
        locale: false,
      },
      {
        source: "/reports",
        destination: `${MEDIA_APP_URL}/reports`,
        locale: false,
      },
      {
        source: "/reports/:path*",
        destination: `${MEDIA_APP_URL}/reports/:path*`,
        locale: false,
      },
      {
        source: "/podcasts",
        destination: `${MEDIA_APP_URL}/podcasts`,
        locale: false,
      },
      {
        source: "/podcasts/:path*",
        destination: `${MEDIA_APP_URL}/podcasts/:path*`,
        locale: false,
      },
      {
        source: "/:locale/news",
        destination: `${MEDIA_APP_URL}/:locale/news`,
        locale: false,
      },
      {
        source: "/:locale/news/:path*",
        destination: `${MEDIA_APP_URL}/:locale/news/:path*`,
        locale: false,
      },
      {
        source: "/:locale/changelog",
        destination: `${MEDIA_APP_URL}/:locale/changelog`,
        locale: false,
      },
      {
        source: "/:locale/changelog/:path*",
        destination: `${MEDIA_APP_URL}/:locale/changelog/:path*`,
        locale: false,
      },
      {
        source: "/:locale/reports",
        destination: `${MEDIA_APP_URL}/:locale/reports`,
        locale: false,
      },
      {
        source: "/:locale/reports/:path*",
        destination: `${MEDIA_APP_URL}/:locale/reports/:path*`,
        locale: false,
      },
      {
        source: "/:locale/podcasts",
        destination: `${MEDIA_APP_URL}/:locale/podcasts`,
        locale: false,
      },
      {
        source: "/:locale/podcasts/:path*",
        destination: `${MEDIA_APP_URL}/:locale/podcasts/:path*`,
        locale: false,
      },
      {
        source: "/upgrade",
        destination: `${MEDIA_APP_URL}/upgrades`,
        locale: false,
      },
      {
        source: "/upgrades",
        destination: `${MEDIA_APP_URL}/upgrades`,
        locale: false,
      },
      {
        source: "/upgrades/:path+",
        destination: `${MEDIA_APP_URL}/upgrades/:path+`,
        locale: false,
      },
      {
        source: "/:locale/upgrade",
        destination: `${MEDIA_APP_URL}/:locale/upgrades`,
        locale: false,
      },
      {
        source: "/:locale/upgrades",
        destination: `${MEDIA_APP_URL}/:locale/upgrades`,
        locale: false,
      },
      {
        source: "/:locale/upgrades/:path+",
        destination: `${MEDIA_APP_URL}/:locale/upgrades/:path+`,
        locale: false,
      },
      {
        source: "/api/developer-updates/latest",
        destination: `${MEDIA_APP_URL}/api/developer-updates/latest`,
        locale: false,
      },
      {
        source: "/api/changelog/:path*",
        destination: `${MEDIA_APP_URL}/api/changelog/:path*`,
        locale: false,
      },
      {
        source: "/api/posts/:path*",
        destination: `${MEDIA_APP_URL}/api/posts/:path*`,
        locale: false,
      },
      {
        source: "/api/reports/:path*",
        destination: `${MEDIA_APP_URL}/api/reports/:path*`,
        locale: false,
      },
      {
        source: "/api/links/:path*",
        destination: `${MEDIA_APP_URL}/api/links/:path*`,
        locale: false,
      },
      // Ask Solana (docs AI agent) proxy. The docs app owns the route handler
      // that injects X-Ask-Proxy-Secret before forwarding to the bot service.
      {
        source: "/api/ask/:path*",
        destination: `${DOCS_APP_URL}/api/ask/:path*`,
        locale: false,
      },
      // Proxy /_next/image requests for /uploads/* to the media app's image
      // optimizer. The web app's /_next/image reads from its own filesystem,
      // but /uploads/ files live in the media app's deployment.
      {
        source: "/_next/image",
        has: [{ type: "query", key: "url", value: "/uploads/(.*)" }],
        destination: `${MEDIA_APP_URL}/media-assets/_next/image`,
        locale: false,
      },
      // Media app assets (required for static assets with assetPrefix: "/media-assets")
      {
        source: "/media-assets/uploads/:path+",
        destination: `${MEDIA_APP_URL}/media-assets/uploads/:path+`,
        locale: false,
      },
      {
        source: "/media-assets/:path+",
        destination: `${MEDIA_APP_URL}/media-assets/:path+`,
        locale: false,
      },
      {
        source: "/uploads/:path+",
        destination: `${MEDIA_APP_URL}/media-assets/uploads/:path+`,
        locale: false,
      },
      // Templates app assets (required for static assets with assetPrefix: "/templates-assets")
      {
        source: "/templates-assets/:path+",
        destination: `${templatesAppUrl}/templates-assets/:path+`,
        locale: false,
      },
      // Accelerate app rewrites
      {
        source: "/accelerate",
        destination: `${ACCELERATE_APP_URL}/accelerate`,
        locale: false,
      },
      {
        source: "/accelerate/:path*",
        destination: `${ACCELERATE_APP_URL}/accelerate/:path*`,
        locale: false,
      },
      {
        source: "/:locale/accelerate",
        destination: `${ACCELERATE_APP_URL}/:locale/accelerate`,
        locale: false,
      },
      {
        source: "/:locale/accelerate/:path*",
        destination: `${ACCELERATE_APP_URL}/:locale/accelerate/:path*`,
        locale: false,
      },
      // Accelerate app Next.js optimizer/static (_next/*) paths
      {
        source: "/accelerate-assets/_next/:path+",
        destination: `${ACCELERATE_APP_URL}/_next/:path+`,
        locale: false,
      },
      // Accelerate app assets (required for static assets with assetPrefix: "/accelerate-assets")
      {
        source: "/accelerate-assets/images/:path+",
        destination: `${ACCELERATE_APP_URL}/images/:path+`,
        locale: false,
      },
      {
        source: "/accelerate-assets/:path+",
        destination: `${ACCELERATE_APP_URL}/accelerate-assets/:path+`,
        locale: false,
      },
      // Builder (BLDR) app rewrites
      {
        source: "/builder",
        destination: `${BUILDER_APP_URL}/builder`,
        locale: false,
      },
      {
        source: "/builder/:path*",
        destination: `${BUILDER_APP_URL}/builder/:path*`,
        locale: false,
      },
      {
        source: "/:locale/builder",
        destination: `${BUILDER_APP_URL}/:locale/builder`,
        locale: false,
      },
      {
        source: "/:locale/builder/:path*",
        destination: `${BUILDER_APP_URL}/:locale/builder/:path*`,
        locale: false,
      },
      // Builder app static files (assetPrefix: "/builder-assets")
      {
        source: "/builder-assets/:path+",
        destination: `${BUILDER_APP_URL}/builder-assets/:path+`,
        locale: false,
      },
      // Templates app rewrites (must come before general /developers rewrites)
      {
        source: "/developers/templates",
        destination: `${templatesAppUrl}/developers/templates`,
        locale: false,
      },
      {
        source: "/developers/templates/:path*",
        destination: `${templatesAppUrl}/developers/templates/:path*`,
        locale: false,
      },
      // Docs app assets (required for static assets with assetPrefix: "/docs-assets")
      {
        source: "/docs-assets/:path+",
        destination: `${DOCS_APP_URL}/docs-assets/:path+`,
        locale: false,
      },
      // Docs app rewrites
      {
        source: "/opengraph/:path+",
        destination: `${DOCS_APP_URL}/opengraph/:path+`,
        locale: false,
      },
      {
        source: "/llms.txt",
        destination: `${DOCS_APP_URL}/llms.txt`,
        locale: false,
      },
      {
        source: "/llms-full.txt",
        destination: `${DOCS_APP_URL}/llms-full.txt`,
        locale: false,
      },
      {
        source: "/docs",
        destination: `${DOCS_APP_URL}/docs`,
        locale: false,
      },
      {
        source: "/docs.md",
        destination: `${DOCS_APP_URL}/docs.md`,
        locale: false,
      },
      {
        source: "/docs/:path*.md",
        destination: `${DOCS_APP_URL}/docs/:path*.md`,
        locale: false,
      },
      {
        source: "/docs/:path*",
        destination: `${DOCS_APP_URL}/docs/:path*`,
        locale: false,
      },
      {
        source: "/developers",
        destination: `${DOCS_APP_URL}/developers`,
        locale: false,
      },
      {
        source: "/developers/:path*.md",
        destination: `${DOCS_APP_URL}/developers/:path*.md`,
        locale: false,
      },
      {
        source: "/developers/docs",
        destination: `${DOCS_APP_URL}/developers/docs`,
        locale: false,
      },
      {
        source: "/developers/docs/:path*",
        destination: `${DOCS_APP_URL}/developers/docs/:path*`,
        locale: false,
      },
      {
        source: "/developers/cookbook",
        destination: `${DOCS_APP_URL}/developers/cookbook`,
        locale: false,
      },
      {
        source: "/developers/cookbook/:path*",
        destination: `${DOCS_APP_URL}/developers/cookbook/:path*`,
        locale: false,
      },
      {
        source: "/developers/guides",
        destination: `${DOCS_APP_URL}/developers/guides`,
        locale: false,
      },
      {
        source: "/developers/guides/:path*",
        destination: `${DOCS_APP_URL}/developers/guides/:path*`,
        locale: false,
      },
      {
        source: "/developers/bootcamp",
        destination: `${DOCS_APP_URL}/developers/bootcamp`,
        locale: false,
      },
      {
        source: "/developers/bootcamp/:path*",
        destination: `${DOCS_APP_URL}/developers/bootcamp/:path*`,
        locale: false,
      },
      // Docs app API routes
      {
        source: "/api/demo/:path+",
        destination: `${DOCS_APP_URL}/api/demo/:path+`,
        locale: false,
      },
      {
        source: "/api/devnet-airdrop",
        destination: `${DOCS_APP_URL}/api/devnet-airdrop`,
        locale: false,
      },
      {
        source: "/api/slot-time/tip",
        destination: `${DOCS_APP_URL}/api/slot-time/tip`,
        locale: false,
      },
      {
        source: "/api/docs-search",
        destination: `${DOCS_APP_URL}/api/docs-search`,
        locale: false,
      },
      // Docs app with locale
      {
        source: "/:locale/docs",
        destination: `${DOCS_APP_URL}/:locale/docs`,
        locale: false,
      },
      {
        source: "/:locale/docs/:path*.md",
        destination: `${DOCS_APP_URL}/:locale/docs/:path*.md`,
        locale: false,
      },
      {
        source: "/:locale/docs/:path*",
        destination: `${DOCS_APP_URL}/:locale/docs/:path*`,
        locale: false,
      },
      {
        source: "/:locale/developers",
        destination: `${DOCS_APP_URL}/:locale/developers`,
        locale: false,
      },
      {
        source: "/:locale/developers/:path*.md",
        destination: `${DOCS_APP_URL}/:locale/developers/:path*.md`,
        locale: false,
      },
      {
        source: "/:locale/developers/docs",
        destination: `${DOCS_APP_URL}/:locale/developers/docs`,
        locale: false,
      },
      {
        source: "/:locale/developers/docs/:path*",
        destination: `${DOCS_APP_URL}/:locale/developers/docs/:path*`,
        locale: false,
      },
      {
        source: "/:locale/developers/cookbook",
        destination: `${DOCS_APP_URL}/:locale/developers/cookbook`,
        locale: false,
      },
      {
        source: "/:locale/developers/cookbook/:path*",
        destination: `${DOCS_APP_URL}/:locale/developers/cookbook/:path*`,
        locale: false,
      },
      {
        source: "/:locale/developers/guides",
        destination: `${DOCS_APP_URL}/:locale/developers/guides`,
        locale: false,
      },
      {
        source: "/:locale/developers/guides/:path*",
        destination: `${DOCS_APP_URL}/:locale/developers/guides/:path*`,
        locale: false,
      },
      {
        source: "/:locale/developers/bootcamp",
        destination: `${DOCS_APP_URL}/:locale/developers/bootcamp`,
        locale: false,
      },
      {
        source: "/:locale/developers/bootcamp/:path*",
        destination: `${DOCS_APP_URL}/:locale/developers/bootcamp/:path*`,
        locale: false,
      },
      // Hack the North – single-page masked proxy to the external HTN site
      {
        source: "/hack-the-north",
        destination: "https://solana-htn.com",
        locale: false,
      },
      {
        source: "/:locale/hack-the-north",
        destination: "https://solana-htn.com",
        locale: false,
      },
    ],
    afterFiles: [],
    fallback: [],
  },

  redirects: withLocaleRedirects([
    {
      source: "/accelerate/china",
      destination: "/accelerate",
      permanent: true,
    },
    {
      source: "/accelerate/china/:path*",
      destination: "/accelerate",
      permanent: true,
    },
    {
      source:
        "/uploads/posts/bits-to-bricks-crypto-security-michael-coates/heroImage.png",
      destination:
        "/uploads/posts/bits-to-bricks-crypto-security-michael-coates/heroImage.webp",
      permanent: true,
    },
    {
      source: "/uploads/posts/solana-changelog-september-18-2026/heroImage.png",
      destination:
        "/uploads/posts/solana-changelog-september-18-2026/heroImage.webp",
      permanent: true,
    },
    ...dissolvedGuideRedirects,
    ...movedDocsRedirects,
    ...chainMigrationRedirects,
    {
      source: "/universities",
      destination: "/university",
      permanent: true,
    },
    {
      source: "/universities/:path*",
      destination: "/university",
      permanent: true,
    },
    { source: "/brand", destination: "/branding" },
    { source: "/press", destination: "/branding" },
    { source: "/wallet", destination: "/wallets" },
    { source: "/case-studies", destination: "/news" },
    { source: "/news/tags/case-studies", destination: "/news" },
    {
      source: "/developers/moving-to-svm",
      destination: "/developers/docs/migrate-to-solana/ethereum",
    },
    {
      source: "/developers/moving-to-svm/cosmwasm",
      destination:
        "https://rustopian.dev/article/from-cosmwasm-to-solana-rust-blockchain-development",
    },
    {
      source: "/solana-wallets",
      destination: "/wallets",
      permanent: true,
    },
    // /upgrades is served by the media app
    { source: "/upgrade", destination: "/upgrades" },
    {
      source: "/upgrades/larger-transaction-size",
      destination: "/upgrades/larger-transaction-sizes",
    },
    {
      source: "/upgrades/alpenglow/dashboard",
      destination: "/upgrades/alpenglow",
      permanent: true,
    },

    // /scholars applications moved from the built-in form to Typeform
    {
      source: "/scholars/apply",
      destination: "https://solanafoundation.typeform.com/scholars",
    },

    { source: "/reddit", destination: "https://reddit.com/r/solana" },
    { source: "/telegram", destination: "https://t.me/solana" },
    {
      source: "/github",
      destination: "https://github.com/solana-foundation/solana-com",
    },
    { source: "/twitter", destination: "https://twitter.com/solana" },
    {
      source: "/youtube",
      destination: "https://www.youtube.com/SolanaFndn",
    },
    {
      source: "/discord",
      destination: "https://discord.gg/kBbATFA7PW",
    },
    {
      source: "/skyline",
      destination: "https://lu.ma/solana-nyc",
    },
    {
      source: "/solana_token_extensions_paper",
      destination:
        "https://drive.google.com/file/d/13u20-ItOcNXQpqlO3JHrC1eYhtz1PilE/view?usp=sharing",
    },
    {
      source: "/tokenized-equities",
      destination: "/reports/tokenized-equities",
    },
    { source: "/blog", destination: "/news" },
    { source: "/rss.xml", destination: "/news/rss.xml" },
    { source: "/rss", destination: "/news/rss.xml" },
    { source: "/feed.xml", destination: "/news/rss.xml" },
    {
      source: "/sitemap-0.xml",
      destination: "/sitemap.xml",
      localeDestination: "/sitemap.xml",
    },
    {
      source: "/sitemap-index.xml",
      destination: "/sitemap.xml",
      localeDestination: "/sitemap.xml",
    },
    {
      source: "/sitemap_index.xml",
      destination: "/sitemap.xml",
      localeDestination: "/sitemap.xml",
    },
    { source: "/news/tag/:path*", destination: "/news" },
    {
      source: "/news/solana-changelog-agave-v4-1-0-rpc-2-0-and-alpenglow",
      destination: "/news/solana-changelog-july-2-2026",
      permanent: true,
    },
    // /upgrades is now the source of truth for network upgrade status;
    // this hub post is retired.
    {
      source: "/news/solana-network-upgrades",
      destination: "/upgrades",
    },
    {
      source: "/news/solana-scaffold-part-1-wallet-adapter",
      destination:
        "/developers/guides/getstarted/full-stack-solana-development",
    },
    {
      source: "/news/solana-scaffold-part-2-wallet-balance",
      destination:
        "/developers/guides/getstarted/full-stack-solana-development",
    },
    {
      source: "/news/getting-started-with-solana-development",
      destination: "/docs/intro/dev",
    },
    {
      source: "/install",
      destination: "/docs/intro/installation",
    },
    {
      source: "/cli",
      destination:
        "/developers/docs/intro/installation/dependencies#install-solana-cli",
    },
    {
      source: "/setup",
      destination: "/docs/intro/installation",
    },
    {
      source: "/simd",
      destination:
        "https://github.com/solana-foundation/solana-improvement-documents",
    },
    { source: "/disclaimer", destination: "/tos" },
    { source: "/ecosystem/:path+", destination: "/ecosystem" },
    { source: "/lolla", destination: "/" },
    { source: "/solana-pay", destination: "/docs/tools/solana-pay" },
    { source: "/solanapay", destination: "/docs/tools/solana-pay" },
    { source: "/pay", destination: "/docs/tools/solana-pay" },
    { source: "/mobile", destination: "https://solanamobile.com/" },
    {
      source: "/podcast",
      destination: "/podcasts",
    },
    {
      source: "/validated",
      destination: "/podcasts/validated-with-austin-federa",
    },
    {
      source: "/validated/:path*",
      destination: "/podcasts/validated-with-austin-federa",
    },
    { source: "/careers", destination: "https://jobs.solana.com" },
    { source: "/jobs", destination: "https://jobs.solana.com" },
    {
      source: "/austin",
      destination: "https://calendly.com/solana-austin",
    },
    {
      source: "/dev-update",
      destination:
        "https://solana.us17.list-manage.com/subscribe?u=dc5b8a6eb6dc3d737579c03c9&id=4a4784c804",
    },
    { source: "/hackathon", destination: "/hackathons" },
    { source: "/ignition", destination: "/hackathons" },
    { source: "/solanaszn", destination: "/hackathons" },
    { source: "/wormhole-hackathon", destination: "/hackathons" },
    { source: "/defi", destination: "/hackathons" },
    { source: "/riptide(.*)", destination: "/hackathons" },
    { source: "/summercamp(.*)", destination: "/hackathons" },
    { source: "/grizzlython(.*)", destination: "/hackathons" },
    { source: "/hyperdrive(.*)", destination: "/hackathons" },
    { source: "/developers/ai", destination: "/solutions/ai" },
    { source: "/ai", destination: "/solutions/ai" },
    { source: "/developer", destination: "/developers" },
    { source: "/token22", destination: "/solutions/token-extensions" },
    {
      source: "/solutions/token22",
      destination: "/solutions/token-extensions",
    },
    {
      source: "/tokenextensions",
      destination: "/solutions/token-extensions",
    },
    {
      source: "/solutions/tokenextensions",
      destination: "/solutions/token-extensions",
    },
    {
      source: "/token-extensions",
      destination: "/solutions/token-extensions",
    },
    {
      source: "/solutions/commerce-and-payments",
      destination: "/solutions/institutional-payments",
    },
    {
      source: "/solutions/games-tooling",
      destination:
        "/developers/cookbook/games/getting-started-with-game-development",
    },
    {
      source: "/solutions/solana-permissioned-environments",
      destination: "https://launch.solana.com/products/contra",
    },
    {
      source: "/solutions/actions",
      destination: "/solutions",
    },
    {
      source: "/2024-outlook",
      destination: "/2024outlook",
    },
    {
      source: "/community/report-2024-newsletter-sign-up",
      destination: "/news/state-of-solana-breakpoint-2024",
      permanent: true,
    },
    {
      source: "/nftshowdown",
      destination: "/news/solana-nft-showdown-winners",
      permanent: true,
    },
    {
      source: "/playgg",
      destination: "/news/solana-solstice-2023-community-review",
      permanent: true,
    },
    {
      source: "/collective",
      destination: "https://www.solanacollective.com/",
    },
    {
      source: "/meta",
      destination: "/",
    },
    {
      source: "/developers/guides/getstarted/setup-local-development",
      destination: "/docs/intro/installation",
    },
    {
      source: "/environment",
      destination: "https://climate.solana.com/",
    },
    ...breakpointSubrouteRedirects,
    { source: "/breakpoint/side-events", destination: "/breakpoint" },
    {
      source: "/verifiable-builds",
      destination:
        "/docs/programs/verified-builds#install-the-solana-verify-cli",
    },
    // content redirects:
    {
      source: "/docs/actions",
      destination: "/docs/tools",
    },
    {
      source: "/docs/blinks",
      destination: "/docs/tools",
    },
    {
      source: "/docs/advanced/blinks",
      destination: "/docs/tools",
    },
    {
      source: "/docs/advanced",
      destination: "/docs/advanced/confirmation",
    },
    {
      source: "/docs/core/transactions/confirmation",
      destination: "/docs/advanced/confirmation",
    },
    {
      source: "/docs/core/transactions/retry",
      destination: "/docs/advanced/retry",
    },
    {
      source: "/docs/core/transactions/versions",
      destination: "/docs/advanced/versions",
    },
    // Rent has its own page in the docs again.
    {
      source: "/docs/core/rent",
      destination: "/developers/docs/core/rent",
    },
    {
      source: "/docs/intro/rent",
      destination: "/developers/docs/core/rent",
    },
    {
      source: "/docs/intro/transaction_fees",
      destination: "/docs/core/fees",
    },
    {
      source: "/docs/intro/transaction-fees",
      destination: "/docs/core/fees",
    },
    {
      source: "/docs/core/runtime",
      destination: "/docs/core/fees",
    },
    {
      source: "/docs/intro/economics",
      destination: "/staking",
    },
    {
      source: "/docs/economics/inflation/inflation_schedule",
      destination: "/staking",
    },
    {
      source: "/docs/intro/history",
      destination: "/learn/what-is-solana",
    },
    {
      source: "/docs/intro",
      destination: "/docs",
    },
    {
      source: "/docs/intro/overview",
      destination: "/docs",
    },
    {
      source: "/developers/guides/getstarted/setup-local-development",
      destination: "/docs/intro/installation",
    },
    {
      source: "/docs/install",
      destination: "/docs/intro/installation",
    },
    {
      source: "/install",
      destination: "/docs/intro/installation",
    },
    {
      source: "/setup",
      destination: "/docs/intro/installation",
    },
    {
      source: "/docs/programs/debugging",
      destination: "/docs/programs/anchor/index",
    },
    {
      source: "/docs/programs/lang-c",
      destination: "/docs/programs/anchor/index",
    },
    {
      source: "/docs/programs/overview",
      destination: "/docs/programs/anchor/index",
    },
    {
      source: "/docs/programs/lang-rust",
      destination: "/docs/programs/rust",
    },
    {
      source: "/docs/rpc/getConfirmedBlock",
      destination: "/docs/rpc/deprecated/getconfirmedblock",
    },
    {
      source: "/docs/rpc/http/getConfirmedBlock",
      destination: "/docs/rpc/deprecated/getconfirmedblock",
    },
    {
      source: "/docs/rpc/getConfirmedBlocks",
      destination: "/docs/rpc/deprecated/getconfirmedblocks",
    },
    {
      source: "/docs/rpc/http/getConfirmedBlocks",
      destination: "/docs/rpc/deprecated/getconfirmedblocks",
    },
    {
      source: "/docs/rpc/getConfirmedBlocksWithLimit",
      destination: "/docs/rpc/deprecated/getconfirmedblockswithlimit",
    },
    {
      source: "/docs/rpc/http/getConfirmedBlocksWithLimit",
      destination: "/docs/rpc/deprecated/getconfirmedblockswithlimit",
    },
    {
      source: "/docs/rpc/getConfirmedSignaturesForAddress2",
      destination: "/docs/rpc/deprecated/getconfirmedsignaturesforaddress2",
    },
    {
      source: "/docs/rpc/http/getConfirmedSignaturesForAddress2",
      destination: "/docs/rpc/deprecated/getconfirmedsignaturesforaddress2",
    },
    {
      source: "/docs/rpc/getSignaturesForAddress2",
      destination: "/docs/rpc/deprecated/getconfirmedsignaturesforaddress2",
    },
    {
      source: "/docs/rpc/http/getSignaturesForAddress2",
      destination: "/docs/rpc/deprecated/getconfirmedsignaturesforaddress2",
    },
    {
      source: "/docs/rpc/deprecated/getSignaturesForAddress2",
      destination: "/docs/rpc/deprecated/getconfirmedsignaturesforaddress2",
    },
    {
      source: "/docs/rpc/http/getconfirmedsignaturesforaddress",
      destination: "/docs/rpc/deprecated/getconfirmedsignaturesforaddress2",
    },
    {
      source: "/docs/rpc/deprecated/getconfirmedsignaturesforaddress",
      destination: "/docs/rpc/deprecated/getconfirmedsignaturesforaddress2",
    },
    {
      source: "/docs/rpc/getconfirmedsignaturesforaddress",
      destination: "/docs/rpc/deprecated/getconfirmedsignaturesforaddress2",
    },
    {
      source: "/docs/rpc/getConfirmedTransaction",
      destination: "/docs/rpc/deprecated/getconfirmedtransaction",
    },
    {
      source: "/docs/rpc/http/getConfirmedTransaction",
      destination: "/docs/rpc/deprecated/getconfirmedtransaction",
    },
    {
      source: "/docs/rpc/getFeeCalculatorForBlockhash",
      destination: "/docs/rpc/deprecated/getfeecalculatorforblockhash",
    },
    {
      source: "/docs/rpc/http/getFeeCalculatorForBlockhash",
      destination: "/docs/rpc/deprecated/getfeecalculatorforblockhash",
    },
    {
      source: "/docs/rpc/getFeeRateGovernor",
      destination: "/docs/rpc/deprecated/getfeerategovernor",
    },
    {
      source: "/docs/rpc/http/getFeeRateGovernor",
      destination: "/docs/rpc/deprecated/getfeerategovernor",
    },
    {
      source: "/docs/rpc/getFees",
      destination: "/docs/rpc/deprecated/getfees",
    },
    {
      source: "/docs/rpc/http/getFees",
      destination: "/docs/rpc/deprecated/getfees",
    },
    {
      source: "/docs/rpc/http/getRecentBlockhash",
      destination: "/docs/rpc/deprecated/getrecentblockhash",
    },
    {
      source: "/docs/rpc/getRecentBlockhash",
      destination: "/docs/rpc/deprecated/getrecentblockhash",
    },
    {
      source: "/docs/rpc/http/getSnapshotSlot",
      destination: "/docs/rpc/deprecated/getsnapshotslot",
    },
    {
      source: "/docs/rpc/getSnapshotSlot",
      destination: "/docs/rpc/deprecated/getsnapshotslot",
    },
    {
      source: "/docs/rpc/http/getStakeActivation",
      destination: "/docs/rpc/deprecated/getstakeactivation",
    },
    {
      source: "/docs/rpc/getAccountInfo",
      destination: "/docs/rpc/http/getaccountinfo",
    },
    {
      source: "/docs/rpc/getBalance",
      destination: "/docs/rpc/http/getbalance",
    },
    {
      source: "/docs/rpc/getBlock",
      destination: "/docs/rpc/http/getblock",
    },
    {
      source: "/docs/rpc/getBlockCommitment",
      destination: "/docs/rpc/http/getblockcommitment",
    },
    {
      source: "/docs/rpc/getBlockHeight",
      destination: "/docs/rpc/http/getblockheight",
    },
    {
      source: "/docs/rpc/getBlockProduction",
      destination: "/docs/rpc/http/getblockproduction",
    },
    {
      source: "/docs/rpc/getBlocks",
      destination: "/docs/rpc/http/getblocks",
    },
    {
      source: "/docs/rpc/getBlocksWithLimit",
      destination: "/docs/rpc/http/getblockswithlimit",
    },
    {
      source: "/docs/rpc/getBlockTime",
      destination: "/docs/rpc/http/getblocktime",
    },
    {
      source: "/docs/rpc/getClusterNodes",
      destination: "/docs/rpc/http/getclusternodes",
    },
    {
      source: "/docs/rpc/getEpochInfo",
      destination: "/docs/rpc/http/getepochinfo",
    },
    {
      source: "/docs/rpc/getEpochSchedule",
      destination: "/docs/rpc/http/getepochschedule",
    },
    {
      source: "/docs/rpc/getFeeForMessage",
      destination: "/docs/rpc/http/getfeeformessage",
    },
    {
      source: "/docs/rpc/getFirstAvailableBlock",
      destination: "/docs/rpc/http/getfirstavailableblock",
    },
    {
      source: "/docs/rpc/getGenesisHash",
      destination: "/docs/rpc/http/getgenesishash",
    },
    {
      source: "/docs/rpc/getHealth",
      destination: "/docs/rpc/http/gethealth",
    },
    {
      source: "/docs/rpc/getHighestSnapshotSlot",
      destination: "/docs/rpc/http/gethighestsnapshotslot",
    },
    {
      source: "/docs/rpc/getIdentity",
      destination: "/docs/rpc/http/getidentity",
    },
    {
      source: "/docs/rpc/getInflationGovernor",
      destination: "/docs/rpc/http/getinflationgovernor",
    },
    {
      source: "/docs/rpc/getInflationRate",
      destination: "/docs/rpc/http/getinflationrate",
    },
    {
      source: "/docs/rpc/getInflationReward",
      destination: "/docs/rpc/http/getinflationreward",
    },
    {
      source: "/docs/rpc/getLargestAccounts",
      destination: "/docs/rpc/http/getlargestaccounts",
    },
    {
      source: "/docs/rpc/getLatestBlockhash",
      destination: "/docs/rpc/http/getlatestblockhash",
    },
    {
      source: "/docs/rpc/getLeaderSchedule",
      destination: "/docs/rpc/http/getleaderschedule",
    },
    {
      source: "/docs/rpc/getMaxRetransmitSlot",
      destination: "/docs/rpc/http/getmaxretransmitslot",
    },
    {
      source: "/docs/rpc/getMaxShredInsertSlot",
      destination: "/docs/rpc/http/getmaxshredinsertslot",
    },
    {
      source: "/docs/rpc/getMinimumBalanceForRentExemption",
      destination: "/docs/rpc/http/getminimumbalanceforrentexemption",
    },
    {
      source: "/docs/rpc/getMultipleAccounts",
      destination: "/docs/rpc/http/getmultipleaccounts",
    },
    {
      source: "/docs/rpc/getProgramAccounts",
      destination: "/docs/rpc/http/getprogramaccounts",
    },
    {
      source: "/docs/rpc/getRecentPerformanceSamples",
      destination: "/docs/rpc/http/getrecentperformancesamples",
    },
    {
      source: "/docs/rpc/getRecentPrioritizationFees",
      destination: "/docs/rpc/http/getrecentprioritizationfees",
    },
    {
      source: "/docs/rpc/getSignaturesForAddress",
      destination: "/docs/rpc/http/getsignaturesforaddress",
    },
    {
      source: "/docs/rpc/getSignatureStatuses",
      destination: "/docs/rpc/http/getsignaturestatuses",
    },
    {
      source: "/docs/rpc/getSlot",
      destination: "/docs/rpc/http/getslot",
    },
    {
      source: "/docs/rpc/getSlotLeader",
      destination: "/docs/rpc/http/getslotleader",
    },
    {
      source: "/docs/rpc/getSlotLeaders",
      destination: "/docs/rpc/http/getslotleaders",
    },
    {
      source: "/docs/rpc/getStakeMinimumDelegation",
      destination: "/docs/rpc/http/getstakeminimumdelegation",
    },
    {
      source: "/docs/rpc/getSupply",
      destination: "/docs/rpc/http/getsupply",
    },
    {
      source: "/docs/rpc/getTokenAccountBalance",
      destination: "/docs/rpc/http/gettokenaccountbalance",
    },
    {
      source: "/docs/rpc/getTokenAccountsByDelegate",
      destination: "/docs/rpc/http/gettokenaccountsbydelegate",
    },
    {
      source: "/docs/rpc/getTokenAccountsByOwner",
      destination: "/docs/rpc/http/gettokenaccountsbyowner",
    },
    {
      source: "/docs/rpc/getTokenLargestAccounts",
      destination: "/docs/rpc/http/gettokenlargestaccounts",
    },
    {
      source: "/docs/rpc/getTokenSupply",
      destination: "/docs/rpc/http/gettokensupply",
    },
    {
      source: "/docs/rpc/getTransaction",
      destination: "/docs/rpc/http/gettransaction",
    },
    {
      source: "/docs/rpc/getTransactionCount",
      destination: "/docs/rpc/http/gettransactioncount",
    },
    {
      source: "/docs/rpc/getVersion",
      destination: "/docs/rpc/http/getversion",
    },
    {
      source: "/docs/rpc/getVoteAccounts",
      destination: "/docs/rpc/http/getvoteaccounts",
    },
    {
      source: "/docs/rpc/isBlockhashValid",
      destination: "/docs/rpc/http/isblockhashvalid",
    },
    {
      source: "/docs/rpc/minimumLedgerSlot",
      destination: "/docs/rpc/http/minimumledgerslot",
    },
    {
      source: "/docs/rpc/requestAirdrop",
      destination: "/docs/rpc/http/requestairdrop",
    },
    {
      source: "/docs/rpc/sendTransaction",
      destination: "/docs/rpc/http/sendtransaction",
    },
    {
      source: "/docs/rpc/simulateTransaction",
      destination: "/docs/rpc/http/simulatetransaction",
    },
    {
      source: "/docs/rpc/accountSubscribe",
      destination: "/docs/rpc/websocket/accountsubscribe",
    },
    {
      source: "/docs/rpc/accountUnsubscribe",
      destination: "/docs/rpc/websocket/accountunsubscribe",
    },
    {
      source: "/docs/rpc/blockSubscribe",
      destination: "/docs/rpc/websocket/blocksubscribe",
    },
    {
      source: "/docs/rpc/blockUnsubscribe",
      destination: "/docs/rpc/websocket/blockunsubscribe",
    },
    {
      source: "/docs/rpc/logsSubscribe",
      destination: "/docs/rpc/websocket/logssubscribe",
    },
    {
      source: "/docs/rpc/logsUnsubscribe",
      destination: "/docs/rpc/websocket/logsunsubscribe",
    },
    {
      source: "/docs/rpc/programSubscribe",
      destination: "/docs/rpc/websocket/programsubscribe",
    },
    {
      source: "/docs/rpc/programUnsubscribe",
      destination: "/docs/rpc/websocket/programunsubscribe",
    },
    {
      source: "/docs/rpc/rootSubscribe",
      destination: "/docs/rpc/websocket/rootsubscribe",
    },
    {
      source: "/docs/rpc/rootUnsubscribe",
      destination: "/docs/rpc/websocket/rootunsubscribe",
    },
    {
      source: "/docs/rpc/signatureSubscribe",
      destination: "/docs/rpc/websocket/signaturesubscribe",
    },
    {
      source: "/docs/rpc/signatureUnsubscribe",
      destination: "/docs/rpc/websocket/signatureunsubscribe",
    },
    {
      source: "/docs/rpc/slotSubscribe",
      destination: "/docs/rpc/websocket/slotsubscribe",
    },
    {
      source: "/docs/rpc/slotsUpdatesSubscribe",
      destination: "/docs/rpc/websocket/slotsupdatessubscribe",
    },
    {
      source: "/docs/rpc/slotsUpdatesUnsubscribe",
      destination: "/docs/rpc/websocket/slotsupdatesunsubscribe",
    },
    {
      source: "/docs/rpc/slotUnsubscribe",
      destination: "/docs/rpc/websocket/slotunsubscribe",
    },
    {
      source: "/docs/rpc/voteSubscribe",
      destination: "/docs/rpc/websocket/votesubscribe",
    },
    {
      source: "/docs/rpc/voteUnsubscribe",
      destination: "/docs/rpc/websocket/voteunsubscribe",
    },
    {
      source: "/developers/cookbook/tokens",
      destination: "/developers/cookbook/tokens/create-mint-account",
    },
    {
      source: "/developers/cookbook/transactions/send-tokens",
      destination: "developers/cookbook/tokens/transfer-tokens",
    },
    {
      source: "/developers/guides/introduction-to-durable-nonces",
      destination: "/developers/cookbook/transactions/durable-nonces",
    },
    {
      source: "/developers/guides/advanced/stake-weighted-qos-guide",
      destination: "/docs/defi/stake-weighted-qos",
    },
    {
      source: "/developers/guides/hello-world-in-your-browser",
      destination: "/docs/intro/quick-start",
    },
    {
      source: "/developers/guides/solana-playground",
      destination: "/docs/intro/quick-start",
    },
    {
      source: "/developers/guides/solang/solang-getting-started",
      destination: "/docs/intro/quick-start",
    },
    {
      source: "/developers/guides/solang-getting-started",
      destination: "/docs/intro/quick-start",
    },
    {
      source: "/developers/guides/getstarted/hello-world-in-your-browser",
      destination: "/docs/intro/quick-start",
    },
    {
      source: "/developers/guides/local-rust-hello-world",
      destination: "/docs/programs/rust",
    },
    {
      source: "/developers/guides/wallets-explained",
      destination: "/wallets",
    },
    {
      source: "/developers/guides/compressed-nfts",
      destination: "https://www.zkcompression.com",
    },
    {
      source: "/developers/guides/get-program-accounts",
      destination: "/docs/rpc/http/getprogramaccounts",
    },
    {
      source: "/docs/more/exchange",
      destination: "/docs/defi/exchange",
    },
    {
      source: "/developers/guides/getstarted/intro-to-native-rust",
      destination: "/docs/programs/rust",
    },
    {
      source: "/docs/clients/javascript-reference",
      destination: "/developers/cookbook",
    },
    {
      source: "/docs/programs/anchor/:path*",
      destination: "https://www.anchor-lang.com/docs",
    },
    {
      source: "/docs/intro/dev",
      destination: "/docs",
    },
    {
      source: "/docs/intro/wallets",
      destination: "/wallets",
    },
    {
      source: "/developers/resources",
      destination: "/docs",
    },
    {
      source: "/docs/core/clusters",
      destination: "/docs/references/clusters",
    },
    {
      source: "/docs/economics/:path*",
      destination: "/staking",
    },
    {
      source: "/docs/advanced/:path*",
      destination: "/developers/guides/advanced/:path*",
    },
    {
      source: "/developers/guides/games/game-sdks",
      destination: "/docs/clients/community/game-sdks",
    },
    {
      source: "/accelerate/scale-or-die",
      destination: "/accelerate",
    },
    {
      source: "/accelerate/ship-or-die",
      destination: "/accelerate",
    },
    {
      source: "/accelerate/tickets",
      destination: "/accelerate",
    },
    {
      source: "/docs/terminology",
      destination: "/docs/references/terminology",
    },
    {
      source: "/docs/core/tokens",
      destination: "/docs/tokens",
    },
    {
      source: "/developers/guides/getstarted/how-to-cpi",
      destination: "/docs/core/cpi",
    },
    {
      source: "/developers/guides/getstarted/how-to-cpi-with-signer",
      destination: "/docs/core/cpi",
    },
    {
      source: "/developers/cookbook/programs/:path*",
      destination: "/docs/programs/examples",
    },
    {
      source: "/developers/cookbook/accounts/create-pda-account",
      destination: "/docs/core/pda",
    },
    {
      source: "/developers/cookbook/accounts/sign-with-pda",
      destination: "/docs/core/cpi",
    },
    {
      source: "/developers/cookbook/accounts/close-account",
      destination: "/docs/core/accounts",
    },
    {
      source: "/developers/guides/intro/wallets-explained",
      destination: "/wallets",
    },
    {
      source: "/developers/guides/javascript/get-program-accounts",
      destination: "/docs/rpc/http/getprogramaccounts",
    },
    {
      source: "/developers/guides/javascript/compressed-nfts",
      destination: "https://www.zkcompression.com",
    },
    {
      source: "/developers/guides/getstarted/evm-to-svm",
      destination: "/developers/docs/migrate-to-solana/ethereum",
    },
    {
      source: "/developers/guides/getstarted/how-to-create-a-token",
      destination: "/docs/tokens",
    },
    {
      source: "/developers/guides/getstarted/local-rust-hello-world",
      destination: "/docs/programs/rust",
    },
    {
      source: "/developers/guides/getstarted/rust-to-solana",
      destination: "/docs/intro/quick-start",
    },
    // The scaffold guides' create-solana-dapp nextjs-anchor walkthrough is
    // the cookbook's CRUD dApp guide.
    {
      source: "/developers/guides/getstarted/scaffold-nextjs-anchor",
      destination: "/developers/cookbook/development/crud-dapp",
    },
    {
      source: "/developers/guides/wallets/add-solana-wallet-adapter-to-nextjs",
      destination: "/developers/cookbook/wallets/connect-wallet-react",
    },
    {
      source: "/developers/guides/advanced/state-compression",
      destination: "https://www.zkcompression.com",
    },
    {
      source: "/developers/guides/advanced/testing-with-jest-and-bankrun",
      destination: "https://www.anchor-lang.com/docs/testing/litesvm",
    },
    {
      source: "/developers/guides/dapps/cash-app",
      destination: "https://docs.solanamobile.com/developers/overview",
    },
    {
      source: "/developers/guides/getstarted/full-stack-solana-development",
      destination: "/developers/cookbook/development/crud-dapp",
    },
    {
      source: "/docs/toolkit/:path*",
      destination: "/docs/intro/installation",
    },
    {
      source: "/developers/cookbook/tokens/create-nft",
      destination:
        "https://www.metaplex.com/docs/smart-contracts/core/create-asset",
    },
    {
      source: "/developers/cookbook/tokens/fetch-nft-metadata",
      destination: "https://developers.metaplex.com/core",
    },
    {
      source: "/developers/cookbook/tokens/get-nft-owner",
      destination: "https://developers.metaplex.com/core",
    },
    {
      source: "/developers/cookbook/tokens/fetch-all-nfts",
      destination: "https://developers.metaplex.com/core",
    },
    {
      source: "/docs/programs/faq",
      destination: "https://solana.stackexchange.com",
    },
    {
      source: "/news/blog-solana-bench",
      destination: "/news/solana-bench",
    },
    {
      source: "/docs/references/feature-gates/consume-cus-on-sbpf-failure",
      destination:
        "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0182-conditional-cu-metering.md",
      permanent: true,
    },
    {
      source: "/docs/references/feature-gates/direct-mapping",
      destination: "/upgrades/direct-mapping",
      permanent: true,
    },
    {
      source: "/docs/references/feature-gates/reserve-minimal-cus-for-builtins",
      destination:
        "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0170-builtin-instruction-cost-and-budget.md",
      permanent: true,
    },
    {
      source:
        "/docs/references/feature-gates/tsynmcspg4xficj1v3tdb4c7crmr5tsbhlz4sf7rrna",
      destination:
        "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0138-deprecate-legacy-vote-instructions.md",
      permanent: true,
    },
    {
      source: "/docs/references/feature-gates/:path*",
      destination:
        "https://github.com/anza-xyz/agave/wiki/Feature-Gate-Tracker-Schedule",
      permanent: true,
    },
    {
      source: "/developers/cookbook/tokens/approve-token-delegate",
      destination: "/docs/tokens/basics/approve-delegate",
    },
    {
      source: "/developers/cookbook/tokens/burn-tokens",
      destination: "/docs/tokens/basics/burn-tokens",
    },
    {
      source: "/developers/cookbook/tokens/close-token-accounts",
      destination: "/docs/tokens/basics/close-account",
    },
    {
      source: "/developers/cookbook/tokens/create-mint-account",
      destination: "/docs/tokens/basics/create-mint",
    },
    {
      source: "/developers/cookbook/tokens/create-token-account",
      destination: "/docs/tokens/basics/create-token-account",
    },
    {
      source: "/developers/cookbook/tokens/mint-tokens",
      destination: "/docs/tokens/basics/mint-tokens",
    },
    {
      source: "/developers/cookbook/tokens/revoke-token-delegate",
      destination: "/docs/tokens/basics/revoke-delegate",
    },
    {
      source: "/developers/cookbook/tokens/set-update-token-authority",
      destination: "/docs/tokens/basics/set-authority",
    },
    {
      source: "/developers/cookbook/tokens/transfer-tokens",
      destination: "/docs/tokens/basics/transfer-tokens",
    },
    {
      source: "/developers/cookbook/tokens/manage-wrapped-sol",
      destination: "/docs/tokens/basics/sync-native",
    },
    {
      source: "/developers/guides/advanced/verified-builds",
      destination: "/docs/programs/verified-builds",
    },
    {
      source: "/developers/courses",
      destination:
        "https://github.com/solana-foundation/developer-content/tree/main/content/courses",
    },
    {
      source: "/developers/courses/intro-to-solana/:path*",
      destination:
        "https://github.com/solana-foundation/developer-content/tree/main/content/courses/intro-to-solana",
    },
    {
      source: "/developers/courses/program-optimization/:path*",
      destination:
        "https://github.com/solana-foundation/developer-content/tree/main/content/courses/program-optimization",
    },
    {
      source: "/developers/courses/token-extensions/:path*",
      destination:
        "https://github.com/solana-foundation/developer-content/tree/main/content/courses/token-extensions",
    },
    {
      source: "/developers/courses/solana-pay/:path*",
      destination:
        "https://github.com/solana-foundation/developer-content/tree/main/content/courses/solana-pay",
    },
    {
      source: "/developers/courses/tokens-and-nfts/:path*",
      destination:
        "https://github.com/solana-foundation/developer-content/tree/main/content/courses/tokens-and-nfts",
    },
    {
      source: "/developers/courses/mobile/:path*",
      destination:
        "https://github.com/solana-foundation/developer-content/tree/main/content/courses/mobile",
    },
    {
      source: "/developers/courses/program-security/:path*",
      destination:
        "https://github.com/solana-foundation/developer-content/tree/main/content/courses/program-security",
    },
    {
      source: "/developers/courses/native-onchain-development/:path*",
      destination:
        "https://github.com/solana-foundation/developer-content/tree/main/content/courses/native-onchain-development",
    },
    {
      source: "/developers/courses/offline-transactions/:path*",
      destination:
        "https://github.com/solana-foundation/developer-content/tree/main/content/courses/offline-transactions",
    },
    {
      source: "/developers/courses/onchain-development/:path*",
      destination:
        "https://github.com/solana-foundation/developer-content/tree/main/content/courses/onchain-development",
    },
    {
      source: "/developers/courses/state-compression/:path*",
      destination:
        "https://github.com/solana-foundation/developer-content/tree/main/content/courses/state-compression",
    },
    {
      source: "/developers/courses/connecting-to-offchain-data/:path*",
      destination:
        "https://github.com/solana-foundation/developer-content/tree/main/content/courses/connecting-to-offchain-data",
    },
    {
      source: "/developers/guides/immutable-owner",
      destination: "/docs/tokens/extensions/immutable-owner",
    },
    {
      source: "/developers/guides/token-extensions/default-account-state",
      destination: "/docs/tokens/extensions/default-state",
    },
    {
      source: "/developers/guides/token-extensions/immutable-owner",
      destination: "/docs/tokens/extensions/immutable-owner",
    },
    {
      source: "/developers/guides/token-extensions/interest-bearing-tokens",
      destination: "/docs/tokens/extensions/interest-bearing-tokens",
    },
    {
      source: "/developers/guides/token-extensions/required-memo",
      destination: "/docs/tokens/extensions/memo-transfer",
    },
    {
      source: "/developers/guides/token-extensions/mint-close-authority",
      destination: "/docs/tokens/extensions/close-mint",
    },
    {
      source: "/developers/guides/token-extensions/non-transferable",
      destination: "/docs/tokens/extensions/non-transferrable-tokens",
    },
    {
      source: "/developers/guides/token-extensions/permanent-delegate",
      destination: "/docs/tokens/extensions/permanent-delegate",
    },
    {
      source: "/developers/guides/token-extensions/transfer-fee",
      destination: "/docs/tokens/extensions/transfer-fees",
    },
    {
      source: "/developers/guides/token-extensions/metadata-pointer",
      destination: "/docs/tokens/extensions/metadata",
    },
    {
      source: "/developers/guides/token-extensions/reallocate",
      destination: "/docs/tokens/extensions",
    },
    {
      source: "/developers/guides/token-extensions/getting-started",
      destination: "/docs/tokens/extensions",
    },
    {
      source: "/developers/guides/advanced/how-to-use-priority-fees",
      destination: "/docs/core/fees",
    },
    {
      source: "/developers/guides/advanced/how-to-request-optimal-compute",
      destination: "/developers/cookbook/transactions/optimize-compute",
    },
    {
      source: "/developers/guides/getstarted/full-stack-solana-development",
      destination: "/developers/cookbook/development/crud-dapp",
    },
    {
      source: "/developers/guides/getstarted/solana-test-validator",
      destination: "/docs/intro/installation/surfpool-cli-basics",
    },
    {
      source: "/developers/cookbook/development/start-local-validator",
      destination: "/docs/intro/installation/surfpool-cli-basics",
    },
    {
      source:
        "/developers/cookbook/development/using-mainnet-accounts-programs",
      destination: "/docs/intro/installation/surfpool-cli-basics",
    },
  ])
    .concat(breakpointBadgeLocaleRedirects)
    .concat(quantumReadinessLocaleRedirects),
};
