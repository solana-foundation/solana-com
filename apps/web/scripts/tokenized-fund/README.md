# Tokenized fund demo: build tooling

Everything that produces the built files behind `/tokenized-fund/demo`. The page
itself and its client code live in `src/app/[locale]/tokenized-fund/` and
`src/lib/mmf-demo/`.

| Command (from `apps/web`)           | Builds                                                         | Needs                               |
| ----------------------------------- | -------------------------------------------------------------- | ----------------------------------- |
| `pnpm tokenized-fund:sync-programs` | `public/tokenized-fund/programs/*.so`, `idl/`, the kit clients | git, Anchor CLI 1.2.1, Agave 4.4    |
| `pnpm tokenized-fund:codegen`       | `src/lib/mmf-demo/generated/` from `idl/`                      | nothing extra                       |
| `pnpm tokenized-fund:build-svm`     | `public/tokenized-fund/svm/mmf_svm.wasm` from the `svm/` crate | rustup, a clang that targets wasm32 |

All outputs are committed, so the app builds without a Rust or Solana toolchain.
After any of these, run the lifecycle test, which replays the whole demo on the
committed builds:

```bash
pnpm exec vitest run src/__tests__/lib/mmf-demo-lifecycle.test.ts
```

## Staying in step with the programs

The demo never edits program code. It builds the `anchor-mmf` example from
[solana-enterprise-training](https://github.com/solana-foundation/solana-enterprise-training/tree/main/module-5-rwas-on-solana/examples/anchor-mmf)
at the commit pinned in `programs.lock.json`.

- `pnpm tokenized-fund:sync-programs` fetches that commit, runs `anchor build`,
  copies the two program builds (with the Token ACL, ABL gate and Token-2022
  builds the training repo vendors) and the IDLs, records the commit and
  toolchain in `src/lib/mmf-demo/programs-source.json`, and regenerates the
  clients with Codama.
- `--latest` first pins the newest commit that touched the programs. `--check`
  only reports whether the pin is current (exit code 10 when it is not).
- The **Tokenized fund demo — sync programs** workflow runs the check daily.
  When the programs changed, it rebuilds, type-checks the app, runs the
  lifecycle test on the new builds, and opens a pull request. If a program
  change breaks the demo, the run fails and no pull request is opened.

Because the clients are generated from the IDLs, a renamed account or argument
shows up as a type error in the demo code, not as a failed transaction.

## In-browser Solana VM

`svm/` is [LiteSVM](https://github.com/LiteSVM/litesvm) 0.18.1 compiled to
WebAssembly, so the demo runs the fund's real programs in the visitor's tab: no
validator, no RPC, no server.

### Why `wasm32-wasip1`

The Solana runtime reads the clock for its metrics (`std::time::Instant`), and
Rust's standard library only provides time on WASI targets; on
`wasm32-unknown-unknown` it panics. The module therefore targets WASI preview 1
and imports six WASI functions (clock, random bytes, environment, console
output, exit), which `src/lib/mmf-demo/svm/wasi.ts` provides in both browsers
and Node. There is no wasm-bindgen: `svm/src/lib.rs` exports a small C ABI and
`src/lib/mmf-demo/svm/chain.ts` calls it.

### The two patches

The runtime assumes the host has 64-bit pointers, which servers do and wasm32
does not. Two small fixes make it pointer-width independent. Both behave the
same on 64-bit hosts, and the training repo's end-to-end test passes with them
natively and in WebAssembly.

| Patch                                | Crate                    | Problem                                                                                                                                                                                              | Fix                                                                                                                                   |
| ------------------------------------ | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `solana-program-runtime-4.3.2.patch` | `solana-program-runtime` | The Rust-ABI CPI syscall reads a program's `AccountInfo` (and the `Rc<RefCell<..>>` inside it) through the host's type layout                                                                        | Read it through `VmAccountInfo`, a `repr(C)` mirror with every pointer as `u64`, as the C-ABI path already does with `SolAccountInfo` |
| `solana-sbpf-0.23.0.patch`           | `solana-sbpf`            | `Section` stores the read-only region's VM address (which starts at 4 GiB) as a `usize`, so on 32-bit hosts it wraps to 0 and older (SBPF v0) programs such as Token-2022 fault reading their rodata | Store the address as `u64`                                                                                                            |

`build-svm.mts` downloads the exact crates.io sources of those two crates,
checks their SHA-256 against the published checksums, applies the patches into
`svm/.patched/`, and `[patch.crates-io]` points Cargo there. Both fixes are
generic portability fixes and could be proposed upstream, which would retire the
patches.

### Building

Needs rustup (Rust 1.98.1 and the `wasm32-wasip1` target, both from
`svm/rust-toolchain.toml`) and a clang that targets wasm32, for the `blst` crate
(BLS signatures). On macOS, Apple's clang cannot: `brew install llvm`, and the
build script finds it. Linux distributions' clang works as is.

Rebuild only when `svm/` changes; program updates don't need it, because the
programs load at runtime. The **Tokenized fund demo — SVM** workflow rebuilds
the module and runs the lifecycle test on every change to the crate.

### Upgrading LiteSVM

The patches are tied to the runtime versions LiteSVM pulls in. To upgrade: bump
`litesvm` in `svm/Cargo.toml`, update the two versions and checksums in
`build-svm.mts`, regenerate the patches against the new sources, then run
`pnpm tokenized-fund:build-svm` and the lifecycle test.
