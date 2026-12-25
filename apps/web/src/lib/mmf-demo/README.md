# Tokenized fund demo

Client code for `/tokenized-fund/demo`: a tokenized money-market fund's
lifecycle, run on the `anchor-mmf` programs from
[solana-enterprise-training](https://github.com/solana-foundation/solana-enterprise-training/tree/main/module-5-rwas-on-solana/examples/anchor-mmf).

The page has no server side. The chain is LiteSVM compiled to WebAssembly, so
each visitor gets a private chain in their tab and the 24-hour timelock can be
fast-forwarded. `svm/transport.ts` serves `@solana/kit`'s JSON-RPC calls from
that chain, so the stage code in `solana/mmf.ts` is ordinary kit code.

## Built files

These files are build outputs. Do not edit them by hand.

| Files                                            | Built by                            |
| ------------------------------------------------ | ----------------------------------- |
| `public/tokenized-fund/svm/mmf_svm.wasm`         | `pnpm tokenized-fund:build-svm`     |
| `public/tokenized-fund/programs/*.so`            | `pnpm tokenized-fund:sync-programs` |
| `generated/` (Codama clients for both programs)  | `pnpm tokenized-fund:codegen`       |
| `programs-source.json` (repo, commit, toolchain) | `pnpm tokenized-fund:sync-programs` |

The tooling and its documentation live in
[`scripts/tokenized-fund`](../../../scripts/tokenized-fund/README.md): the
LiteSVM crate and its two runtime patches, the program sync, and the client
codegen.

`src/__tests__/lib/mmf-demo-lifecycle.test.ts` runs the full lifecycle on the
committed builds and checks every refusal and the final balances.
