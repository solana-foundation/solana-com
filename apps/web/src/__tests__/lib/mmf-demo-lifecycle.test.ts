// @vitest-environment node
/**
 * Runs the tokenized-fund demo headlessly on the same WebAssembly chain and
 * program builds the page serves (public/tokenized-fund), and fails if any
 * step behaves differently: a transaction that should land, or a rule that
 * should refuse. It runs in Node because jsdom's typed arrays are not accepted
 * by Node's WebCrypto, which signs the transactions.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { PRESET } from "@/lib/mmf-demo/config";
import {
  newRun,
  STAGE_FNS,
  STAGE_ORDER,
  type StepEvent,
} from "@/lib/mmf-demo/solana/mmf";
import { readFund, type FundView } from "@/lib/mmf-demo/solana/state";
import { LocalChain, loadSvm, PROGRAM_FILES } from "@/lib/mmf-demo/svm/chain";
import { localEnv } from "@/lib/mmf-demo/svm/env";

const ASSETS = path.resolve(__dirname, "../../../public/tokenized-fund");

describe("tokenized fund demo lifecycle", () => {
  let chain: LocalChain;
  let fund: FundView;
  const events: StepEvent[] = [];

  beforeAll(async () => {
    await loadSvm(readFileSync(path.join(ASSETS, "svm/mmf_svm.wasm")));
    const programs = new Map(
      PROGRAM_FILES.map((p) => [
        p.address,
        new Uint8Array(readFileSync(path.join(ASSETS, "programs", p.file))),
      ]),
    );
    chain = new LocalChain(programs);
    const env = localEnv(chain);
    const run = await newRun();
    for (const key of STAGE_ORDER) {
      await STAGE_FNS[key](env, run, (e) => events.push(e));
    }
    fund = await readFund(env.rpc, run);
  }, 120_000);

  it("refuses the five rule-breaking attempts", () => {
    const refused = events.flatMap((e) =>
      e.kind === "refused" ? [e.error.name] : [],
    );
    expect(refused).toEqual([
      "GateRejected",
      "AccountFrozen",
      "RateLimitExceeded",
      "TimelockNotReady",
      "MintPaused",
    ]);
  });

  it("ends with the expected balances", () => {
    const { issuer, investorA, investorB } = fund.holders;
    expect(fund.supply).toBe(PRESET.subscription);
    expect(investorA.balance).toBe(
      PRESET.subscription - PRESET.firstTransfer - PRESET.seizure,
    );
    expect(investorB.balance).toBe(PRESET.firstTransfer);
    expect(issuer.balance).toBe(PRESET.seizure);
  });

  it("leaves the fund live with every holder allowlisted and thawed", () => {
    const { issuer, investorA, investorB } = fund.holders;
    expect(fund.paused).toBe(false);
    for (const holder of [issuer, investorA, investorB]) {
      expect(holder.allowlisted).toBe(true);
      expect(holder.frozen).toBe(false);
    }
  });

  it("keeps the logs of every refused transaction", () => {
    const refused = [...chain.records.values()].filter((r) => !r.ok);
    expect(refused.length).toBeGreaterThan(0);
    for (const record of refused) expect(record.logs.length).toBeGreaterThan(0);
  });
});
