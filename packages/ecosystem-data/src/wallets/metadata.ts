/**
 * Named verification batches referenced by wallet records. Add a new batch
 * when records are re-verified so directory freshness stays data-driven.
 */
export const WALLET_VERIFICATION_DATES = {
  directoryLaunch: "2026-07-15",
  solflareAudit: "2026-07-16",
  walletResearch20260806: "2026-08-06",
  openSourceAudit20260818: "2026-08-18",
  walletResearch20260902: "2026-09-02",
  walletResearch20261105: "2026-11-05",
  walletResearch20261111: "2026-11-11",
  samsungWallet20261124: "2026-11-24",
  walletResearch20261202: "2026-12-02",
} as const satisfies Record<string, `${number}-${number}-${number}`>;

export type WalletVerificationDate =
  (typeof WALLET_VERIFICATION_DATES)[keyof typeof WALLET_VERIFICATION_DATES];

export const WALLET_DIRECTORY_LAST_VERIFIED = Object.values(
  WALLET_VERIFICATION_DATES,
).reduce((latest, date) => (date > latest ? date : latest));
