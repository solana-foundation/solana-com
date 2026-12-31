import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";
import withBundleAnalyzer from "@next/bundle-analyzer";
import { createMDX } from "fumadocs-mdx/next";
import { withSentryConfig } from "@sentry/nextjs";
import { securityHeadersRoute } from "@workspace/security-headers";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { readdirSync } from "node:fs";
import path from "node:path";
import { docsRedirects } from "./redirects";
import { docsPagePaths } from "./src/lib/docs/page-paths";

const prefix = "/docs-assets";
const translatedMdx = [
  "./content/docs/!(en)/**/*.mdx",
  // A translation reads its English page's section ids (rehype-docs-compat).
  "./content/docs/en/**/*.mdx",
  "./content/snippets/**",
];
const isVercelBuild = process.env.VERCEL === "1";
const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  productionBrowserSourceMaps: false,
  trailingSlash: false,
  assetPrefix: prefix,

  env: {
    NEXT_PUBLIC_APP_NAME: "docs",
  },

  webpack(config) {
    if (isVercelBuild) {
      // The docs bundle contains thousands of MDX modules. Keep Vercel builds
      // from retaining compiled modules in Webpack's cache and bound how many
      // modules Webpack processes at once.
      config.cache = false;
      config.parallelism = 4;
    }

    // Translations compile on request with fumadocs-mdx's runtime compiler
    // (source.config.ts); its optional Satteri compiler is not used.
    config.resolve.alias["@fumadocs/satteri"] = false;

    config.module.rules.push({
      test: /\.inline\.svg$/,
      use: {
        loader: "@svgr/webpack",
        options: {
          svgoConfig: {
            plugins: [
              {
                name: "preset-default",
                params: {
                  overrides: {
                    removeViewBox: false,
                    removeUselessStrokeAndFill: false,
                    cleanupIds: false,
                  },
                },
              },
            ],
          },
        },
      },
    });

    config.module.rules.push({
      test: /(?<!inline)\.svg$/,
      type: "asset",
    });

    // fumadocs-core's TOC module imports React's `useEffectEvent`, which
    // Next 15's React lacks. Only `useTOCListener` calls it, and the docs
    // never do, so a missing export there is not an error.
    config.module.rules.push({
      test: /fumadocs-core[\\/]dist[\\/]toc\.js$/,
      parser: { exportsPresence: false },
    });

    return config;
  },

  images: {
    path: `${prefix}/_next/image`,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.ytimg.com",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
      {
        protocol: "https",
        hostname: "**.gstatic.com",
      },
      {
        protocol: "https",
        hostname: "**.lumacdn.com",
      },
      {
        protocol: "https",
        hostname: "**.lu.ma",
      },
      {
        protocol: "https",
        hostname: "solana-developer-content.vercel.app",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "placehold.co",
      },
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
        pathname: "/solana-foundation/templates/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "http",
        hostname: "localhost",
      },
      {
        protocol: "https",
        hostname: "solana-com-media.vercel.app",
        port: "",
      },
      {
        protocol: "https",
        hostname: "solana.com",
        pathname: "/social/**",
      },
    ],
  },

  compiler: {
    styledComponents: true,
  },

  async headers() {
    return [securityHeadersRoute()];
  },

  async redirects() {
    return docsRedirects();
  },

  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/docs-assets/_next/:path+",
          destination: "/_next/:path+",
        },
      ],
    };
  },

  experimental: {
    // app/global-not-found.tsx answers URLs no route matches, including the
    // missing docs pages the middleware sends there.
    globalNotFound: true,
    // Keep Vercel page-data workers within the build container's memory budget.
    cpus: isVercelBuild ? 2 : undefined,
    scrollRestoration: true,
    // The docs watcher can keep thousands of files open in development. Use a
    // worker thread for static-path generation so Node does not need to fork a
    // child process with that descriptor table (which can fail with EBADF).
    workerThreads: process.env.NODE_ENV === "development",
    // Allow importing/transpiling code from the workspace package
    externalDir: true,
    // The custom SVG rules disable Next's build worker by default. Keep the
    // Webpack heap isolated so Vercel has memory available for type-checking.
    webpackBuildWorker: true,
    webpackMemoryOptimizations: true,
    // Import only the ui-chrome modules the app uses, not its whole barrel
    // (the site header and the Inkeep widget among them).
    optimizePackageImports: ["@solana-com/ui-chrome"],
  },

  // The social images read their backgrounds, logo and fonts from disk.
  // Translated pages (and their Markdown twins) compile from the MDX and
  // snippets on disk on first request (source.config.ts), and read their
  // English page's MDX for its section ids.
  outputFileTracingIncludes: {
    "/[locale]/developers/docs/[[...slug]]": translatedMdx,
    "/api/markdown/[...slug]": translatedMdx,
    "/opengraph/developers/[[...slug]]": [
      "./public/img/og-backgrounds/**",
      "./public/img/logomark-color.svg",
      "./src/fonts/diatype/ABCDiatype-{Medium,Bold}.woff",
    ],
  },

  // Ignore deprecation warnings and mixed declaration warnings
  // https://github.com/vercel/next.js/issues/71638
  sassOptions: {
    logger: {
      warn: function (message: string) {
        if (
          message.includes("deprecat") ||
          message.includes("declarations that appear after nested")
        )
          return;
        console.warn(message);
      },
    },
  },
};

/**
 * Builds list every docs page's public path for the middleware, which
 * answers a missing page with a 404 before rendering (src/lib/docs/
 * page-paths.ts). `next dev` leaves it out, so new pages work without a
 * restart.
 */
function pagePathsEnv(phase: string): Record<string, string> {
  if (phase !== PHASE_PRODUCTION_BUILD) return {};
  const files = readdirSync(path.join(process.cwd(), "content"), {
    recursive: true,
  }) as string[];
  return { DOCS_PAGE_PATHS: JSON.stringify(docsPagePaths(files)) };
}

const moduleExports = (phase: string): NextConfig => {
  const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
  const plugins = [
    createMDX(),
    withBundleAnalyzer({ enabled: process.env.ANALYZE === "true" }),
    withNextIntl,
  ];
  const config: NextConfig = {
    ...nextConfig,
    env: { ...nextConfig.env, ...pagePathsEnv(phase) },
  };
  return plugins.reduce<NextConfig>((acc, next) => next(acc), config);
};

const sentryConfig = withSentryConfig(moduleExports, {
  org: "solana-fndn",
  project: "javascript-nextjs",
  silent: !process.env.CI,
  widenClientFileUpload: true,
  disableLogger: true,
  automaticVercelMonitors: true,
  sourcemaps: {
    disable:
      process.env.VERCEL_ENV !== "production" || !process.env.SENTRY_AUTH_TOKEN,
  },
});

type WebpackFn = NonNullable<NextConfig["webpack"]>;

// Source maps for the browser bundles only. The server bundles hold every
// compiled MDX page, and their maps take the production build past its 4 GB
// heap. Sentry turns maps on for any build whose devtool is unset, so this
// runs after its webpack step.
export default async function config(
  phase: string,
  context: { defaultConfig: NextConfig },
): Promise<NextConfig> {
  const resolved: NextConfig =
    typeof sentryConfig === "function"
      ? await (
          sentryConfig as (
            phase: string,
            context: { defaultConfig: NextConfig },
          ) => NextConfig | Promise<NextConfig>
        )(phase, context)
      : sentryConfig;
  const sentryWebpack = resolved.webpack;
  const webpack: WebpackFn = (webpackConfig, options) => {
    const out = sentryWebpack
      ? sentryWebpack(webpackConfig, options)
      : webpackConfig;
    if (options.isServer) out.devtool = false;
    return out;
  };
  return { ...resolved, webpack };
}
