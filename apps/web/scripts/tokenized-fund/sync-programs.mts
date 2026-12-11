/**
 * Pulls the anchor-mmf programs from solana-enterprise-training, builds them
 * and refreshes everything the demo derives from them:
 *
 *   public/tokenized-fund/programs/*.so
 *       the two MMF programs, plus the Token ACL, ABL gate and Token-2022
 *       builds vendored by the training repo's tests; the in-browser chain
 *       loads them
 *   scripts/tokenized-fund/idl/*.json
 *       Anchor IDLs, input to the generated clients
 *   src/lib/mmf-demo/programs-source.json
 *       the commit and toolchain the artifacts came from
 *   src/lib/mmf-demo/generated/
 *       kit clients (codegen.mts)
 *
 * Usage, from apps/web:
 *   pnpm tokenized-fund:sync-programs
 *       rebuild the commit pinned in programs.lock.json
 *   pnpm tokenized-fund:sync-programs --latest
 *       pin the newest commit that touched the programs on the tracked
 *       branch, then rebuild
 *   pnpm tokenized-fund:sync-programs --check
 *       print the newest commit and exit 0 if the lock is current, 10 if an
 *       update is available
 *
 * Needs git, the Anchor CLI and the Solana toolchain (cargo build-sbf).
 */
import { execFileSync, spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { resolve } from "node:path";

const TOOL = import.meta.dirname;
const APP = resolve(TOOL, "../..");
const LOCK_PATH = resolve(TOOL, "programs.lock.json");
const WORK = resolve(TOOL, ".sync");

interface Lock {
  repo: string;
  branch: string;
  path: string;
  commit: string;
}

const lock = JSON.parse(readFileSync(LOCK_PATH, "utf8")) as Lock;
const args = new Set(process.argv.slice(2));

function run(cmd: string, argv: string[], cwd = APP): string {
  return execFileSync(cmd, argv, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  }).trim();
}

/** Newest commit on the tracked branch that touched the programs folder. */
async function latestProgramCommit(): Promise<{
  sha: string;
  date: string;
  message: string;
}> {
  const slug = new URL(lock.repo).pathname.replace(/^\/|\.git$/g, "");
  const url = `https://api.github.com/repos/${slug}/commits?sha=${lock.branch}&path=${encodeURIComponent(lock.path)}&per_page=1`;
  const headers: Record<string, string> = {
    accept: "application/vnd.github+json",
  };
  if (process.env.GITHUB_TOKEN)
    headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
  const [c] = (await res.json()) as Array<{
    sha: string;
    commit: { message: string; committer: { date: string } };
  }>;
  if (!c) throw new Error(`no commits touch ${lock.path} on ${lock.branch}`);
  return {
    sha: c.sha,
    date: c.commit.committer.date,
    message: c.commit.message.split("\n")[0],
  };
}

async function main() {
  if (args.has("--check")) {
    const latest = await latestProgramCommit();
    const current = latest.sha === lock.commit;
    console.log(
      JSON.stringify({
        pinned: lock.commit,
        latest: latest.sha,
        message: latest.message,
        current,
      }),
    );
    process.exit(current ? 0 : 10);
  }

  if (args.has("--latest")) {
    const latest = await latestProgramCommit();
    if (latest.sha !== lock.commit) {
      console.log(`Pinning ${latest.sha.slice(0, 7)} (${latest.message})`);
      lock.commit = latest.sha;
      writeFileSync(LOCK_PATH, `${JSON.stringify(lock, null, 2)}\n`);
    } else {
      console.log(
        `Already pinned to the latest program commit ${latest.sha.slice(0, 7)}`,
      );
    }
  }

  // Sparse, shallow fetch of just the programs folder at the pinned commit.
  rmSync(WORK, { recursive: true, force: true });
  mkdirSync(WORK, { recursive: true });
  run("git", ["init", "-q"], WORK);
  run("git", ["remote", "add", "origin", lock.repo], WORK);
  run("git", ["sparse-checkout", "set", "--no-cone", `/${lock.path}/`], WORK);
  run(
    "git",
    [
      "fetch",
      "-q",
      "--depth",
      "1",
      "--filter=blob:none",
      "origin",
      lock.commit,
    ],
    WORK,
  );
  run("git", ["checkout", "-q", "FETCH_HEAD"], WORK);
  const src = resolve(WORK, lock.path);
  if (!existsSync(resolve(src, "Anchor.toml")))
    throw new Error(`no Anchor.toml at ${lock.path}`);

  console.log(`Building ${lock.path} at ${lock.commit.slice(0, 7)}…`);
  const build = spawnSync("anchor", ["build"], { cwd: src, stdio: "inherit" });
  if (build.status !== 0) throw new Error("anchor build failed");

  const idl = (p: string) => resolve(TOOL, "idl", p);
  const pub = (p: string) => resolve(APP, "public/tokenized-fund/programs", p);
  mkdirSync(idl(""), { recursive: true });
  mkdirSync(pub(""), { recursive: true });
  for (const name of ["mmf_admin", "mmf_transfer_hook"]) {
    copyFileSync(resolve(src, `target/deploy/${name}.so`), pub(`${name}.so`));
    copyFileSync(resolve(src, `target/idl/${name}.json`), idl(`${name}.json`));
  }
  for (const name of ["token_acl", "token_acl_gate_program", "token_2022"]) {
    copyFileSync(
      resolve(src, `programs/anchor-mmf/tests/fixtures/${name}.so`),
      pub(`${name}.so`),
    );
  }

  const version = (cmd: string, argv: string[]) => {
    try {
      return run(cmd, argv).split("\n")[0];
    } catch {
      return "unknown";
    }
  };
  const source = {
    repo: lock.repo,
    path: lock.path,
    commit: lock.commit,
    builtAt: new Date().toISOString(),
    toolchain: {
      anchor: version("anchor", ["--version"]),
      cargoBuildSbf: version("cargo", ["build-sbf", "--version"]),
    },
  };
  writeFileSync(
    resolve(APP, "src/lib/mmf-demo/programs-source.json"),
    `${JSON.stringify(source, null, 2)}\n`,
  );

  const codegen = spawnSync("pnpm", ["tokenized-fund:codegen"], {
    cwd: APP,
    stdio: "inherit",
  });
  if (codegen.status !== 0) throw new Error("codegen failed");
  // Anchor writes the IDLs in its own style; match the repo's formatter.
  const format = spawnSync(
    "pnpm",
    ["exec", "oxfmt", "scripts/tokenized-fund/idl"],
    { cwd: APP, stdio: "inherit" },
  );
  if (format.status !== 0) throw new Error("formatting the IDLs failed");
  console.log("Programs synced.");
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
