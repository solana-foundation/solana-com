import type { QuantumSource } from "./types";

/**
 * Primary sources cited by /quantum. Add a source here before citing it in a
 * record, and update `lastVerified` whenever the cited claims are re-checked.
 */
export const QUANTUM_SOURCES = {
  foundationPostQuantum: {
    title: "Solana Is Going Post-Quantum: Lands on Mainnet by March 2027",
    publisher: "Solana Foundation",
    url: "/news/solana-is-going-post-quantum",
    published: "2026-12-03",
    lastVerified: "2026-12-07",
  },
  foundationQuantumReadiness: {
    title: "Solana’s Quantum Readiness",
    publisher: "Solana Foundation",
    url: "/news/quantum-readiness",
    published: "2026-04-27",
    lastVerified: "2026-12-07",
  },
  anzaPostQuantumPath: {
    title: "Solana’s Post-Quantum Path in the AI Era",
    publisher: "Anza",
    url: "https://www.anza.xyz/blog/solanas-post-quantum-path-in-the-ai-era",
    published: "2026-12-03",
    lastVerified: "2026-12-07",
  },
  anzaQuantumglow: {
    title: "Quantumglow: Will Solana’s Performance Survive Quantum Computing?",
    publisher: "Anza",
    url: "https://www.anza.xyz/blog/quantumglow-will-solana%E2%80%99s-performance-survive-quantum-computing",
    published: "2026-07-30",
    lastVerified: "2026-12-07",
  },
  anzaQuantumAdversary: {
    title: "Securing Solana Against a Powerful Quantum Adversary",
    publisher: "Anza",
    url: "https://www.anza.xyz/blog/securing-solana-against-a-powerful-quantum-adversary",
    lastVerified: "2026-12-07",
  },
  jumpMigrationPaths: {
    title: "Quantum Migration Paths for Solana",
    publisher: "Jump Crypto",
    url: "https://jumpcrypto.com/resources/quantum-migration-paths-for-solana",
    lastVerified: "2026-12-07",
  },
  pokosCode: {
    title: "Ed25519-PoKoS (experimental)",
    publisher: "Anza on GitHub",
    url: "https://github.com/anza-xyz/cryptography/tree/master/experimental/ed25519-pokos",
    lastVerified: "2026-12-07",
  },
  simd0385: {
    title: "SIMD-0385: Transaction V1 Format",
    publisher: "Solana Improvement Documents",
    url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0385-transaction-v1.md",
    published: "2025-10-24",
    lastVerified: "2026-12-07",
  },
  simd0579: {
    title: "SIMD-0579: Keccak-p[1600] Syscall",
    publisher: "Solana Improvement Documents",
    url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0579-keccak-p1600-syscall.md",
    published: "2026-07-08",
    lastVerified: "2026-12-07",
  },
  anzaFalconPr: {
    title: "solana-sdk #537: implement falcon from liboqs",
    publisher: "Anza on GitHub",
    url: "https://github.com/anza-xyz/solana-sdk/pull/537",
    published: "2026-01-26",
    lastVerified: "2026-12-07",
  },
  firedancerFalconPr: {
    title: "firedancer #9446: implement falcon signature verification",
    publisher: "Firedancer on GitHub",
    url: "https://github.com/firedancer-io/firedancer/pull/9446",
    published: "2026-04-22",
    lastVerified: "2026-12-07",
  },
  firedancerFalconPreprint: {
    title: "Falcon Verify on AVX-512: Speed Records (IACR ePrint 2026/1539)",
    publisher: "Firedancer",
    url: "https://eprint.iacr.org/2026/1539",
    published: "2026-07-30",
    lastVerified: "2026-12-07",
  },
  blueshiftFalcon: {
    title: "solana-falcon512",
    publisher: "Blueshift on GitHub",
    url: "https://github.com/blueshift-gg/solana-falcon512",
    lastVerified: "2026-12-07",
  },
  blueshiftWinternitz: {
    title: "solana-winternitz-vault",
    publisher: "Blueshift on GitHub",
    url: "https://github.com/blueshift-gg/solana-winternitz-vault",
    lastVerified: "2026-12-07",
  },
  blueshiftQuantumResearch: {
    title: "Quantum-Proofing Solana",
    publisher: "Blueshift",
    url: "https://blueshift.gg/research/quantum-proofing-solana",
    lastVerified: "2026-12-07",
  },
  vectorPqPr: {
    title: "vector #13: Add Winternitz/XMSS rotation and ML-DSA-44",
    publisher: "Blueshift on GitHub",
    url: "https://github.com/blueshift-gg/vector/pull/13",
    published: "2026-10-09",
    lastVerified: "2026-12-07",
  },
  blueshiftQday: {
    title: "qday: Is Solana quantum yet?",
    publisher: "Blueshift",
    url: "https://quantum.blueshift.gg/",
    lastVerified: "2026-12-07",
  },
  squadsTest: {
    title: "Post-quantum signing for Squads voting members",
    publisher: "@gansersol on X",
    url: "https://x.com/gansersol/status/2110056332023714037",
    lastVerified: "2026-12-07",
  },
} as const satisfies Record<string, QuantumSource>;

export type QuantumSourceId = keyof typeof QUANTUM_SOURCES;
