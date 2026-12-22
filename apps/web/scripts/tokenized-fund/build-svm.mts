/**
 * Builds the tokenized-fund demo's in-browser Solana VM (./svm) to
 * WebAssembly:
 *
 *   1. downloads the exact crates.io sources of the two patched runtime
 *      crates, verifies their checksums, and applies svm/patches/*.patch
 *   2. cargo build --target wasm32-wasip1 (WASI, because the runtime reads
 *      the clock and Rust's std only provides time on WASI targets)
 *   3. copies the module to public/tokenized-fund/svm/mmf_svm.wasm
 *
 * Run it with `pnpm tokenized-fund:build-svm` from apps/web. The output is
 * committed, so the app builds without Rust. Rebuild only when svm/ changes;
 * program updates don't need it (programs load at runtime).
 *
 * Needs rustup (the toolchain in svm/rust-toolchain.toml) and a clang that
 * targets wasm32 (for the blst crate). On macOS, Apple's clang can't;
 * `brew install llvm` and this script finds it.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { resolve } from "node:path";

const TOOL = import.meta.dirname;
const APP = resolve(TOOL, "../..");
const SVM = resolve(TOOL, "svm");
const OUT_REL = "public/tokenized-fund/svm/mmf_svm.wasm";
const OUT = resolve(APP, OUT_REL);

const PATCHED = [
  {
    name: "solana-program-runtime",
    version: "4.3.2",
    sha256: "88c8bc45f8c07f5eb88dd0621e1ec4541accfaa33c0bdf03de40082e88ee5f49",
  },
  {
    name: "solana-sbpf",
    version: "0.23.0",
    sha256: "ccbbc7c304b4b3bf26b91b39431013d3305312d0d025cf0a82db94b88996035b",
  },
];

function run(
  cmd: string,
  args: string[],
  opts: { cwd?: string; env?: NodeJS.ProcessEnv; input?: Buffer } = {},
) {
  execFileSync(cmd, args, {
    stdio: opts.input ? ["pipe", "inherit", "inherit"] : "inherit",
    ...opts,
  });
}

async function preparePatchedCrates() {
  for (const c of PATCHED) {
    const dir = resolve(SVM, ".patched", c.name);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const res = await fetch(
      `https://static.crates.io/crates/${c.name}/${c.name}-${c.version}.crate`,
    );
    if (!res.ok)
      throw new Error(`download ${c.name} ${c.version}: ${res.status}`);
    const bytes = Buffer.from(await res.arrayBuffer());
    const sha = createHash("sha256").update(bytes).digest("hex");
    if (sha !== c.sha256)
      throw new Error(
        `${c.name} ${c.version}: checksum ${sha} does not match ${c.sha256}`,
      );
    run("tar", ["-xz", "--strip-components=1", "-C", dir], { input: bytes });
    run("patch", [
      "-p1",
      "-s",
      "-d",
      dir,
      "-i",
      resolve(SVM, "patches", `${c.name}-${c.version}.patch`),
    ]);
    console.log(`patched ${c.name} ${c.version}`);
  }
}

function wasmClang(): Record<string, string> {
  if (process.env.CC_wasm32_wasip1) return {};
  for (const prefix of [
    "/opt/homebrew/opt/llvm/bin",
    "/usr/local/opt/llvm/bin",
  ]) {
    if (existsSync(`${prefix}/clang`)) {
      return {
        CC_wasm32_wasip1: `${prefix}/clang`,
        AR_wasm32_wasip1: `${prefix}/llvm-ar`,
      };
    }
  }
  return {}; // Linux: the system clang targets wasm32.
}

await preparePatchedCrates();
run("cargo", ["build", "--release", "--target", "wasm32-wasip1"], {
  cwd: SVM,
  env: { ...process.env, ...wasmClang() },
});
mkdirSync(resolve(OUT, ".."), { recursive: true });
copyFileSync(resolve(SVM, "target/wasm32-wasip1/release/mmf_svm.wasm"), OUT);
const built = new WebAssembly.Module(readFileSync(OUT));
const imports = [
  ...new Set(WebAssembly.Module.imports(built).map((i) => i.module)),
];
console.log(
  `built ${OUT_REL} (${(readFileSync(OUT).length / 1e6).toFixed(1)} MB), imports: ${imports.join(", ")}`,
);
