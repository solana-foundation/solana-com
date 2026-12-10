import type { ImportedAssetModule } from "../types";
import type { WalletVerificationDate } from "./metadata";
import type { WalletCategory, WalletFeature, WalletPlatform } from "./taxonomy";
import defaultWalletIcon from "../../assets/wallets/wallet-placeholder-icon.webp";
import arculusIcon from "../../assets/wallets/icons/arculus.webp";
import atomicwalletIcon from "../../assets/wallets/icons/atomicwallet.webp";
import aurusIcon from "../../assets/wallets/icons/aurus.webp";
import aviciIcon from "../../assets/wallets/icons/avici.webp";
import backpackIcon from "../../assets/wallets/icons/backpack.webp";
import bcVaultIcon from "../../assets/wallets/icons/bc-vault.webp";
import binanceIcon from "../../assets/wallets/icons/binance.webp";
import bitgetIcon from "../../assets/wallets/icons/bitget.webp";
import bitgoIcon from "../../assets/wallets/icons/bitgo.webp";
import bitnovoIcon from "../../assets/wallets/icons/bitnovo.webp";
import bitpandaVisionIcon from "../../assets/wallets/icons/bitpanda-vision.webp";
import bitpayIcon from "../../assets/wallets/icons/bitpay.webp";
import blockchainComIcon from "../../assets/wallets/icons/blockchain-com.webp";
import blockradarIcon from "../../assets/wallets/icons/blockradar.webp";
import braveIcon from "../../assets/wallets/icons/brave.webp";
import bronIcon from "../../assets/wallets/icons/bron.webp";
import cactusCustodyIcon from "../../assets/wallets/icons/cactus-custody.webp";
import cakewalletIcon from "../../assets/wallets/icons/cakewallet.webp";
import cdpIcon from "../../assets/wallets/icons/cdp.webp";
import cfxIcon from "../../assets/wallets/icons/cfx.webp";
import circleIcon from "../../assets/wallets/icons/circle.webp";
import civicAuthIcon from "../../assets/wallets/icons/civic-auth.webp";
import coboIcon from "../../assets/wallets/icons/cobo.webp";
import cocaIcon from "../../assets/wallets/icons/coca.webp";
import coin98Icon from "../../assets/wallets/icons/coin98.webp";
import coinbaseIcon from "../../assets/wallets/icons/coinbase.webp";
import coinexWalletIcon from "../../assets/wallets/icons/coinex-wallet.webp";
import coinflipIcon from "../../assets/wallets/icons/coinflip.webp";
import coinpaymentsIcon from "../../assets/wallets/icons/coinpayments.webp";
import coinwalletIcon from "../../assets/wallets/icons/coinwallet.webp";
import coolwalletIcon from "../../assets/wallets/icons/coolwallet.webp";
import cregisIcon from "../../assets/wallets/icons/cregis.webp";
import croptyIcon from "../../assets/wallets/icons/cropty.webp";
import crossmintIcon from "../../assets/wallets/icons/crossmint.webp";
import cryptoComOnchainIcon from "../../assets/wallets/icons/crypto-com-onchain.webp";
import cryptomusIcon from "../../assets/wallets/icons/cryptomus.webp";
import cwalletIcon from "../../assets/wallets/icons/cwallet.webp";
import cypherockIcon from "../../assets/wallets/icons/cypherock.webp";
import d3fendersIcon from "../../assets/wallets/icons/d3fenders.webp";
import dcentIcon from "../../assets/wallets/icons/dcent.webp";
import decafIcon from "../../assets/wallets/icons/decaf.webp";
import dfnsIcon from "../../assets/wallets/icons/dfns.webp";
import dynamicIcon from "../../assets/wallets/icons/dynamic.webp";
import edgeIcon from "../../assets/wallets/icons/edge.webp";
import ellipalIcon from "../../assets/wallets/icons/ellipal.webp";
import coinholdIcon from "../../assets/wallets/icons/coinhold.webp";
import enkryptIcon from "../../assets/wallets/icons/enkrypt.webp";
import ethosIcon from "../../assets/wallets/icons/ethos.webp";
import exodusIcon from "../../assets/wallets/icons/exodus.webp";
import fireblocksEmbeddedIcon from "../../assets/wallets/icons/fireblocks-embedded.webp";
import fordefiIcon from "../../assets/wallets/icons/fordefi.webp";
import foxwalletIcon from "../../assets/wallets/icons/foxwallet.webp";
import fuseIcon from "../../assets/wallets/icons/fuse.webp";
import fxwalletIcon from "../../assets/wallets/icons/fxwallet.webp";
import galaxyCustodyIcon from "../../assets/wallets/icons/galaxy-custody.webp";
import gateIcon from "../../assets/wallets/icons/gate.webp";
import gemIcon from "../../assets/wallets/icons/gem.webp";
import guardaIcon from "../../assets/wallets/icons/guarda.webp";
import heliumIcon from "../../assets/wallets/icons/helium.webp";
import hexTrustIcon from "../../assets/wallets/icons/hex-trust.webp";
import hotWalletIcon from "../../assets/wallets/icons/hot-wallet.webp";
import hotcoinIcon from "../../assets/wallets/icons/hotcoin.webp";
import infinexIcon from "../../assets/wallets/icons/infinex.webp";
import iopayIcon from "../../assets/wallets/icons/iopay.webp";
import jupiterIcon from "../../assets/wallets/icons/jupiter.webp";
import keepkeyIcon from "../../assets/wallets/icons/keepkey.webp";
import keystoneIcon from "../../assets/wallets/icons/keystone.webp";
import kleverIcon from "../../assets/wallets/icons/klever.webp";
import krakenIcon from "../../assets/wallets/icons/kraken.webp";
import kryptogoIcon from "../../assets/wallets/icons/kryptogo.webp";
import lazorkitIcon from "../../assets/wallets/icons/lazorkit.webp";
import ledgerIcon from "../../assets/wallets/icons/ledger.webp";
import lemonIcon from "../../assets/wallets/icons/lemon.webp";
import liminalIcon from "../../assets/wallets/icons/liminal.webp";
import loyalIcon from "../../assets/wallets/icons/loyal.webp";
import magicIcon from "../../assets/wallets/icons/magic.webp";
import mathwalletIcon from "../../assets/wallets/icons/mathwallet.webp";
import metamaskIcon from "../../assets/wallets/icons/metamask.webp";
import moongateIcon from "../../assets/wallets/icons/moongate.webp";
import moonpayIcon from "../../assets/wallets/icons/moonpay.webp";
import moonshotIcon from "../../assets/wallets/icons/moonshot.webp";
import morseIcon from "../../assets/wallets/icons/morse.webp";
import mpcvaultIcon from "../../assets/wallets/icons/mpcvault.webp";
import mywalletIcon from "../../assets/wallets/icons/mywallet.webp";
import naboxIcon from "../../assets/wallets/icons/nabox.webp";
import ngraveIcon from "../../assets/wallets/icons/ngrave.webp";
import nightlyIcon from "../../assets/wallets/icons/nightly.webp";
import novaIcon from "../../assets/wallets/icons/nova.webp";
import nowwalletIcon from "../../assets/wallets/icons/nowwallet.webp";
import nufiIcon from "../../assets/wallets/icons/nufi.webp";
import okxIcon from "../../assets/wallets/icons/okx.webp";
import omniIcon from "../../assets/wallets/icons/omni.webp";
import onekeyIcon from "../../assets/wallets/icons/onekey.webp";
import ontoIcon from "../../assets/wallets/icons/onto.webp";
import openfortIcon from "../../assets/wallets/icons/openfort.webp";
import opensignerIcon from "../../assets/wallets/icons/opensigner.webp";
import owalletIcon from "../../assets/wallets/icons/owallet.webp";
import ownbitIcon from "../../assets/wallets/icons/ownbit.webp";
import oxapayIcon from "../../assets/wallets/icons/oxapay.webp";
import paraIcon from "../../assets/wallets/icons/para.webp";
import particleNetworkIcon from "../../assets/wallets/icons/particle-network.webp";
import passimpayIcon from "../../assets/wallets/icons/passimpay.webp";
import passkeysWalletIcon from "../../assets/wallets/icons/passkeys-wallet.webp";
import paybisWalletIcon from "../../assets/wallets/icons/paybis-wallet.webp";
import paypalCryptocurrencyServicesIcon from "../../assets/wallets/icons/paypal-cryptocurrency-services.webp";
import phantomIcon from "../../assets/wallets/icons/phantom.webp";
import pontemIcon from "../../assets/wallets/icons/pontem.webp";
import portalIcon from "../../assets/wallets/icons/portal.webp";
import portoIcon from "../../assets/wallets/icons/porto.webp";
import privyIcon from "../../assets/wallets/icons/privy.webp";
import pumpWalletIcon from "../../assets/wallets/icons/pump-wallet.webp";
import redotpayIcon from "../../assets/wallets/icons/redotpay.webp";
import reownIcon from "../../assets/wallets/icons/reown.webp";
import republicWalletIcon from "../../assets/wallets/icons/republic-wallet.webp";
import robinhoodIcon from "../../assets/wallets/icons/robinhood.webp";
import ryderIcon from "../../assets/wallets/icons/ryder.webp";
import safeheronIcon from "../../assets/wallets/icons/safeheron.webp";
import safepalIcon from "../../assets/wallets/icons/safepal.webp";
import samsungWalletIcon from "../../assets/wallets/icons/samsung-wallet.webp";
import salmonIcon from "../../assets/wallets/icons/salmon.webp";
import sanctumIcon from "../../assets/wallets/icons/sanctum.webp";
import secuxIcon from "../../assets/wallets/icons/secux.webp";
import seedVaultWalletIcon from "../../assets/wallets/icons/seed-vault-wallet.webp";
import sendwaveIcon from "../../assets/wallets/icons/sendwave.webp";
import siidIcon from "../../assets/wallets/icons/siid.webp";
import solflareIcon from "../../assets/wallets/icons/solflare.webp";
import speedIcon from "../../assets/wallets/icons/speed.webp";
import squadsxIcon from "../../assets/wallets/icons/squadsx.webp";
import starkeyIcon from "../../assets/wallets/icons/starkey.webp";
import talismanIcon from "../../assets/wallets/icons/talisman.webp";
import tangemIcon from "../../assets/wallets/icons/tangem.webp";
import tatumWalletsIcon from "../../assets/wallets/icons/tatum-wallets.webp";
import tiplinkIcon from "../../assets/wallets/icons/tiplink.webp";
import tokenpocketIcon from "../../assets/wallets/icons/tokenpocket.webp";
import tomoIcon from "../../assets/wallets/icons/tomo.webp";
import totalsigIcon from "../../assets/wallets/icons/totalsig.webp";
import trezorIcon from "../../assets/wallets/icons/trezor.webp";
import triaIcon from "../../assets/wallets/icons/tria.webp";
import trusteeWalletIcon from "../../assets/wallets/icons/trustee-wallet.webp";
import trustwalletcoreIcon from "../../assets/wallets/icons/trustwalletcore.webp";
import turnkeyIcon from "../../assets/wallets/icons/turnkey.webp";
import umbraWalletIcon from "../../assets/wallets/icons/umbra-wallet.webp";
import unhostedIcon from "../../assets/wallets/icons/unhosted.webp";
import unitywalletIcon from "../../assets/wallets/icons/unitywallet.webp";
import unruggableIcon from "../../assets/wallets/icons/unruggable.webp";
import utilaIcon from "../../assets/wallets/icons/utila.webp";
import venlyIcon from "../../assets/wallets/icons/venly.webp";
import vultisigIcon from "../../assets/wallets/icons/vultisig.webp";
import waiaasIcon from "../../assets/wallets/icons/waiaas.webp";
import walletverseIcon from "../../assets/wallets/icons/walletverse.webp";
import web3authIcon from "../../assets/wallets/icons/web3auth.webp";
import wisdomtreePrimeIcon from "../../assets/wallets/icons/wisdomtree-prime.webp";
import xrocketIcon from "../../assets/wallets/icons/xrocket.webp";
import zarIcon from "../../assets/wallets/icons/zar.webp";
import zendwalletIcon from "../../assets/wallets/icons/zendwallet.webp";
import zengoIcon from "../../assets/wallets/icons/zengo.webp";
import zerionIcon from "../../assets/wallets/icons/zerion.webp";
import zyptoIcon from "../../assets/wallets/icons/zypto.webp";

export type WalletRecord = {
  /** Brand display name; infrastructure SDK entries use an `SDK` suffix. */
  name: string;
  /** Short, neutral product summary suitable for compact directory surfaces. */
  tagline?: string;
  /** Slug of the owning company in `src/companies`, when one exists. */
  companyId?: string;
  /** Alternate, historical, or normalized product names that map to this record. */
  aliases?: string[];
  category: WalletCategory;
  platforms: WalletPlatform[];
  features: WalletFeature[];
  description: string;
  website: string;
  /** Verified wallet product icon; omit to fall back to the placeholder. */
  icon?: ImportedAssetModule;
  /** Date (YYYY-MM-DD) the record was last researched end-to-end. */
  lastVerified?: WalletVerificationDate;
};

export const DEFAULT_WALLET_ICON: ImportedAssetModule = defaultWalletIcon;

/**
 * Canonical Solana wallet directory records, keyed by wallet slug.
 * This is the single source of truth: research updates edit these records
 * directly. No override layers exist.
 */
const walletRecords = {
  atomic: {
    name: "Atomic Wallet",
    category: "consumer",
    platforms: ["ios", "android", "chrome", "desktop"],
    features: [
      "non_custodial",
      "buy_crypto",
      "hold_nfts",
      "staking",
      "multi_chain",
    ],
    description:
      "Non-custodial wallet for desktop, mobile, and Chrome covering 1000+ assets, with bank-card purchases, built-in swaps, NFT storage, and SOL staking",
    website: "https://atomicwallet.io/",
    icon: atomicwalletIcon,
    lastVerified: "2026-09-02",
  },
  arculus: {
    name: "Arculus",
    category: "hardware",
    platforms: ["ios", "android", "hardware"],
    features: [
      "non_custodial",
      "hold_nfts",
      "staking",
      "hardware",
      "multi_chain",
      "buy_crypto",
    ],
    description:
      "NFC card hardware wallet paired with a self-custody mobile app, supporting Solana assets and NFTs, native SOL staking, and 50+ blockchain networks",
    website:
      "https://www.getarculus.com/products/arculus-cold-storage-wallet.html",
    icon: arculusIcon,
    lastVerified: "2026-09-02",
  },
  aurus: {
    name: "Aurus",
    category: "consumer",
    platforms: ["ios", "android"],
    features: ["non_custodial", "staking", "hardware", "solana_native"],
    description:
      "Self-custody Solana trading wallet for iOS and Android with quotes from multiple swap venues, portfolio alerts, SOL liquid staking, and Ledger signing",
    website: "https://www.aur.us/",
    icon: aurusIcon,
    lastVerified: "2026-12-02",
  },
  avici: {
    name: "Avici",
    category: "payments",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "card_spending",
      "gas_abstraction",
      "social_recovery",
      "multi_chain",
    ],
    description:
      "Self-custody mobile wallet for Solana and EVM networks with social sign-in, passkey approvals, sponsored Solana transactions, and built-in stablecoin transfers and swaps",
    website: "https://avici.money/",
    icon: aviciIcon,
    lastVerified: "2026-09-02",
  },
  backpack: {
    name: "Backpack",
    tagline: "Staking, NFTs, and multisig",
    category: "consumer",
    platforms: ["ios", "android", "chrome", "brave", "edge"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "staking",
      "hardware",
      "multi_chain",
      "solana_native",
      "multi_sig",
    ],
    description:
      "Self-custody wallet for Solana and multiple EVM networks with browser and mobile apps, in-wallet MoonPay purchases and sales, staking and NFT controls, and Ledger, Trezor, and Keystone-backed multisig workflows",
    website: "https://backpack.app/",
    icon: backpackIcon,
    lastVerified: "2026-09-02",
  },
  "bc-vault": {
    name: "BC Vault",
    category: "hardware",
    platforms: ["desktop", "hardware", "ios", "android"],
    features: ["non_custodial", "staking", "hardware", "multi_chain"],
    description:
      "Hardware wallet with encrypted backups and desktop, iOS, and Android apps, supporting Solana transactions and WalletConnect-based SOL staking",
    website: "https://bc-vault.com/",
    icon: bcVaultIcon,
    lastVerified: "2026-09-02",
  },
  binance: {
    name: "Binance",
    aliases: ["binance-web3-wallet"],
    category: "consumer",
    platforms: ["ios", "android", "chrome", "web"],
    features: ["non_custodial", "buy_crypto", "mpc", "staking", "multi_chain"],
    description:
      "Self-custody MPC wallet built into the Binance app with a Chrome extension, covering EVM, Solana, and TRON networks with cross-chain swaps and in-wallet SOL staking via BNSOL",
    website: "https://web3.binance.com/",
    icon: binanceIcon,
    lastVerified: "2026-09-02",
  },
  bitget: {
    name: "Bitget",
    aliases: ["bitkeep"],
    category: "consumer",
    platforms: ["ios", "android", "chrome"],
    features: [
      "non_custodial",
      "solana_pay",
      "buy_crypto",
      "sell_crypto",
      "card_spending",
      "hold_nfts",
      "mpc",
      "gas_abstraction",
      "staking",
      "multi_chain",
    ],
    description:
      "Self-custody wallet spanning 130+ blockchains with MPC security, gas-free Solana transfers via GetGas, Solana Pay QR payments, native SOL staking, and card-based fiat on/off-ramps",
    website: "https://web3.bitget.com/",
    icon: bitgetIcon,
    lastVerified: "2026-09-02",
  },
  bitgo: {
    name: "BitGo SDK",
    aliases: ["bitgo-as-a-service"],
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "custodial",
      "non_custodial",
      "mpc",
      "staking",
      "spending_limits",
      "private_key_infrastructure",
      "multi_chain",
      "multi_sig",
    ],
    description:
      "Wallet-as-a-service APIs and SDKs for 1700+ assets with custodial and client-key wallet options, TSS signing for Solana, velocity controls and whitelisting, and in-platform SOL staking",
    website: "https://www.bitgo.com/products/wallet-as-a-service",
    icon: bitgoIcon,
    lastVerified: "2026-09-02",
  },
  bitnovo: {
    name: "Bitnovo",
    category: "consumer",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "multi_chain",
    ],
    description:
      "Self-custodial mobile wallet from Spanish platform Bitnovo supporting SOL among 15 assets, with card, SEPA, and cash-voucher purchases, euro cash-out, and NFT management",
    website: "https://www.bitnovo.com/en/wallet",
    icon: bitnovoIcon,
    lastVerified: "2026-09-02",
  },
  "bitpanda-vision": {
    name: "Bitpanda Vision",
    aliases: ["bitpanda", "bitpanda-defi-wallet", "vision-wallet"],
    category: "consumer",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "gas_abstraction",
      "social_recovery",
      "multi_chain",
    ],
    description:
      "Non-custodial mobile wallet from Bitpanda for one-click swaps across 5,000+ tokens on Solana, Ethereum, and six other chains, with sponsored gas on eligible transactions and optional encrypted two-shard backup",
    website: "https://www.bitpanda.com/en/web3/vision-wallet",
    icon: bitpandaVisionIcon,
    lastVerified: "2026-09-02",
  },
  bitpay: {
    name: "BitPay",
    category: "payments",
    platforms: ["ios", "android", "desktop"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "get_paid",
      "open_source",
      "multi_chain",
      "multi_sig",
    ],
    description:
      "Open-source self-custody wallet from payments processor BitPay supporting SOL, SPL tokens, and Solana stablecoins for merchant payments, gift cards, and bill pay, with partner on-ramps, swaps, cash-out to bank or PayPal, and optional multisig",
    website: "https://www.bitpay.com/wallet",
    icon: bitpayIcon,
    lastVerified: "2026-09-02",
  },
  "blockchain-com": {
    name: "Blockchain.com",
    aliases: ["blockchain", "blockchain-dot-com"],
    category: "consumer",
    platforms: ["ios", "android", "web"],
    features: [
      "custodial",
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "multi_chain",
    ],
    description:
      "Wallet app pairing a custodial trading account with a non-custodial DeFi Wallet, supporting SOL and Solana tokens, card and bank purchases, fiat withdrawals, and in-wallet swaps",
    website: "https://www.blockchain.com/wallet",
    icon: blockchainComIcon,
    lastVerified: "2026-09-02",
  },
  blockradar: {
    name: "Blockradar",
    category: "infrastructure",
    platforms: ["api"],
    features: [
      "non_custodial",
      "get_paid",
      "gas_abstraction",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Stablecoin wallet and checkout infrastructure API for fintechs, with non-custodial deposit addresses and payment links on Solana and other chains, auto-sweeping, sponsored gas fees, and built-in AML screening",
    website: "https://www.blockradar.co/",
    icon: blockradarIcon,
    lastVerified: "2026-09-02",
  },
  brave: {
    name: "Brave",
    companyId: "brave",
    aliases: ["brave-wallet"],
    category: "consumer",
    platforms: ["ios", "android", "desktop"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "open_source",
      "hardware",
      "multi_chain",
    ],
    description:
      "Self-custody wallet built into the Brave browser with Solana and EVM chains, DEX-aggregated swaps, an NFT gallery, Ramp and Transak fiat on/off-ramps, and desktop Ledger and Trezor support",
    website: "https://brave.com/wallet/",
    icon: braveIcon,
    lastVerified: "2026-09-02",
  },
  bron: {
    name: "Bron",
    aliases: ["bron-wallet"],
    category: "institutional",
    platforms: ["ios", "android", "web", "api"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "mpc",
      "social_recovery",
      "staking",
      "spending_limits",
      "multi_chain",
      "multi_sig",
    ],
    description:
      "Self-custodial MPC treasury wallet for teams and family offices with 2-of-3 key shards, guardian recovery, approval policies, SOL staking, and fiat ramps across 15 networks",
    website: "https://bron.org/",
    icon: bronIcon,
    lastVerified: "2026-09-02",
  },
  "cactus-custody": {
    name: "Cactus Custody",
    aliases: ["cactus", "cactus-link", "matrixport-cactus-custody"],
    category: "institutional",
    platforms: ["chrome", "web", "api"],
    features: [
      "custodial",
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "mpc",
      "spending_limits",
      "private_key_infrastructure",
      "multi_chain",
      "multi_sig",
    ],
    description:
      "Matrixport's Hong Kong-licensed institutional custodian with HSM cold storage, a self-custody MPC-TSS option, approval workflows, and Cactus Link DeFi access spanning Solana, Bitcoin, and 25+ EVM chains",
    website: "https://www.mycactus.com/",
    icon: cactusCustodyIcon,
    lastVerified: "2026-09-02",
  },
  cake: {
    name: "Cake Wallet",
    category: "consumer",
    platforms: ["ios", "android", "desktop"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "open_source",
      "hardware",
      "multi_chain",
    ],
    description:
      "Open-source, MIT-licensed non-custodial wallet for Monero, Bitcoin, Ethereum, and Solana with built-in swaps, buy and sell flows, and hardware wallet support",
    website: "https://cakewallet.com/",
    icon: cakewalletIcon,
    lastVerified: "2026-09-02",
  },
  cdp: {
    name: "CDP SDK",
    companyId: "coinbase",
    aliases: [
      "cdp-coinbase",
      "cdp-embedded-wallets",
      "cdp-server-wallets",
      "coinbase-developer-platform",
    ],
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "non_custodial",
      "social_recovery",
      "spending_limits",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Coinbase's wallet infrastructure with TEE-secured server wallets and email or social login embedded wallets, policy-enforced spending limits, and full Solana mainnet support",
    website: "https://www.coinbase.com/developer-platform/products/wallets",
    icon: cdpIcon,
    lastVerified: "2026-09-02",
  },
  cfx: {
    name: "CFX",
    aliases: ["cfx-labs", "movemoney"],
    category: "payments",
    platforms: ["web", "api"],
    features: ["get_paid", "multi_chain"],
    description:
      "Payments infrastructure connecting bank balances to onchain settlement, with APIs for transfers and payouts on Solana, Ethereum, and Base",
    website: "https://cfx.to/",
    icon: cfxIcon,
    lastVerified: "2026-09-02",
  },
  circle: {
    name: "Circle SDK",
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "custodial",
      "non_custodial",
      "mpc",
      "gas_abstraction",
      "spending_limits",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Wallet-as-a-service APIs with MPC key management, user- or developer-controlled custody, Gas Station fee sponsorship for Solana accounts, and wallet-layer spending policies",
    website: "https://www.circle.com/wallets",
    icon: circleIcon,
    lastVerified: "2026-09-02",
  },
  "civic-auth": {
    name: "Civic Auth SDK",
    aliases: ["civic-embedded-wallets"],
    category: "infrastructure",
    platforms: ["sdk"],
    features: [
      "non_custodial",
      "social_recovery",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Embedded wallet SDK for React and Next.js that provisions non-custodial Solana and EVM wallets behind SSO login, with user-approved signing and identity-provider recovery",
    website: "https://docs.civic.com/web3/embedded-wallets",
    icon: civicAuthIcon,
    lastVerified: "2026-09-02",
  },
  cobo: {
    name: "Cobo Portal",
    aliases: ["cobo-portal"],
    category: "institutional",
    platforms: ["ios", "android", "web", "api"],
    features: [
      "custodial",
      "mpc",
      "spending_limits",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Institutional platform combining custodial, MPC, smart contract, and exchange wallets across 80+ chains including Solana, with role-based transaction policies and approval workflows",
    website: "https://www.cobo.com/products/portal",
    icon: coboIcon,
    lastVerified: "2026-09-02",
  },
  coca: {
    name: "COCA",
    aliases: ["coca-wallet"],
    category: "payments",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "buy_crypto",
      "card_spending",
      "mpc",
      "social_recovery",
      "multi_chain",
    ],
    description:
      "Non-custodial MPC wallet and self-banking app with a Visa debit card for spending stablecoins, seedless biometric recovery, and Solana among 15 supported blockchains",
    website: "https://www.coca.xyz/",
    icon: cocaIcon,
    lastVerified: "2026-09-02",
  },
  coin: {
    name: "Coin Wallet",
    category: "consumer",
    platforms: ["ios", "android", "desktop", "web"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "open_source",
      "multi_chain",
    ],
    description:
      "Self-custodial, MIT-licensed open-source wallet dating to 2015 with mobile, desktop, and web apps plus in-app buy, sell, and swaps across Solana and 20+ other chains",
    website: "https://coin.space/",
    icon: coinwalletIcon,
    lastVerified: "2026-09-02",
  },
  coin98: {
    name: "Coin98",
    category: "consumer",
    platforms: ["ios", "android", "chrome", "web"],
    features: ["non_custodial", "hold_nfts", "hardware", "multi_chain"],
    description:
      "Non-custodial multi-chain wallet with mobile apps, a Chrome extension, and a web wallet covering 140+ blockchains including Solana, with NFT management, cross-chain swaps via its SpaceGate bridge, and Ledger and Trezor support",
    website: "https://coin98.com/",
    icon: coin98Icon,
    lastVerified: "2026-09-02",
  },
  coinbase: {
    name: "Coinbase Wallet",
    companyId: "coinbase",
    aliases: ["base", "base-app", "base-formerly-coinbase", "coinbase-wallet"],
    category: "consumer",
    platforms: ["ios", "android", "chrome", "web"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "gas_abstraction",
      "social_recovery",
      "multi_chain",
    ],
    description:
      "Coinbase self-custody wallet with mobile apps and a web trading terminal, supporting Bitcoin, Ethereum, and Solana, fiat funding, and passkey backups",
    website: "https://wallet.coinbase.com/",
    icon: coinbaseIcon,
    lastVerified: "2026-09-02",
  },
  "coinbase-prime-onchain": {
    name: "Coinbase Prime",
    companyId: "coinbase",
    aliases: ["coinbase-prime-web3-wallet", "prime-onchain-wallet"],
    category: "institutional",
    platforms: ["ios", "chrome", "web"],
    features: [
      "non_custodial",
      "hold_nfts",
      "mpc",
      "spending_limits",
      "multi_chain",
    ],
    description:
      "Institutional non-custodial MPC wallet for Solana and EVM networks with browser and mobile approvals, policy controls, dApp access, and NFT management",
    website:
      "https://help.coinbase.com/en/prime/onchain-wallet/introduction-to-coinbase-prime-onchain-wallet",
    icon: coinbaseIcon,
    lastVerified: "2026-09-02",
  },
  "coinex-wallet": {
    name: "CoinEx",
    aliases: ["coinex", "viawallet"],
    category: "consumer",
    platforms: ["ios", "android"],
    features: ["non_custodial", "hold_nfts", "multi_chain"],
    description:
      "Self-custody mobile wallet from CoinEx Group, formerly ViaWallet, managing 50+ chains including Solana with NFT send and receive, cross-chain swaps, and a dApp browser",
    website: "https://wallet.coinex.com/",
    icon: coinexWalletIcon,
    lastVerified: "2026-09-02",
  },
  coinflip: {
    name: "CoinFlip",
    category: "consumer",
    platforms: ["ios", "android"],
    features: ["non_custodial", "buy_crypto", "multi_chain"],
    description:
      "Mobile wallet for holding and transferring crypto, including SOL, with QR-based access to CoinFlip ATMs for cash purchases and withdrawals",
    website: "https://coinflip.tech/wallet",
    icon: coinflipIcon,
    lastVerified: "2026-09-02",
  },
  coinpayments: {
    name: "CoinPayments",
    category: "payments",
    platforms: ["ios", "android", "web"],
    features: ["custodial", "get_paid", "multi_chain"],
    description:
      "Crypto payment gateway with custodial web and mobile Personal Wallets for storing, sending, and receiving SOL, USDC, and USDT on Solana alongside Bitcoin, Ethereum, and stablecoins",
    website: "https://www.coinpayments.net/",
    icon: coinpaymentsIcon,
    lastVerified: "2026-09-02",
  },
  coolwallet: {
    name: "CoolWallet",
    aliases: ["coolwallet-app", "coolwallet-go", "coolwallet-pro"],
    category: "hardware",
    platforms: ["ios", "android", "hardware"],
    features: [
      "non_custodial",
      "buy_crypto",
      "hold_nfts",
      "staking",
      "hardware",
      "multi_chain",
    ],
    description:
      "Card-shaped hardware wallet family (Pro, Go, S) with a companion app for SOL staking via Everstake or Figment, NFTs, fiat purchases, and 10+ blockchains including Solana",
    website: "https://www.coolwallet.io/pages/coolwallet-app",
    icon: coolwalletIcon,
    lastVerified: "2026-09-02",
  },
  cregis: {
    name: "Cregis",
    category: "institutional",
    platforms: ["ios", "android", "api"],
    features: [
      "non_custodial",
      "mpc",
      "get_paid",
      "spending_limits",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Enterprise self-custody MPC wallet and wallet-as-a-service API with multi-level approval rules and a merchant payment engine accepting SOL, USDT, and USDC on Solana",
    website: "https://www.cregis.com/",
    icon: cregisIcon,
    lastVerified: "2026-09-02",
  },
  cropty: {
    name: "Cropty",
    category: "consumer",
    platforms: ["ios", "android", "chrome", "web"],
    features: ["custodial", "buy_crypto", "multi_chain"],
    description:
      "Custodial multi-chain wallet with iOS, Android, web, and Chrome extension apps, card and Apple Pay purchases, crypto-backed loans, and Solana among nine supported networks",
    website: "https://www.cropty.io/",
    icon: croptyIcon,
    lastVerified: "2026-09-02",
  },
  crossmint: {
    name: "Crossmint SDK",
    aliases: ["crossmint-custodial", "crossmint-non-custodial"],
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "custodial",
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "mpc",
      "gas_abstraction",
      "social_recovery",
      "spending_limits",
      "open_source",
      "private_key_infrastructure",
      "multi_chain",
      "multi_sig",
    ],
    description:
      "Embedded wallet API and SDK for Solana and 50+ chains, with custodial, non-custodial, hybrid, and Crossmint-managed MPC configurations through one integration, plus gas sponsorship, recovery signers, onramps, and programmable approval controls",
    website: "https://www.crossmint.com/products/wallet-infrastructure",
    icon: crossmintIcon,
    lastVerified: "2026-09-02",
  },
  "crypto-com-onchain": {
    name: "Crypto.com Onchain",
    aliases: ["crypto-com-defi-wallet", "crypto-com-wallet"],
    category: "consumer",
    platforms: ["ios", "android", "chrome", "web"],
    features: [
      "non_custodial",
      "buy_crypto",
      "hold_nfts",
      "hardware",
      "multi_chain",
    ],
    description:
      "Self-custody wallet available through Onchain mode in the Ult app, retaining existing keys and balances with support for Solana assets and dApp connections",
    website: "https://crypto.com/us/onchain",
    icon: cryptoComOnchainIcon,
    lastVerified: "2026-09-02",
  },
  cryptomus: {
    name: "Cryptomus",
    category: "consumer",
    platforms: ["ios", "android", "web"],
    features: ["custodial", "get_paid", "multi_chain", "buy_crypto"],
    description:
      "Custodial wallet and merchant payment platform with web and mobile apps, Solana invoices and checkout, internal transfers, and card or bank crypto purchases",
    website: "https://cryptomus.com/",
    icon: cryptomusIcon,
    lastVerified: "2026-09-02",
  },
  cwallet: {
    name: "Cwallet",
    aliases: ["cozywallet"],
    category: "consumer",
    platforms: ["ios", "android", "web"],
    features: [
      "custodial",
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "get_paid",
      "card_spending",
      "hold_nfts",
      "mpc",
      "multi_chain",
    ],
    description:
      "Hybrid wallet app spanning 60+ chains including Solana, with custodial and self-custody accounts, fiat buy and sell ramps, NFT support, and payment links or QR codes for accepting crypto tips",
    website: "https://cwallet.com",
    icon: cwalletIcon,
    lastVerified: "2026-09-02",
  },
  cypherock: {
    name: "Cypherock",
    category: "hardware",
    platforms: ["desktop", "hardware"],
    features: [
      "non_custodial",
      "buy_crypto",
      "hold_nfts",
      "open_source",
      "hardware",
      "multi_chain",
    ],
    description:
      "Seedless hardware wallet splitting keys across an X1 Vault and four NFC cards via Shamir Secret Sharing, with the open-source cySync desktop app covering Solana among 9,000+ assets",
    website: "https://www.cypherock.com/",
    icon: cypherockIcon,
    lastVerified: "2026-09-02",
  },
  d3fenders: {
    name: "D3fenders",
    category: "consumer",
    platforms: ["chrome"],
    features: ["non_custodial", "hold_nfts", "multi_chain"],
    description:
      "Self-custody browser wallet for Solana and EVM networks with NFT transfers, Wallet Standard connectivity, and optional vault protection requiring a wallet signature and a 2FA code",
    website: "https://d3fenders.com/",
    icon: d3fendersIcon,
    lastVerified: "2026-09-02",
  },
  dcent: {
    name: "D'CENT",
    aliases: ["dcent-wallet"],
    category: "hardware",
    platforms: ["ios", "android", "hardware", "chrome", "brave", "edge"],
    features: ["non_custodial", "hold_nfts", "hardware", "multi_chain"],
    description:
      "Biometric hardware wallet with mobile companion apps and a hardware-backed Chromium extension, supporting SOL and SPL assets, Solana dApps and NFTs, and other blockchain networks",
    website: "https://store.dcentwallet.com/pages/solana-wallet",
    icon: dcentIcon,
    lastVerified: "2026-09-02",
  },
  decaf: {
    name: "Decaf",
    category: "payments",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "get_paid",
      "card_spending",
      "gas_abstraction",
      "multi_chain",
      "solana_native",
    ],
    description:
      "Non-custodial payments wallet on Solana and Stellar for USDC and USDT, with gasless transfers, payment links, bank withdrawals, and MoneyGram cash-out in 184 currencies",
    website: "https://www.decaf.so/",
    icon: decafIcon,
    lastVerified: "2026-09-02",
  },
  dfns: {
    name: "DFNS SDK",
    aliases: ["dfns-as-a-service-platform-waas"],
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "custodial",
      "non_custodial",
      "mpc",
      "spending_limits",
      "private_key_infrastructure",
      "multi_chain",
      "multi_sig",
    ],
    description:
      "Wallet-as-a-service API with MPC key shares distributed across enclaved nodes, org- or user-controlled custody, and a policy engine for velocity limits and M-of-N quorums across 100+ networks including Solana",
    website: "https://www.dfns.co/wallet-as-a-service",
    icon: dfnsIcon,
    lastVerified: "2026-09-02",
  },
  dynamic: {
    name: "Dynamic SDK",
    companyId: "dynamic",
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "non_custodial",
      "buy_crypto",
      "mpc",
      "gas_abstraction",
      "social_recovery",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Non-custodial embedded wallet infrastructure with TSS-MPC signing, passkey and social login, onramp funding, and sponsored Solana transaction fees across EVM, Solana, Bitcoin, and Sui",
    website: "https://www.fireblocks.com/dynamic",
    icon: dynamicIcon,
    lastVerified: "2026-09-02",
  },
  edge: {
    name: "Edge",
    aliases: ["edge-wallet"],
    category: "consumer",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "open_source",
      "multi_chain",
    ],
    description:
      "Open-source self-custody mobile wallet with client-side encryption, supporting Solana with custom SPL tokens among 14+ chains, plus in-app buy and sell through partners like MoonPay and Simplex",
    website: "https://edge.app/",
    icon: edgeIcon,
    lastVerified: "2026-09-02",
  },
  ellipal: {
    name: "ELLIPAL",
    aliases: ["ellipal-titan-2-0"],
    category: "hardware",
    platforms: ["ios", "android", "hardware"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "hardware",
      "multi_chain",
    ],
    description:
      "Hardware wallet family with a non-custodial mobile app for Solana and other networks, combining QR signing on Titan devices with NFC signing on X Card",
    website: "https://www.ellipal.com/",
    icon: ellipalIcon,
    lastVerified: "2026-09-02",
  },
  emcd: {
    name: "Coinhold Wallet",
    aliases: ["emcd", "emcd-wallet"],
    category: "consumer",
    platforms: ["ios", "android", "web"],
    features: [
      "custodial",
      "buy_crypto",
      "sell_crypto",
      "card_spending",
      "multi_chain",
    ],
    description:
      "Custodial wallet formerly offered under EMCD, supporting SOL and other crypto assets, in-app purchases and P2P exchange, and a Visa card funded from the wallet",
    website: "https://coinhold.io/crypto-wallet/",
    icon: coinholdIcon,
    lastVerified: "2026-09-02",
  },
  enkrypt: {
    name: "Enkrypt",
    category: "consumer",
    platforms: ["chrome", "firefox", "brave", "edge"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "staking",
      "open_source",
      "hardware",
      "multi_chain",
    ],
    description:
      "Open-source self-custody browser extension by MyEtherWallet spanning 70+ chains, with in-wallet SOL staking, MoonPay buy and sell, NFT management, and Ledger support",
    website: "https://www.enkrypt.com/",
    icon: enkryptIcon,
    lastVerified: "2026-09-02",
  },
  ethos: {
    name: "Ethos",
    aliases: ["ethos-defi"],
    category: "consumer",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "gas_abstraction",
      "social_recovery",
      "multi_chain",
    ],
    description:
      "Self-custody mobile trading wallet with cross-chain swaps over nine blockchains, gasless Solana trades paid in the token being sold, and seedless Magic Key recovery from three words",
    website: "https://www.ethosdefi.com/",
    icon: ethosIcon,
    lastVerified: "2026-09-02",
  },
  exodus: {
    name: "Exodus",
    aliases: ["exodus-wallet"],
    category: "consumer",
    platforms: ["ios", "android", "chrome", "desktop"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "card_spending",
      "hold_nfts",
      "staking",
      "hardware",
      "multi_chain",
    ],
    description:
      "Self-custody wallet for desktop, mobile, and browser with card and Apple Pay buys and sells, swaps, SOL staking via Everstake, an NFT gallery, and Trezor integration",
    website: "https://www.exodus.com/",
    icon: exodusIcon,
    lastVerified: "2026-09-02",
  },
  "fireblocks-embedded": {
    name: "Fireblocks SDK",
    companyId: "fireblocks",
    aliases: ["fireblocks"],
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "non_custodial",
      "mpc",
      "gas_abstraction",
      "social_recovery",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Non-custodial embedded wallet infrastructure with MPC key management, web, iOS, and Android SDKs, seedless cloud-backup recovery, and gas sponsorship across Solana, Bitcoin, and EVM chains",
    website: "https://www.fireblocks.com/products/embedded-wallets",
    icon: fireblocksEmbeddedIcon,
    lastVerified: "2026-09-02",
  },
  "fireblocks-platform": {
    name: "Fireblocks",
    companyId: "fireblocks",
    aliases: ["fireblocks-institutional", "fireblocks-treasury"],
    category: "institutional",
    platforms: ["web", "api", "sdk"],
    features: [
      "mpc",
      "spending_limits",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Institutional MPC wallet and treasury platform with policy-controlled signing, API and SDK access, and support for Solana payments, custody operations, and other blockchain networks",
    website: "https://www.fireblocks.com/customers/solana",
    icon: fireblocksEmbeddedIcon,
    lastVerified: "2026-09-02",
  },
  fordefi: {
    name: "Fordefi",
    category: "institutional",
    platforms: ["ios", "android", "chrome", "web", "api", "sdk"],
    features: [
      "non_custodial",
      "mpc",
      "spending_limits",
      "private_key_infrastructure",
      "multi_chain",
      "gas_abstraction",
    ],
    description:
      "Institutional MPC self-custody wallet with mobile approvals, a browser extension, a web console, and APIs, supporting configurable transaction policies and fee sponsorship for in-app transfers on Solana and other supported networks",
    website: "https://www.fordefi.com/",
    icon: fordefiIcon,
    lastVerified: "2026-09-02",
  },
  foxwallet: {
    name: "FoxWallet",
    aliases: ["fox-wallet"],
    category: "consumer",
    platforms: ["ios", "android", "chrome"],
    features: ["non_custodial", "hold_nfts", "multi_chain"],
    description:
      "Self-custody mobile wallet covering 100+ chains including Solana, Bitcoin, and Aleo, with locally encrypted keys, NFT support, phishing-site blocking, and a companion Chrome extension",
    website: "https://foxwallet.com/",
    icon: foxwalletIcon,
    lastVerified: "2026-09-02",
  },
  fuse: {
    name: "Fuse",
    tagline: "Smart recovery and spending controls",
    companyId: "squads",
    aliases: ["fuse-wallet"],
    category: "consumer",
    platforms: ["ios"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "card_spending",
      "gas_abstraction",
      "social_recovery",
      "staking",
      "spending_limits",
      "hardware",
      "solana_native",
      "multi_sig",
    ],
    description:
      "Solana smart wallet on Squads Protocol with multifactor approvals and recovery keys, programmable spending limits, sponsored transactions, SOL staking, bank on/off-ramps, and a virtual Visa card",
    website: "https://www.fusewallet.com/",
    icon: fuseIcon,
    lastVerified: "2026-09-02",
  },
  fxwallet: {
    name: "FxWallet",
    category: "consumer",
    platforms: ["ios", "android"],
    features: ["non_custodial", "hold_nfts", "hardware", "multi_chain"],
    description:
      "Self-custody mobile wallet for Solana and other networks, with hardware wallet integration, an offline signing mode, dApp access, and cross-chain swaps",
    website: "https://www.fxwallet.com/",
    icon: fxwalletIcon,
    lastVerified: "2026-09-02",
  },
  "galaxy-custody": {
    name: "Galaxy Custody Infrastructure",
    companyId: "galaxy",
    aliases: ["gk8", "gk8-by-galaxy", "galaxycustody"],
    category: "institutional",
    platforms: ["android"],
    features: [
      "non_custodial",
      "mpc",
      "spending_limits",
      "private_key_infrastructure",
      "multi_chain",
      "multi_sig",
    ],
    description:
      "Institutional self-custody infrastructure, formerly GK8, with Solana DeFi access through uMPC wallets, role-based transaction policies, and multi-step approvals",
    website: "https://www.galaxy.com/infrastructure/custody",
    icon: galaxyCustodyIcon,
    lastVerified: "2026-12-02",
  },
  gate: {
    name: "Gate",
    category: "consumer",
    platforms: ["ios", "android", "chrome", "web"],
    features: ["non_custodial", "multi_chain"],
    description:
      "Self-custodial wallet from the Gate exchange spanning mobile, web, and a Chrome extension, with swaps, bridging, and dApp access across 100+ chains including Solana",
    website: "https://web3.gate.com/",
    icon: gateIcon,
    lastVerified: "2026-09-02",
  },
  gem: {
    name: "Gem Wallet",
    category: "consumer",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "staking",
      "open_source",
      "multi_chain",
    ],
    description:
      "Fully open-source self-custodial mobile wallet for 100+ chains including Solana, with built-in swaps, fiat on-ramp in 170+ countries, NFTs, and SOL staking via validator delegation",
    website: "https://gemwallet.com/",
    icon: gemIcon,
    lastVerified: "2026-09-02",
  },
  guarda: {
    name: "Guarda Wallet",
    category: "consumer",
    platforms: ["ios", "android", "chrome", "brave", "desktop", "web"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "staking",
      "hardware",
      "multi_chain",
      "multi_sig",
    ],
    description:
      "Non-custodial wallet for 70+ blockchains across web, desktop, mobile, and a browser extension, with in-app SOL staking, card-based buy and sell, multisig protection, and Ledger integration",
    website: "https://guarda.com/",
    icon: guardaIcon,
    lastVerified: "2026-09-02",
  },
  helium: {
    name: "Helium",
    aliases: ["helium-network"],
    category: "consumer",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "hold_nfts",
      "open_source",
      "solana_native",
      "hardware",
    ],
    description:
      "Open-source mobile wallet for the Solana-based Helium network, managing HNT, MOBILE, IOT, SOL, and USDC with Hotspot NFT transfers, reward claims, and governance voting",
    website: "https://docs.helium.com/wallets/helium-wallet-app/",
    icon: heliumIcon,
    lastVerified: "2026-09-02",
  },
  "hex-trust": {
    name: "Hex Trust",
    category: "institutional",
    platforms: ["web", "api"],
    features: [
      "custodial",
      "mpc",
      "staking",
      "spending_limits",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Regulated institutional custody wallet with MPC and HSM-backed key management, approval policies, API access, and support for Solana assets and SOL staking",
    website: "https://www.hextrust.com/custody",
    icon: hexTrustIcon,
    lastVerified: "2026-09-02",
  },
  "hot-wallet": {
    name: "HOT Wallet",
    aliases: ["here-wallet", "hot-labs"],
    category: "consumer",
    platforms: ["ios", "android", "chrome", "web"],
    features: [
      "non_custodial",
      "hold_nfts",
      "mpc",
      "gas_abstraction",
      "staking",
      "multi_chain",
    ],
    description:
      "Non-custodial MPC wallet spanning mobile, Chrome extension, and Telegram, with in-app SOL staking, Jupiter-powered Solana swaps, and gas paid in any token across 140+ chains",
    website: "https://hot-labs.org/wallet/",
    icon: hotWalletIcon,
    lastVerified: "2026-09-02",
  },
  hotcoin: {
    name: "Hotcoin",
    aliases: ["hotcoin-global", "hotcoin-web3-wallet"],
    category: "consumer",
    platforms: ["ios", "android"],
    features: ["non_custodial", "hold_nfts", "multi_chain"],
    description:
      "Web3 wallet built into the Hotcoin exchange mobile apps, adding Solana chain assets alongside swaps, DApp access, and NFT management under user-controlled asset custody",
    website: "https://www.hotcoin.com/en_US/web3",
    icon: hotcoinIcon,
    lastVerified: "2026-09-02",
  },
  infinex: {
    name: "Infinex",
    category: "consumer",
    platforms: ["chrome", "web"],
    features: [
      "non_custodial",
      "hold_nfts",
      "gas_abstraction",
      "social_recovery",
      "staking",
      "multi_chain",
    ],
    description:
      "Passkey-secured non-custodial account app spanning 26 networks including Solana, with gasless cross-chain swaps, jupSOL liquid staking yield, select NFT support, and email-based recovery",
    website: "https://infinex.xyz/",
    icon: infinexIcon,
    lastVerified: "2026-09-02",
  },
  iopay: {
    name: "ioPay",
    aliases: ["iotex"],
    category: "consumer",
    platforms: ["ios", "android"],
    features: ["non_custodial", "multi_chain"],
    description:
      "Self-custody mobile wallet from the IoTeX team covering Solana, Bitcoin, Ethereum, and other default networks, with in-wallet trading, a dApp browser, and native Polymarket prediction access",
    website: "https://iopay.me/",
    icon: iopayIcon,
    lastVerified: "2026-09-02",
  },
  jupiter: {
    name: "Jupiter",
    tagline: "Gasless swaps, sends, and payments",
    companyId: "jupiter",
    aliases: ["jupiter-mobile"],
    category: "consumer",
    platforms: ["ios", "android", "chrome", "brave", "edge"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "get_paid",
      "card_spending",
      "hold_nfts",
      "gas_abstraction",
      "spending_limits",
      "hardware",
      "solana_native",
      "social_recovery",
    ],
    description:
      "Non-custodial Solana-only wallet from Jupiter with mobile apps and a browser extension, gasless swaps and sends, shareable payment links, fiat on- and off-ramps, and hardware-wallet support",
    website: "https://jup.ag/wallet",
    icon: jupiterIcon,
    lastVerified: "2026-09-02",
  },
  keepkey: {
    name: "KeepKey",
    aliases: ["keepkey-vault-desktop"],
    category: "hardware",
    platforms: ["ios", "chrome", "desktop", "hardware"],
    features: ["non_custodial", "open_source", "hardware", "multi_chain"],
    description:
      "Hardware wallet with open-source firmware, the KeepKey Vault desktop app for send, receive, and no-KYC cross-chain swaps across Solana and 10 other native chains, and an iOS companion app for portfolio monitoring",
    website: "https://keepkey.com/",
    icon: keepkeyIcon,
    lastVerified: "2026-09-02",
  },
  keystone: {
    name: "Keystone",
    aliases: ["keystone-nexus"],
    category: "hardware",
    platforms: ["ios", "android", "hardware"],
    features: [
      "non_custodial",
      "hold_nfts",
      "staking",
      "open_source",
      "hardware",
      "multi_chain",
    ],
    description:
      "Air-gapped hardware wallet family signing via QR codes, with open-source firmware, the Keystone Nexus companion app, Solflare integration covering SOL staking, and 5,500+ assets across 45+ chains",
    website: "https://keyst.one/",
    icon: keystoneIcon,
    lastVerified: "2026-09-02",
  },
  klever: {
    name: "Klever Wallet",
    aliases: ["klever-extension", "kleversafe"],
    category: "consumer",
    platforms: ["ios", "android", "chrome", "brave", "edge", "hardware"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "hardware",
      "multi_chain",
    ],
    description:
      "Self-custody wallet for Solana and 40+ blockchains with mobile and Chromium browser apps, integrated fiat on- and off-ramps, NFT support, and optional KleverSafe hardware signing",
    website: "https://klever.io/crypto-wallet/solana-sol/",
    icon: kleverIcon,
    lastVerified: "2026-09-02",
  },
  kraken: {
    name: "Kraken",
    category: "consumer",
    platforms: ["ios", "android", "chrome", "web"],
    features: [
      "non_custodial",
      "hold_nfts",
      "open_source",
      "multi_chain",
      "gas_abstraction",
      "social_recovery",
    ],
    description:
      "Self-custody wallet with mobile, browser, and web access for Solana and other supported networks, offering seed-phrase and embedded sign-in wallets; eligible embedded EVM transactions can have sponsored fees",
    website: "https://www.kraken.com/wallet",
    icon: krakenIcon,
    lastVerified: "2026-09-02",
  },
  kryptogo: {
    name: "KryptoGO",
    category: "consumer",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "hold_nfts",
      "mpc",
      "social_recovery",
      "multi_chain",
    ],
    description:
      "Self-custodial mobile wallet with MPC keyless sign-in via phone, email, or Google, covering Solana among 10 blockchains with NFT management, swaps, and stablecoin payments",
    website: "https://www.kryptogo.com/products/wallet",
    icon: kryptogoIcon,
    lastVerified: "2026-09-02",
  },
  lazorkit: {
    name: "LazorKit SDK",
    aliases: ["lazor-kit"],
    category: "infrastructure",
    platforms: ["sdk"],
    features: [
      "non_custodial",
      "gas_abstraction",
      "spending_limits",
      "private_key_infrastructure",
      "solana_native",
      "open_source",
    ],
    description:
      "Passkey wallet SDK for Solana apps with user-controlled signing, sponsored transaction fees, and scoped agent permissions limited by amount and time",
    website: "https://www.lazorkit.com/",
    icon: lazorkitIcon,
    lastVerified: "2026-09-02",
  },
  ledger: {
    name: "Ledger",
    aliases: ["ledger-live", "ledger-wallet"],
    category: "hardware",
    platforms: ["ios", "android", "desktop", "hardware"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "card_spending",
      "hold_nfts",
      "staking",
      "open_source",
      "hardware",
      "multi_chain",
    ],
    description:
      "Secure Element hardware signer family with the Ledger Wallet app for buying SOL by card, off-ramp selling, validator staking, SPL assets, and thousands of coins",
    website: "https://www.ledger.com/",
    icon: ledgerIcon,
    lastVerified: "2026-09-02",
  },
  lemon: {
    name: "Lemon",
    aliases: ["lemon-cash"],
    category: "consumer",
    platforms: ["ios", "android"],
    features: [
      "custodial",
      "buy_crypto",
      "sell_crypto",
      "card_spending",
      "multi_chain",
    ],
    description:
      "Custodial crypto app for Argentina, Brazil, and Latin America with SOL buying and selling in local currency, withdrawals over the native Solana network, and a Visa card with cashback",
    website: "https://lemon.me/",
    icon: lemonIcon,
    lastVerified: "2026-09-02",
  },
  liminal: {
    name: "Liminal",
    aliases: ["liminal-custody"],
    category: "institutional",
    platforms: ["ios", "android", "web", "api"],
    features: [
      "custodial",
      "mpc",
      "staking",
      "spending_limits",
      "private_key_infrastructure",
      "multi_chain",
      "multi_sig",
    ],
    description:
      "Institutional custody and wallet infrastructure with MPC and multisig hot or cold vaults, a Firewall policy engine with spending limits, REST APIs, and SOL staking through Figment validators",
    website: "https://www.liminalcustody.com/",
    icon: liminalIcon,
    lastVerified: "2026-09-02",
  },
  loyal: {
    name: "Loyal",
    category: "consumer",
    platforms: ["android", "chrome", "web"],
    features: [
      "non_custodial",
      "spending_limits",
      "open_source",
      "solana_native",
    ],
    description:
      "Open-source self-custody Solana wallet with browser, web, and Android access, smart-account security, configurable spending caps, and destination allowlists",
    website: "https://askloyal.com/",
    icon: loyalIcon,
    lastVerified: "2026-09-02",
  },
  magic: {
    name: "Magic SDK",
    aliases: ["magic-labs", "magic-link"],
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "non_custodial",
      "social_recovery",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Embedded wallet infrastructure provisioning non-custodial wallets behind email, social, or passkey login, with TEE-based key management, over 53M wallets created, and a dedicated Solana SDK extension",
    website: "https://magic.link/",
    icon: magicIcon,
    lastVerified: "2026-09-02",
  },
  mathwallet: {
    name: "MathWallet",
    aliases: ["math-wallet"],
    category: "consumer",
    platforms: ["ios", "android", "chrome", "brave", "edge", "web"],
    features: ["non_custodial", "hold_nfts", "hardware", "multi_chain"],
    description:
      "Multichain wallet covering 228+ networks including Solana, with mobile apps, Chrome, Brave, and Edge extensions, a web wallet, NFT support, and Ledger and WOOKONG hardware integration",
    website: "https://mathwallet.org/",
    icon: mathwalletIcon,
    lastVerified: "2026-09-02",
  },
  metamask: {
    name: "MetaMask",
    aliases: ["meta-mask"],
    category: "consumer",
    platforms: ["ios", "android", "chrome", "firefox", "brave", "edge"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "card_spending",
      "hold_nfts",
      "staking",
      "open_source",
      "hardware",
      "multi_chain",
    ],
    description:
      "Consensys self-custody wallet with native Solana accounts across its extension and mobile apps, offering SOL and SPL swaps, SOL staking via Figment, and fiat on- and off-ramps",
    website: "https://metamask.com/",
    icon: metamaskIcon,
    lastVerified: "2026-09-02",
  },
  moongate: {
    name: "Moongate",
    aliases: ["moongate-labs"],
    category: "consumer",
    platforms: ["web", "sdk"],
    features: [
      "buy_crypto",
      "gas_abstraction",
      "social_recovery",
      "multi_chain",
      "solana_native",
    ],
    description:
      "Hosted multichain wallet and trading app with social sign-in, card purchases, cross-chain swaps, tokenized assets, and an SDK for embedding its wallet experience in other apps",
    website: "https://moongate.one/",
    icon: moongateIcon,
    lastVerified: "2026-09-02",
  },
  moonpay: {
    name: "MoonPay",
    aliases: ["moonpay-account", "moonpay-account-wallet"],
    category: "consumer",
    platforms: ["ios", "android"],
    features: ["non_custodial", "buy_crypto", "sell_crypto", "multi_chain"],
    description:
      "Non-custodial mobile wallet for SOL and other supported assets with in-app buying, sending, receiving, and direct crypto sales to fiat",
    website:
      "https://support.moonpay.com/en/articles/383215-managing-your-wallets",
    icon: moonpayIcon,
    lastVerified: "2026-09-02",
  },
  moonshot: {
    name: "Moonshot",
    category: "consumer",
    platforms: ["ios", "android"],
    features: ["non_custodial", "buy_crypto", "sell_crypto", "solana_native"],
    description:
      "Self-custodial Solana wallet app for discovering and trading memecoins, with Apple Pay, card, and bank deposits, USDC cash balances, bank cash-outs, and exportable wallet keys",
    website: "https://moonshot.com/",
    icon: moonshotIcon,
    lastVerified: "2026-09-02",
  },
  morse: {
    name: "Morse",
    aliases: ["sling", "sling-money"],
    category: "payments",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "get_paid",
      "card_spending",
      "solana_native",
    ],
    description:
      "Self-custody Solana payments app, formerly Sling Money, for holding stablecoins, getting paid, sending money, and cashing out through bank and local payment rails, with exportable keys and a virtual Visa card",
    website: "https://morsemoney.com/",
    icon: morseIcon,
    lastVerified: "2026-09-02",
  },
  mpcvault: {
    name: "MPCVault",
    category: "institutional",
    platforms: ["ios", "android", "chrome", "web", "api", "sdk"],
    features: [
      "non_custodial",
      "hold_nfts",
      "mpc",
      "spending_limits",
      "multi_chain",
      "multi_sig",
      "sell_crypto",
      "card_spending",
      "get_paid",
    ],
    description:
      "Non-custodial MPC wallet for Web3 teams that splits keys across three shares, with multi-approval policies by amount and destination, batch transfers, Solana support alongside Bitcoin, Ethereum, TON, and TRON, and REST/gRPC APIs",
    website: "https://mpcvault.com/",
    icon: mpcvaultIcon,
    lastVerified: "2026-09-02",
  },
  mywallet: {
    name: "My Wallet",
    aliases: ["MyTonWallet", "MyWallet"],
    category: "consumer",
    platforms: [
      "ios",
      "android",
      "chrome",
      "firefox",
      "edge",
      "desktop",
      "web",
    ],
    features: [
      "non_custodial",
      "open_source",
      "multi_chain",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "gas_abstraction",
      "hardware",
    ],
    description:
      "Self-custodial multichain wallet covering Solana alongside 18 other networks, with gasless SPL token transfers, cross-chain swaps, and Solana NFT support",
    website: "https://mywallet.io/",
    icon: mywalletIcon,
    lastVerified: "2026-12-10",
  },
  nabox: {
    name: "Nabox",
    aliases: ["nabox-wallet"],
    category: "consumer",
    platforms: ["ios", "android", "chrome"],
    features: ["non_custodial", "hold_nfts", "multi_chain", "multi_sig"],
    description:
      "Self-custody wallet for Solana and other networks, with mobile and browser access, cross-chain swaps, and Safe multisig accounts on compatible EVM networks",
    website: "https://nabox.io/",
    icon: naboxIcon,
    lastVerified: "2026-09-02",
  },
  ngrave: {
    name: "NGRAVE",
    category: "hardware",
    platforms: ["ios", "android", "hardware"],
    features: [
      "non_custodial",
      "buy_crypto",
      "hold_nfts",
      "hardware",
      "multi_chain",
    ],
    description:
      "Fully air-gapped, EAL7-certified ZERO hardware wallet with QR-code signing, the LIQUID companion mobile app, and GRAPHENE steel backup, supporting SOL since firmware v1.2 alongside BTC, ETH, and 15+ networks",
    website: "https://ngrave.io/",
    icon: ngraveIcon,
    lastVerified: "2026-09-02",
  },
  nightly: {
    name: "Nightly",
    category: "consumer",
    platforms: ["ios", "android", "chrome", "firefox", "brave", "edge"],
    features: [
      "non_custodial",
      "te",
      "hold_nfts",
      "social_recovery",
      "staking",
      "hardware",
      "multi_chain",
    ],
    description:
      "Self-custody extension and mobile wallet for Solana, Sui, Aptos, Near, and Movement with SOL staking, Token-2022 support, an NFT gallery, social login, and Ledger integration",
    website: "https://nightly.app/",
    icon: nightlyIcon,
    lastVerified: "2026-09-02",
  },
  nova: {
    name: "Nova Wallet",
    aliases: ["nova-solana-wallet", "nshield-nova", "nova-wallet"],
    category: "consumer",
    platforms: ["ios", "android", "web"],
    features: ["non_custodial", "solana_native"],
    description:
      "Self-custody Solana wallet with iOS, Android, and web access, token swaps, portfolio tracking, watch-only accounts, and onchain market data",
    website: "https://www.nshield.org/",
    icon: novaIcon,
    lastVerified: "2026-09-02",
  },
  now: {
    name: "NOW Wallet",
    aliases: ["changenow"],
    category: "consumer",
    platforms: ["ios", "android", "desktop"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "staking",
      "multi_chain",
    ],
    description:
      "Non-custodial mobile and desktop wallet by ChangeNOW covering 70+ coins, with SOL staking, Ethereum and Solana NFT storage, and card or bank buy and sell flows",
    website: "https://walletnow.app/",
    icon: nowwalletIcon,
    lastVerified: "2026-09-02",
  },
  nufi: {
    name: "NuFi",
    category: "consumer",
    platforms: ["chrome", "web"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "social_recovery",
      "staking",
      "hardware",
      "multi_chain",
    ],
    description:
      "Non-custodial web wallet and Chrome extension with SOL, ADA, and FLOW staking, bank-card buy and sell via MoonPay, an NFT gallery, social-login onboarding, and support for six hardware wallet brands",
    website: "https://nu.fi/",
    icon: nufiIcon,
    lastVerified: "2026-09-02",
  },
  okx: {
    name: "OKX",
    category: "consumer",
    platforms: ["ios", "android", "chrome", "brave", "edge", "web"],
    features: [
      "non_custodial",
      "hold_nfts",
      "gas_abstraction",
      "staking",
      "multi_chain",
    ],
    description:
      "Self-custodial OKX wallet spanning 130+ chains including Solana, with DEX swaps, SOL staking through DeFi Earn, a multi-chain NFT marketplace, and account-abstraction smart accounts",
    website: "https://web3.okx.com/",
    icon: okxIcon,
    lastVerified: "2026-09-02",
  },
  omni: {
    name: "Omni",
    aliases: ["omni-web3-wallet", "steakwallet"],
    category: "consumer",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "hold_nfts",
      "staking",
      "hardware",
      "multi_chain",
    ],
    description:
      "Non-custodial mobile wallet formerly known as Steakwallet, covering 25+ networks including Solana, with a three-tap SOL staking flow, Solana NFT support, swaps and bridging, and Ledger cold-storage sync",
    website: "https://omni.app/",
    icon: omniIcon,
    lastVerified: "2026-09-02",
  },
  onekey: {
    name: "OneKey",
    category: "hardware",
    platforms: ["ios", "android", "chrome", "desktop", "web", "hardware"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "staking",
      "open_source",
      "hardware",
      "multi_chain",
    ],
    description:
      "Open-source hardware wallet family with companion apps on mobile, desktop, web, and Chrome, offering SOL staking, NFT storage, and fiat on- and off-ramps across 60+ chains",
    website: "https://onekey.so/",
    icon: onekeyIcon,
    lastVerified: "2026-09-02",
  },
  onto: {
    name: "ONTO",
    aliases: ["onto-data-wallet"],
    category: "consumer",
    platforms: ["ios", "android", "chrome"],
    features: ["non_custodial", "multi_chain"],
    description:
      "Self-custodial multi-chain identity wallet with mobile and browser access, private-key import and transfer support for Solana, and integrated dApp connectivity",
    website: "https://onto.app/en",
    icon: ontoIcon,
    lastVerified: "2026-09-02",
  },
  openfort: {
    name: "Openfort SDK",
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "non_custodial",
      "gas_abstraction",
      "social_recovery",
      "spending_limits",
      "open_source",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Open-source embedded wallet and key-management infrastructure for Solana and EVM chains, with self-hostable signing, email and social login, Solana paymaster gas sponsorship, and policy controls",
    website: "https://www.openfort.io/",
    icon: openfortIcon,
    lastVerified: "2026-09-02",
  },
  opensigner: {
    name: "OpenSigner SDK",
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "non_custodial",
      "social_recovery",
      "open_source",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Open-source, self-hostable key management system from Openfort issuing non-custodial user keys via 2-of-3 Shamir secret sharing, with passkey and OTP recovery, for Ethereum and Solana",
    website: "https://www.opensigner.dev/",
    icon: opensignerIcon,
    lastVerified: "2026-09-02",
  },
  owallet: {
    name: "OWallet",
    aliases: ["oraichain", "oraichain-owallet"],
    category: "consumer",
    platforms: ["ios", "android", "chrome"],
    features: ["non_custodial", "open_source", "multi_chain"],
    description:
      "Oraichain's open-source self-custody wallet for Oraichain, Bitcoin, Ethereum, BNB Chain, and Solana, with SOL and SPL token transfers and transaction signing on Raydium and Pump.fun",
    website: "https://owallet.io/",
    icon: owalletIcon,
    lastVerified: "2026-09-02",
  },
  ownbit: {
    name: "Ownbit",
    category: "consumer",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "spending_limits",
      "multi_chain",
      "multi_sig",
      "open_source",
    ],
    description:
      "Self-custody mobile multisig wallet with SOL and SPL support, offline QR signing, and threshold approvals for family and team treasuries; its iOS key-handling core and shared signing code are public",
    website: "https://ownbit.io/",
    icon: ownbitIcon,
    lastVerified: "2026-09-02",
  },
  oxapay: {
    name: "OxaPay",
    category: "payments",
    platforms: ["chrome", "web"],
    features: ["custodial", "get_paid", "multi_chain"],
    description:
      "Custodial wallet and payment gateway with web, Telegram, and Chrome access, plus SOL payment links, invoices, merchant checkout, zero-fee internal transfers, and built-in swaps",
    website: "https://oxapay.com/wallet",
    icon: oxapayIcon,
    lastVerified: "2026-09-02",
  },
  para: {
    name: "Para SDK",
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "mpc",
      "gas_abstraction",
      "social_recovery",
      "spending_limits",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Embedded wallet and authentication suite with MPC distributed key generation, passkey login, gas sponsorship, a permissions engine with spending limits, and on/off-ramp APIs across Solana and 15+ chains",
    website: "https://www.getpara.com/",
    icon: paraIcon,
    lastVerified: "2026-09-02",
  },
  "particle-network": {
    name: "Particle Network SDK",
    aliases: ["particle-universal-accounts", "universal-accounts"],
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "non_custodial",
      "mpc",
      "gas_abstraction",
      "social_recovery",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Chain abstraction infrastructure giving users one Universal Account and balance across EVM chains and Solana, with 2/2 MPC-TSS social-login wallets, gas sponsorship, and master-password recovery",
    website: "https://particle.network/",
    icon: particleNetworkIcon,
    lastVerified: "2026-09-02",
  },
  passimpay: {
    name: "PassimPay",
    category: "payments",
    platforms: ["web", "api"],
    features: ["custodial", "get_paid", "multi_chain"],
    description:
      "Account-based e-wallet and merchant payment gateway used via web, PWA, or Telegram, with built-in exchange and payment acceptance for SOL among 70+ supported coins",
    website: "https://passimpay.io/",
    icon: passimpayIcon,
    lastVerified: "2026-09-02",
  },
  "passkeys-wallet": {
    name: "Passkeys SDK",
    aliases: ["passkeys", "passkeys-foundation"],
    category: "infrastructure",
    platforms: ["web", "api", "sdk"],
    features: [
      "non_custodial",
      "mpc",
      "social_recovery",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Embedded wallet SDK using passkeys and MPC self-custody instead of seed phrases, auto-discovered by Solana Wallet Adapter via Wallet Standard, spanning Bitcoin, Ethereum, Solana, and major L2s",
    website: "https://passkeys.foundation/",
    icon: passkeysWalletIcon,
    lastVerified: "2026-09-02",
  },
  "paybis-wallet": {
    name: "Paybis",
    aliases: ["paybis"],
    category: "consumer",
    platforms: ["ios", "android", "web"],
    features: ["custodial", "buy_crypto", "sell_crypto", "mpc", "multi_chain"],
    description:
      "Custodial multi-chain wallet built into the Paybis fiat gateway with MPC-fragmented key storage, dedicated per-user on-chain addresses, in-account swaps, and card, PayPal, and bank rails to buy and sell SOL",
    website: "https://paybis.com/crypto-wallet",
    icon: paybisWalletIcon,
    lastVerified: "2026-09-02",
  },
  "paypal-cryptocurrency-services": {
    name: "PayPal",
    aliases: ["paypal"],
    category: "payments",
    platforms: ["ios", "android", "web"],
    features: ["custodial", "buy_crypto", "sell_crypto", "multi_chain"],
    description:
      "Custodial crypto service in the PayPal app and website for buying, selling, holding, transferring, and checking out with SOL, PYUSD, Bitcoin, Ethereum, and other supported tokens",
    website: "https://www.paypal.com/us/digital-wallet/manage-money/crypto",
    icon: paypalCryptocurrencyServicesIcon,
    lastVerified: "2026-09-02",
  },
  phantom: {
    name: "Phantom",
    tagline: "Multi-chain with social recovery",
    companyId: "phantom",
    category: "consumer",
    platforms: ["ios", "android", "chrome", "brave", "edge"],
    features: [
      "non_custodial",
      "te",
      "blinks_and_actions",
      "solana_pay",
      "buy_crypto",
      "sell_crypto",
      "card_spending",
      "hold_nfts",
      "gas_abstraction",
      "social_recovery",
      "staking",
      "hardware",
      "multi_chain",
      "solana_native",
    ],
    description:
      "Self-custody wallet for Solana and other networks with mobile apps and Chromium browser extensions, Google and Apple account recovery, gasless Solana transactions, and in-app crypto purchases plus bank cash-out for eligible US users",
    website: "https://phantom.com/",
    icon: phantomIcon,
    lastVerified: "2026-09-02",
  },
  "phantom-connect": {
    name: "Phantom SDK",
    companyId: "phantom",
    aliases: ["phantom-embedded-wallets", "phantom-wallet-sdk"],
    category: "infrastructure",
    platforms: ["sdk"],
    features: [
      "non_custodial",
      "open_source",
      "private_key_infrastructure",
      "solana_native",
      "social_recovery",
    ],
    description:
      "Client SDKs for Phantom wallet creation and signing in web and React Native apps, with Solana support and social login; new Portal applications and App IDs are currently paused",
    website: "https://docs.phantom.com/wallet-sdks-overview",
    icon: phantomIcon,
    lastVerified: "2026-09-02",
  },
  pontem: {
    name: "Pontem",
    aliases: ["pontem-network", "pontem-wallet"],
    category: "consumer",
    platforms: ["ios", "android", "chrome", "firefox"],
    features: ["non_custodial", "hold_nfts", "hardware", "multi_chain"],
    description:
      "Non-custodial mobile and browser-extension wallet for Ethereum, Solana, Movement, and Aptos with NFT viewing and trading, built-in swaps, and native Ledger support",
    website: "https://pontem.network/pontem-wallet",
    icon: pontemIcon,
    lastVerified: "2026-09-02",
  },
  portal: {
    name: "Portal SDK",
    aliases: ["portal-embedded"],
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "non_custodial",
      "mpc",
      "gas_abstraction",
      "social_recovery",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Embedded wallet infrastructure with non-custodial TSS MPC signing in AWS Nitro enclaves, Solana gas sponsorship, and passkey or cloud-drive backup across Solana, EVM chains, and Bitcoin",
    website: "https://www.portalhq.io/platform/core",
    icon: portalIcon,
    lastVerified: "2026-09-02",
  },
  porto: {
    name: "Porto",
    companyId: "anchorage",
    aliases: ["porto-by-anchorage-digital"],
    category: "institutional",
    platforms: ["web", "chrome", "ios"],
    features: [
      "non_custodial",
      "staking",
      "spending_limits",
      "multi_chain",
      "multi_sig",
    ],
    description:
      "Institutional self-custody wallet from Anchorage Digital with Solana and multichain dApp access, native SOL staking, configurable transaction policies, and quorum approvals",
    website: "https://www.anchorage.com/platform/self-custody",
    icon: portoIcon,
    lastVerified: "2026-09-02",
  },
  privy: {
    name: "Privy SDK",
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "custodial",
      "non_custodial",
      "buy_crypto",
      "gas_abstraction",
      "social_recovery",
      "spending_limits",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Embedded wallet infrastructure with TEE-secured key management, server-controlled wallets via API, Solana gas sponsorship, programmable transaction policies, and built-in fiat onramps",
    website: "https://www.privy.io/",
    icon: privyIcon,
    lastVerified: "2026-09-02",
  },
  "pump-wallet": {
    name: "Pump Wallet",
    category: "consumer",
    platforms: ["ios", "android"],
    features: ["non_custodial", "mpc", "solana_native", "gas_abstraction"],
    description:
      "Self-custodial MPC wallet for iOS and Android, with Solana asset management, gasless transactions, and key material split across independently secured shares",
    website: "https://pumpwallet.com/",
    icon: pumpWalletIcon,
    lastVerified: "2026-09-02",
  },
  redotpay: {
    name: "RedotPay",
    category: "payments",
    platforms: ["ios", "android"],
    features: [
      "custodial",
      "buy_crypto",
      "sell_crypto",
      "card_spending",
      "multi_chain",
    ],
    description:
      "Custodial payment wallet and stablecoin Visa card app for spending SOL and Solana stablecoins at 130M+ merchants, with bank on-ramps, ATM withdrawals, and payouts to local currency",
    website: "https://www.redotpay.com/",
    icon: redotpayIcon,
    lastVerified: "2026-09-02",
  },
  reown: {
    name: "WalletConnect SDK",
    companyId: "walletconnect",
    aliases: [
      "reown-walletkit",
      "wallet-connect",
      "walletconnect",
      "walletkit",
    ],
    category: "infrastructure",
    platforms: ["sdk"],
    features: ["open_source", "multi_chain"],
    description:
      "Open-source WalletConnect SDK for wallet builders, connecting wallets to 80,000+ onchain apps with Solana transaction and message signing across Web, iOS, Android, Flutter, React Native, and .NET",
    website: "https://walletconnect.com/connectivity/wallets",
    icon: reownIcon,
    lastVerified: "2026-09-02",
  },
  "republic-wallet": {
    name: "Republic",
    aliases: ["republic"],
    category: "consumer",
    platforms: ["ios", "web"],
    features: ["non_custodial", "buy_crypto", "social_recovery", "multi_chain"],
    description:
      "Self-custody wallet available through Republic's web platform and iOS app, holding tokenized equity, funds, and crypto across Solana, Ethereum, and other chains with passkey and Face ID login instead of seed phrases",
    website: "https://republic.com/wallet",
    icon: republicWalletIcon,
    lastVerified: "2026-09-02",
  },
  robinhood: {
    name: "Robinhood",
    category: "consumer",
    platforms: ["ios", "android"],
    features: ["non_custodial", "buy_crypto", "hold_nfts", "multi_chain"],
    description:
      "Self-custody mobile wallet from Robinhood for Solana, Ethereum, Bitcoin, and other networks, with in-app swaps, NFTs, dApp connections, and card or bank crypto purchases",
    website: "https://robinhood.com/us/en/crypto/wallet/",
    icon: robinhoodIcon,
    lastVerified: "2026-09-02",
  },
  ryder: {
    name: "Ryder",
    companyId: "ryder",
    category: "hardware",
    platforms: ["ios", "android", "hardware"],
    features: [
      "non_custodial",
      "social_recovery",
      "staking",
      "hardware",
      "multi_chain",
    ],
    description:
      "Seed-phrase-free hardware wallet with an EAL6+ secure element, Shamir-based TapSafe recovery, and a companion app for SPL tokens, swaps, and in-app Solana staking",
    website: "https://ryder.id/",
    icon: ryderIcon,
    lastVerified: "2026-09-02",
  },
  safeheron: {
    name: "Safeheron",
    category: "institutional",
    platforms: ["ios", "android", "web", "api", "sdk", "chrome"],
    features: [
      "non_custodial",
      "mpc",
      "spending_limits",
      "private_key_infrastructure",
      "multi_chain",
      "multi_sig",
    ],
    description:
      "Enterprise MPC self-custody platform with iOS and Android apps, a web console, TEE-hardened key sharding, approval policies, wallet-as-a-service APIs, and Solana access alongside EVM, TRON, and TON",
    website: "https://safeheron.com/",
    icon: safeheronIcon,
    lastVerified: "2026-09-02",
  },
  safepal: {
    name: "SafePal",
    companyId: "safepal-wallet",
    category: "hardware",
    platforms: ["ios", "android", "chrome", "edge", "hardware", "firefox"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "card_spending",
      "hold_nfts",
      "staking",
      "open_source",
      "hardware",
      "multi_chain",
    ],
    description:
      "Hardware wallet family (S1, S1 Pro, X1) with a companion mobile app and browser extension covering 100+ blockchains, SOL staking via Kiln, NFTs, and MoonPay fiat on- and off-ramps",
    website: "https://www.safepal.com/",
    icon: safepalIcon,
    lastVerified: "2026-09-02",
  },
  salmon: {
    name: "Salmon",
    aliases: ["salmon-wallet-v2"],
    category: "consumer",
    platforms: ["ios", "android", "chrome"],
    features: [
      "non_custodial",
      "open_source",
      "multi_chain",
      "solana_native",
      "hold_nfts",
      "solana_pay",
      "get_paid",
    ],
    description:
      "Open-source self-custody wallet for Solana and Bitcoin on iOS, Android, and Chrome, with collectibles and optional Powerups for token swaps and USDC payment requests through Solana Pay",
    website: "https://www.salmonwallet.io/",
    icon: salmonIcon,
    lastVerified: "2026-12-02",
  },
  "samsung-wallet": {
    name: "Samsung Wallet Stablecoin Account",
    category: "payments",
    platforms: ["android"],
    features: ["custodial", "buy_crypto", "sell_crypto", "multi_chain"],
    description:
      "Custodial USDC account in Samsung Wallet for eligible U.S. Galaxy users, supporting Solana and Sui transfers, bank or card top-ups, and withdrawals to a bank account or debit card",
    website: "https://www.samsung.com/us/apps/samsung-wallet/stablecoin/",
    icon: samsungWalletIcon,
    lastVerified: "2026-11-24",
  },
  sanctum: {
    name: "Sanctum",
    tagline: "Multisig self-custody and SOL yield",
    companyId: "sanctum",
    aliases: ["sanctum-app", "sanctum-mobile"],
    category: "consumer",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "social_recovery",
      "staking",
      "solana_native",
      "multi_sig",
    ],
    description:
      "Solana wallet for long-term investing, built as a 2-of-3 Squads smart account with a device key, a cloud backup key, and a Turnkey email recovery key, plus SOL yield through the INF liquid staking token and fundamental profiles for each listed token",
    website: "https://sanctum.so/app",
    icon: sanctumIcon,
    lastVerified: "2026-11-05",
  },
  secux: {
    name: "SecuX",
    aliases: ["secux-technology", "secux-technology-inc"],
    category: "hardware",
    platforms: ["ios", "android", "web", "hardware"],
    features: [
      "non_custodial",
      "te",
      "buy_crypto",
      "hold_nfts",
      "hardware",
      "multi_chain",
    ],
    description:
      "Hardware wallet family (V20, W20, Nifty) with a companion app for SOL and SPL tokens, Solana Token-2022 assets, on-device Solana NFT display, and in-app fiat purchases",
    website: "https://secuxtech.com/",
    icon: secuxIcon,
    lastVerified: "2026-09-02",
  },
  "seed-vault-wallet": {
    name: "Seed Vault Wallet",
    aliases: ["seeker-wallet", "solana-seed-vault-wallet"],
    category: "consumer",
    platforms: ["android", "hardware"],
    features: [
      "non_custodial",
      "buy_crypto",
      "hold_nfts",
      "staking",
      "hardware",
      "solana_native",
    ],
    description:
      "Solana Seeker's native self-custody wallet with built-in token swaps, fiat purchases, SOL staking, NFT management, and hardware-backed Seed Vault signing isolated from Android",
    website: "https://wallet-help.solanamobile.com/en/",
    icon: seedVaultWalletIcon,
    lastVerified: "2026-09-02",
  },
  sendwave: {
    name: "Sendwave Wallet",
    aliases: ["sendwave-universal-wallet"],
    category: "payments",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "sell_crypto",
      "get_paid",
      "mpc",
      "social_recovery",
      "solana_native",
    ],
    description:
      "Self-custody USDC wallet in Sendwave for eligible users outside the US and UK, using Solana and MPC keys, with remittance receipt, passkey recovery, and local-currency withdrawals to supported bank or mobile-money accounts",
    website: "https://www.sendwave.com/en/universal-wallet",
    icon: sendwaveIcon,
    lastVerified: "2026-12-02",
  },
  siid: {
    name: "SIID",
    aliases: ["siid-wallet"],
    category: "consumer",
    platforms: ["chrome"],
    features: ["non_custodial", "get_paid", "hold_nfts", "solana_native"],
    description:
      "Self-custody Solana browser wallet for SOL, SPL tokens, and NFTs with encrypted wallet-to-wallet chat, swaps, and in-chat payment requests",
    website: "https://siid.me/",
    icon: siidIcon,
    lastVerified: "2026-09-02",
  },
  solflare: {
    name: "Solflare",
    tagline: "Solana Pay, staking, and NFTs",
    companyId: "solflare",
    category: "consumer",
    platforms: ["ios", "android", "chrome", "firefox", "brave", "edge", "web"],
    features: [
      "non_custodial",
      "te",
      "blinks_and_actions",
      "solana_pay",
      "buy_crypto",
      "card_spending",
      "hold_nfts",
      "gas_abstraction",
      "staking",
      "hardware",
      "solana_native",
      "social_recovery",
    ],
    description:
      "Solana self-custody wallet with mobile, web, and browser-extension apps supporting Token Extensions, Actions and Blinks, Solana Pay, staking, NFTs, hardware-wallet integrations, and a gasless USDC Mastercard debit card",
    website: "https://www.solflare.com/",
    icon: solflareIcon,
    lastVerified: "2026-09-02",
  },
  "solflare-shield": {
    name: "Solflare Shield",
    companyId: "solflare",
    aliases: ["shield", "solflare-hardware-wallet"],
    category: "hardware",
    platforms: ["ios", "android", "hardware"],
    features: [
      "non_custodial",
      "buy_crypto",
      "hold_nfts",
      "staking",
      "hardware",
      "solana_native",
    ],
    description:
      "Non-custodial NFC card hardware wallet for Solana with an EAL6+ certified secure chip that keeps private keys offline and uses the Solflare mobile app for PIN-protected tap-to-sign transactions",
    website: "https://www.solflare.com/hardware-wallet/",
    icon: solflareIcon,
    lastVerified: "2026-09-02",
  },
  speed: {
    name: "Speed",
    aliases: ["speed-wallet"],
    category: "payments",
    platforms: ["ios", "android", "chrome", "web"],
    features: ["custodial", "buy_crypto", "multi_chain"],
    description:
      "Custodial Bitcoin Lightning wallet for everyday payments with card and Apple Pay purchases, gift cards with BTC cashback, and USDT and USDC transfers on Solana, Ethereum, and Tron",
    website: "https://www.speed.app/",
    icon: speedIcon,
    lastVerified: "2026-09-02",
  },
  squadsx: {
    name: "SquadsX",
    companyId: "squads",
    aliases: ["squads"],
    category: "institutional",
    platforms: ["chrome"],
    features: [
      "non_custodial",
      "gas_abstraction",
      "spending_limits",
      "solana_native",
      "multi_sig",
    ],
    description:
      "Browser extension from Squads that connects Squads multisigs to Solana dApps, turns dApp actions into proposals for member approval, and can relay transaction fees from the vault",
    website:
      "https://chromewebstore.google.com/detail/squadsx/jhmfofkpljgmilikdmkglcmekjnlekda",
    icon: squadsxIcon,
    lastVerified: "2026-09-02",
  },
  starkey: {
    name: "StarKey",
    aliases: ["starkey-wallet", "supra"],
    category: "consumer",
    platforms: ["ios", "android", "chrome"],
    features: [
      "non_custodial",
      "buy_crypto",
      "hold_nfts",
      "social_recovery",
      "multi_chain",
    ],
    description:
      "Supra's official self-custodial wallet for Supra, Ethereum, Aptos, Sui, and Solana, with a Chrome extension, mobile apps, Banxa fiat purchases, and Split Key Recovery across cloud, device, and a guardian",
    website: "https://starkey.app/",
    icon: starkeyIcon,
    lastVerified: "2026-09-02",
  },
  talisman: {
    name: "Talisman",
    category: "consumer",
    platforms: ["chrome", "firefox", "brave", "edge", "ios", "android"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "open_source",
      "hardware",
      "multi_chain",
    ],
    description:
      "Open-source self-custody wallet with mobile apps and browser extensions for Solana, EVM, and Polkadot assets, NFT viewing, fiat on- and off-ramps, and Ledger account import",
    website: "https://talisman.xyz/",
    icon: talismanIcon,
    lastVerified: "2026-09-02",
  },
  tangem: {
    name: "Tangem",
    aliases: ["tangem-ring"],
    category: "hardware",
    platforms: ["ios", "android", "hardware"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "card_spending",
      "hold_nfts",
      "staking",
      "open_source",
      "hardware",
      "multi_chain",
    ],
    description:
      "NFC card and ring hardware wallets with an open-source non-custodial mobile app for 14,000+ tokens on 90 blockchains, including SOL staking, Solana NFTs, and buy, sell, and swap flows",
    website: "https://tangem.com/",
    icon: tangemIcon,
    lastVerified: "2026-09-02",
  },
  "tatum-wallets": {
    name: "Tatum SDK",
    aliases: ["tatum-wallet-as-a-service", "tatum-wallet-sdk"],
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "non_custodial",
      "mpc",
      "gas_abstraction",
      "open_source",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "MPC smart-wallet infrastructure for Solana, Bitcoin, and EVM networks with configurable custody, gas sponsorship, encrypted recovery shares, and an open-source SDK",
    website: "https://tatum.io/products/wallets",
    icon: tatumWalletsIcon,
    lastVerified: "2026-09-02",
  },
  tiplink: {
    name: "TipLink",
    category: "payments",
    platforms: ["web", "sdk"],
    features: [
      "non_custodial",
      "solana_pay",
      "get_paid",
      "hold_nfts",
      "social_recovery",
      "solana_native",
    ],
    description:
      "Solana link wallet for sending tokens and NFTs through shareable URLs, with Google-login claiming; the service is in maintenance mode and advises users to move funds",
    website: "https://tiplink.io/",
    icon: tiplinkIcon,
    lastVerified: "2026-09-02",
  },
  tokenpocket: {
    name: "TokenPocket",
    category: "consumer",
    platforms: ["ios", "android", "chrome", "hardware"],
    features: [
      "non_custodial",
      "buy_crypto",
      "hold_nfts",
      "gas_abstraction",
      "staking",
      "hardware",
      "multi_chain",
      "card_spending",
    ],
    description:
      "Multi-chain self-custody wallet with 30M+ users, a dApp browser, credit-card crypto buys, SOL staking, three daily gas-free Solana transfers, and the KeyPal hardware wallet",
    website: "https://tokenpocket.pro/",
    icon: tokenpocketIcon,
    lastVerified: "2026-09-02",
  },
  tomo: {
    name: "Tomo",
    aliases: ["tomo-inc", "tomo-wallet"],
    category: "consumer",
    platforms: ["ios", "android", "chrome", "web"],
    features: ["non_custodial", "mpc", "social_recovery", "multi_chain"],
    description:
      "Social wallet with Google and email login, MPC-sharded key storage, and a mobile app, Chrome extension, and Telegram bot covering Solana, Bitcoin, Ethereum, and 20+ chains",
    website: "https://tomo.inc/",
    icon: tomoIcon,
    lastVerified: "2026-09-02",
  },
  totalsig: {
    name: "TotalSig",
    category: "consumer",
    platforms: ["chrome"],
    features: ["non_custodial", "hold_nfts", "mpc", "multi_chain", "multi_sig"],
    description:
      "Non-custodial multisig wallet delivered as a Chrome extension, using MPC signing with up to 32 co-signers and NFT support across Solana, Bitcoin, Ethereum, and 13 blockchains",
    website: "https://www.totalsig.com",
    icon: totalsigIcon,
    lastVerified: "2026-09-02",
  },
  trezor: {
    name: "Trezor",
    aliases: ["trezor-safe-5"],
    category: "hardware",
    platforms: ["desktop", "web", "hardware", "ios", "android"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "staking",
      "open_source",
      "hardware",
      "multi_chain",
    ],
    description:
      "Open-source hardware wallets with Trezor Suite on desktop, web, Android, and iOS, supporting SOL and SPL tokens, SOL staking, and fiat buy and sell flows; iOS signing support depends on the device model",
    website: "https://trezor.io/",
    icon: trezorIcon,
    lastVerified: "2026-09-02",
  },
  tria: {
    name: "Tria",
    category: "consumer",
    platforms: ["ios", "android", "web", "sdk"],
    features: [
      "non_custodial",
      "card_spending",
      "mpc",
      "gas_abstraction",
      "social_recovery",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Self-custodial trading and spending app with Visa cards, cross-chain swaps, and on-chain yield across Solana and 15+ networks, plus TSS-based embedded wallet SDKs with gasless transactions",
    website: "https://tria.so",
    icon: triaIcon,
    lastVerified: "2026-09-02",
  },
  trust: {
    name: "Trust",
    aliases: ["trust-wallet"],
    category: "consumer",
    platforms: ["ios", "android", "chrome", "brave", "edge"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "staking",
      "hardware",
      "multi_chain",
    ],
    description:
      "Self-custody wallet for 100+ blockchains with iOS and Android apps and a Chrome, Brave, and Edge extension, offering SOL staking, fiat buy and sell, NFT management, and hardware wallet connections through its browser extension",
    website: "https://trustwallet.com/download",
    icon: trustwalletcoreIcon,
    lastVerified: "2026-09-02",
  },
  "trustee-wallet": {
    name: "Trustee Wallet",
    aliases: ["trustee"],
    category: "consumer",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "staking",
      "open_source",
      "multi_chain",
    ],
    description:
      "Open-source non-custodial mobile wallet for 30+ blockchains including Solana and SPL tokens, with Visa card buy and card withdrawal flows, NFT support, and validator-delegated SOL staking",
    website: "https://trustee.io/wiki/trustee-wallet/what-is-trustee-wallet/",
    icon: trusteeWalletIcon,
    lastVerified: "2026-09-02",
  },
  turnkey: {
    name: "Turnkey SDK",
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "non_custodial",
      "gas_abstraction",
      "social_recovery",
      "spending_limits",
      "open_source",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Non-custodial embedded wallet and key management infrastructure running signing inside TEEs, with a policy engine, passkey and social login, and Solana fee and rent sponsorship",
    website: "https://www.turnkey.com/",
    icon: turnkeyIcon,
    lastVerified: "2026-09-02",
  },
  "umbra-wallet": {
    name: "Umbra",
    aliases: ["umbra-privacy-wallet"],
    category: "consumer",
    platforms: ["ios"],
    features: ["non_custodial", "te", "gas_abstraction", "solana_native"],
    description:
      "Privacy-focused self-custody Solana wallet for iPhone with private transfer flows, sponsored transaction fees, and SPL and Token-2022 asset support",
    website: "https://v2.umbraprivacy.com/",
    icon: umbraWalletIcon,
    lastVerified: "2026-09-02",
  },
  unhosted: {
    name: "Unhosted",
    aliases: ["unhosted-wallet"],
    category: "consumer",
    platforms: ["ios", "chrome"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "card_spending",
      "hold_nfts",
      "social_recovery",
      "spending_limits",
      "multi_chain",
    ],
    description:
      "Self-custodial smart-account wallet in beta on iOS through TestFlight and as a Chrome extension, with social or email sign-in, passkey recovery, modular account abstraction, and buy, sell, and swap coverage listing Solana",
    website: "https://unhosted.com/",
    icon: unhostedIcon,
    lastVerified: "2026-09-02",
  },
  unitywallet: {
    name: "UnityWallet",
    aliases: ["savl", "unity-wallet"],
    category: "consumer",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "staking",
      "multi_chain",
      "card_spending",
      "gas_abstraction",
    ],
    description:
      "Self-custodial mobile wallet for 250+ assets including SOL and SPL tokens, with card and bank on and off-ramps in 110+ fiat currencies, Solana staking rewards, NFT storage, and an encrypted messenger",
    website: "https://www.unitywallet.com/",
    icon: unitywalletIcon,
    lastVerified: "2026-09-02",
  },
  unruggable: {
    name: "Unruggable",
    category: "hardware",
    platforms: ["android", "desktop", "hardware"],
    features: [
      "non_custodial",
      "staking",
      "open_source",
      "hardware",
      "solana_native",
    ],
    description:
      "Hardware wallet engineered specifically for Solana with open-source hardware, firmware, and a companion app for macOS, Windows, Linux, and Android, including validator staking",
    website: "https://www.unruggable.io/",
    icon: unruggableIcon,
    lastVerified: "2026-09-02",
  },
  utila: {
    name: "Utila",
    category: "institutional",
    platforms: ["web", "api", "ios", "android"],
    features: [
      "mpc",
      "spending_limits",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Institutional MPC wallet and treasury platform with role-based approval policies, transaction limits, API automation, and support for Solana and other networks",
    website: "https://utila.io/product/treasury-management",
    icon: utilaIcon,
    lastVerified: "2026-09-02",
  },
  venly: {
    name: "Venly SDK",
    aliases: ["venly-as-a-service"],
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "custodial",
      "non_custodial",
      "buy_crypto",
      "gas_abstraction",
      "social_recovery",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Wallet-as-a-service platform offering custodial or non-custodial wallets across 14+ blockchains including Solana, with social login, integrated fiat onramps, and gasless meta transactions",
    website: "https://www.venly.io/product/wallet-as-a-service",
    icon: venlyIcon,
    lastVerified: "2026-09-02",
  },
  vultisig: {
    name: "Vultisig",
    category: "consumer",
    platforms: [
      "ios",
      "android",
      "chrome",
      "brave",
      "edge",
      "desktop",
      "firefox",
    ],
    features: [
      "non_custodial",
      "mpc",
      "open_source",
      "multi_chain",
      "multi_sig",
    ],
    description:
      "Open-source self-custody MPC wallet for Solana and other chains, using threshold vault shares across multiple devices with mobile, desktop, Chromium, and Firefox apps",
    website: "https://vultisig.com/",
    icon: vultisigIcon,
    lastVerified: "2026-09-02",
  },
  waiaas: {
    name: "WAIaaS SDK",
    aliases: ["wallet-as-a-service-for-ai-agents"],
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "non_custodial",
      "spending_limits",
      "open_source",
      "private_key_infrastructure",
      "multi_chain",
      "gas_abstraction",
    ],
    description:
      "Open-source self-hosted wallet daemon for AI agents with locally controlled keys, policy-enforced transaction limits, APIs and SDKs, and Solana and EVM support",
    website: "https://waiaas.ai/",
    icon: waiaasIcon,
    lastVerified: "2026-09-02",
  },
  walletverse: {
    name: "Walletverse",
    category: "consumer",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "buy_crypto",
      "hold_nfts",
      "staking",
      "multi_chain",
    ],
    description:
      "Self-custody mobile wallet for 700+ cryptocurrencies with SOL staking, card and bank purchases, DEX-aggregator swaps, NFT support, and WalletConnect integration",
    website: "https://walletverse.io",
    icon: walletverseIcon,
    lastVerified: "2026-09-02",
  },
  web3auth: {
    name: "Web3Auth SDK",
    aliases: ["metamask-embedded-wallets", "web3auth-by-metamask"],
    category: "infrastructure",
    platforms: ["api", "sdk"],
    features: [
      "non_custodial",
      "buy_crypto",
      "mpc",
      "gas_abstraction",
      "social_recovery",
      "open_source",
      "private_key_infrastructure",
      "multi_chain",
    ],
    description:
      "Embedded wallet and MPC key management infrastructure, now MetaMask Embedded Wallets under Consensys, with social login, a fiat onramp aggregator, and Solana SDK support alongside EVM, Bitcoin, and more",
    website: "https://web3auth.io/",
    icon: web3authIcon,
    lastVerified: "2026-09-02",
  },
  "wisdomtree-prime": {
    name: "WisdomTree Prime",
    aliases: ["wisdomtree"],
    category: "consumer",
    platforms: ["ios", "android"],
    features: ["custodial", "buy_crypto", "card_spending", "multi_chain"],
    description:
      "Regulated digital wallet app from WisdomTree for Bitcoin, Ether, and tokenized funds, with onchain transfers across Solana and seven other supported networks after enabling transfers and verifying an external wallet",
    website: "https://www.wisdomtreeprime.com",
    icon: wisdomtreePrimeIcon,
    lastVerified: "2026-09-02",
  },
  xrocket: {
    name: "xRocket",
    category: "consumer",
    platforms: ["web"],
    features: [
      "custodial",
      "buy_crypto",
      "sell_crypto",
      "get_paid",
      "multi_chain",
    ],
    description:
      "Custodial Telegram wallet and exchange with bot, mini app, and web versions, bank-card P2P buying and selling, crypto cheques and invoices, and SOL, USDC, and SPL tokens among six networks",
    website: "https://xrocket.exchange/",
    icon: xrocketIcon,
    lastVerified: "2026-09-02",
  },
  zar: {
    name: "ZAR",
    category: "payments",
    platforms: ["ios", "android"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "card_spending",
      "solana_native",
    ],
    description:
      "Self-custody dollar wallet for emerging markets holding USDC on Solana, with cash-to-stablecoin exchange at local merchant agents, a Visa card, and cash-out to banks in 70+ countries",
    website: "https://www.zar.app/",
    icon: zarIcon,
    lastVerified: "2026-09-02",
  },
  zendwallet: {
    name: "ZendWallet",
    aliases: ["zend-wallet"],
    category: "payments",
    platforms: ["ios", "android"],
    features: ["custodial", "buy_crypto", "sell_crypto", "multi_chain"],
    description:
      "Custodial mobile wallet for Africa handling USDT and USDC on networks including Solana, with instant stablecoin-to-local-currency swaps in NGN, KES, ZAR, and GHS and global business payments",
    website: "https://zendwallet.com/",
    icon: zendwalletIcon,
    lastVerified: "2026-09-02",
  },
  zengo: {
    name: "Zengo",
    aliases: ["zengo-wallet"],
    category: "consumer",
    platforms: ["ios", "android", "web"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "hold_nfts",
      "mpc",
      "social_recovery",
      "multi_chain",
    ],
    description:
      "Seedless wallet using two-share MPC signing, with mobile apps, a web interface requiring mobile transaction approval, Solana token support, in-app buy and sell, and recovery through email and 3D FaceLock",
    website: "https://zengo.com/",
    icon: zengoIcon,
    lastVerified: "2026-09-02",
  },
  zerion: {
    name: "Zerion",
    companyId: "zerion",
    category: "consumer",
    platforms: ["ios", "android", "chrome", "firefox", "web"],
    features: [
      "non_custodial",
      "buy_crypto",
      "hold_nfts",
      "open_source",
      "multi_chain",
      "hardware",
    ],
    description:
      "Self-custody wallet for Solana and EVM networks with mobile, browser, and web apps, public extension source code, fiat purchases, NFT tracking, and Ledger integration",
    website: "https://zerion.io/",
    icon: zerionIcon,
    lastVerified: "2026-09-02",
  },
  zypto: {
    name: "Zypto",
    category: "consumer",
    platforms: ["ios", "android", "hardware"],
    features: [
      "non_custodial",
      "buy_crypto",
      "sell_crypto",
      "card_spending",
      "hardware",
      "multi_chain",
    ],
    description:
      "Self-custody mobile wallet and payments super-app covering Solana among 70+ blockchains, with crypto cards, bill pay, fiat on/off-ramps, and an optional NFC Vault Key Card for cold storage",
    website: "https://zypto.com/",
    icon: zyptoIcon,
    lastVerified: "2026-09-02",
  },
} satisfies Record<string, WalletRecord>;

export type WalletSlug = keyof typeof walletRecords;

export const walletData: Record<WalletSlug, WalletRecord> = walletRecords;
