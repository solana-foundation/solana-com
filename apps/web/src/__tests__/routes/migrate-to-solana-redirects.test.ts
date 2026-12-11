import { describe, expect, it } from "vitest";
import { locales } from "@workspace/i18n/config";
import rewritesAndRedirects from "@@/rewrites-redirects";

const redirects = rewritesAndRedirects.redirects;
const LOCALE_REGEX = locales.join("|");
const DOCS = "/developers/docs/migrate-to-solana";

/** A permanent redirect and its locale-prefixed twin. */
function moved(source: string, destination: string) {
  return [
    expect.objectContaining({ source, destination, permanent: true }),
    expect.objectContaining({
      source: `/:locale(${LOCALE_REGEX})${source}`,
      destination: `/:locale${destination}`,
      permanent: true,
    }),
  ];
}

describe("Chain migration redirects", () => {
  it("sends the migrate-to-solana pages to their docs pages", () => {
    expect(redirects).toEqual(
      expect.arrayContaining([
        ...moved("/developers/migrate-to-solana/ethereum", `${DOCS}/ethereum`),
        ...moved(
          "/developers/migrate-to-solana/complete-guide",
          `${DOCS}/ethereum/complete-guide`,
        ),
        ...moved(
          "/developers/migrate-to-solana/erc-standards",
          `${DOCS}/ethereum/standards`,
        ),
        ...moved(
          "/developers/migrate-to-solana/erc20",
          `${DOCS}/ethereum/standards/erc20`,
        ),
        ...moved(
          "/developers/migrate-to-solana/eip1967",
          `${DOCS}/ethereum/standards/eip1967`,
        ),
        ...moved(
          "/developers/migrate-to-solana/cosmos/cosmwasm",
          `${DOCS}/cosmos/cosmwasm`,
        ),
        ...moved(
          "/developers/migrate-to-solana/cosmos/app-chain/halt-and-claim",
          `${DOCS}/cosmos/app-chain/halt-and-claim`,
        ),
        ...moved(
          "/developers/migrate-to-solana/cosmos/app-chain/ibc-bridge",
          `${DOCS}/cosmos/app-chain/ibc-bridge`,
        ),
      ]),
    );
  });

  it("keeps the migration program page itself on the web app", () => {
    const hub = [
      "/developers/migrate-to-solana",
      `/:locale(${LOCALE_REGEX})/developers/migrate-to-solana`,
    ];
    expect(redirects.filter((r) => hub.includes(r.source))).toEqual([]);
  });

  it("sends the merged EVM primers to their Complete Guide sections", () => {
    const merged = {
      consensus: "consensus",
      accounts: "accounts",
      "smart-contracts": "programs",
      "client-differences": "clients-and-nodes",
    };

    expect(redirects).toEqual(
      expect.arrayContaining(
        Object.entries(merged).flatMap(([slug, section]) => [
          ...moved(
            `/developers/migrate-to-solana/${slug}`,
            `${DOCS}/ethereum/complete-guide#${section}`,
          ),
          ...moved(
            `/developers/evm-to-svm/${slug}`,
            `${DOCS}/ethereum/complete-guide#${section}`,
          ),
        ]),
      ),
    );
  });

  it("keeps every guide reachable under the older /developers/evm-to-svm prefix", () => {
    const standards = [
      "erc20",
      "erc721",
      "erc1155",
      "erc2981",
      "erc4337",
      "erc3643",
      "erc4626",
      "eip2612",
      "erc5192",
      "erc6551",
      "eip712",
      "eip1967",
    ];

    expect(redirects).toEqual(
      expect.arrayContaining([
        ...moved(
          "/developers/evm-to-svm/erc-standards",
          `${DOCS}/ethereum/standards`,
        ),
        ...standards.flatMap((slug) =>
          moved(
            `/developers/evm-to-svm/${slug}`,
            `${DOCS}/ethereum/standards/${slug}`,
          ),
        ),
      ]),
    );
  });

  it("sends the older landing pages and aliases straight to the docs", () => {
    expect(redirects).toEqual(
      expect.arrayContaining([
        ...moved("/developers/evm-to-svm", `${DOCS}/ethereum`),
        ...moved("/developers/cosmos-to-svm", `${DOCS}/cosmos/cosmwasm`),
        ...moved(
          "/developers/migrate-to-solana/cosmos",
          `${DOCS}/cosmos/cosmwasm`,
        ),
        ...moved(
          "/developers/migrate-to-solana/cosmwasm",
          `${DOCS}/cosmos/cosmwasm`,
        ),
      ]),
    );
  });

  it("matches specific pages before the catch-alls", () => {
    const sources = redirects.map((redirect) => redirect.source);
    const index = (source: string) => sources.indexOf(source);

    expect(index("/developers/migrate-to-solana/erc20")).toBeGreaterThan(-1);
    expect(index("/developers/migrate-to-solana/erc20")).toBeLessThan(
      index("/developers/migrate-to-solana/:path+"),
    );
    expect(index("/developers/evm-to-svm/accounts")).toBeLessThan(
      index("/developers/evm-to-svm/:path+"),
    );
  });

  it("never points a redirect at a page that redirects again", () => {
    const removed =
      /^\/developers\/(migrate-to-solana|evm-to-svm|cosmos-to-svm)(\/|$)/;
    for (const redirect of redirects) {
      expect(redirect.destination.replace(/^\/:locale/, "")).not.toMatch(
        removed,
      );
    }
  });
});
