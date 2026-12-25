"use client";

import { useEffect, useRef, useState } from "react";
import {
  newRun,
  RefusedError,
  runAction,
  STAGE_ACTIONS,
  STAGE_ORDER,
  type DemoEnv,
  type Run,
  type StageKey,
  type StepEvent,
} from "@/lib/mmf-demo/solana/mmf";
import { readFund, type FundView } from "@/lib/mmf-demo/solana/state";
import type {
  LocalChain,
  ProgramBinaries,
  TxRecord,
} from "@/lib/mmf-demo/svm/chain";
import { initialStages, type StageState } from "./demo-state";
import { MmfDashboard } from "./mmf-dashboard";

export type ChainStatus =
  | { state: "loading" }
  | { state: "ready" }
  | { state: "error"; message: string };
/** `auto` runs everything in one go; `step` waits for a click before each action. */
export type Mode = "idle" | "auto" | "step";
/** The next action to run: a stage, and an action within it. */
export interface Cursor {
  stage: number;
  action: number;
}

interface Session {
  chain: LocalChain;
  env: DemoEnv;
  run: Run;
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function MmfDemo() {
  const [chainStatus, setChainStatus] = useState<ChainStatus>({
    state: "loading",
  });
  const [mode, setMode] = useState<Mode>("idle");
  const [stages, setStages] = useState(initialStages);
  const [cursor, setCursorState] = useState<Cursor>({ stage: 0, action: 0 });
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [run, setRun] = useState<Run | null>(null);
  const [fund, setFund] = useState<FundView | null>(null);
  const programsRef = useRef<ProgramBinaries | null>(null);
  const sessionRef = useRef<Session | null>(null);
  const cursorRef = useRef<Cursor>({ stage: 0, action: 0 });
  // Whether the page is still mounted, and whether guard() has work in flight.
  const mountedRef = useRef(true);
  const busyRef = useRef(false);

  /** Frees the session's chain. The WebAssembly instance outlives the page. */
  const releaseSession = () => {
    sessionRef.current?.chain.dispose();
    sessionRef.current = null;
  };

  // On leaving the page, stop an automatic run and free the chain. Work in
  // flight still uses the chain, so guard() frees it once that work stops.
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (!busyRef.current) releaseSession();
    };
  }, []);

  // Load the WebAssembly chain and the program builds once.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { loadSvm, fetchPrograms } =
          await import("@/lib/mmf-demo/svm/chain");
        const [, programs] = await Promise.all([loadSvm(), fetchPrograms()]);
        if (cancelled) return;
        programsRef.current = programs;
        setChainStatus({ state: "ready" });
      } catch (e) {
        if (!cancelled)
          setChainStatus({
            state: "error",
            message: e instanceof Error ? e.message : String(e),
          });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setCursor = (c: Cursor) => {
    cursorRef.current = c;
    setCursorState(c);
  };
  const update = (key: StageKey, next: Partial<StageState>) =>
    setStages((current) => ({
      ...current,
      [key]: { ...current[key], ...next },
    }));
  const append = (key: StageKey, e: StepEvent) =>
    setStages((current) => ({
      ...current,
      [key]: { ...current[key], events: [...current[key].events, e] },
    }));

  /** A fresh chain, fresh parties and a clean page. */
  async function newSession(): Promise<Session> {
    const [{ LocalChain }, { localEnv }] = await Promise.all([
      import("@/lib/mmf-demo/svm/chain"),
      import("@/lib/mmf-demo/svm/env"),
    ]);
    sessionRef.current?.chain.dispose();
    const chain = new LocalChain(programsRef.current!);
    const session = { chain, env: localEnv(chain), run: await newRun() };
    sessionRef.current = session;
    setRun(session.run);
    setStages(initialStages());
    setFund(null);
    setError(null);
    setFinished(false);
    setCursor({ stage: 0, action: 0 });
    return session;
  }

  /** Runs the action under the cursor and advances it; returns false if it failed. */
  async function runNextAction(session: Session): Promise<boolean> {
    const { stage, action } = cursorRef.current;
    const key = STAGE_ORDER[stage];
    const total = STAGE_ACTIONS[key].length;
    const refresh = async () =>
      setFund(await readFund(session.env.rpc, session.run));
    update(key, { status: "running" });
    try {
      await runAction(key, action, session.env, session.run, (e) => {
        append(key, e);
        void refresh();
      });
      const done = action + 1;
      if (done === total) {
        update(key, { status: "complete", actionsDone: done });
        setCursor({ stage: stage + 1, action: 0 });
        if (stage === STAGE_ORDER.length - 1) setFinished(true);
      } else {
        update(key, { status: "partial", actionsDone: done });
        setCursor({ stage, action: done });
      }
      await refresh();
      return true;
    } catch (caught) {
      const message =
        caught instanceof RefusedError
          ? `${caught.decoded.name}: ${caught.decoded.message}`
          : caught instanceof Error
            ? caught.message
            : "The demo stopped unexpectedly";
      setError(message);
      update(key, { status: "error", error: message });
      return false;
    }
  }

  /** Everything from the cursor to the end, pausing briefly between steps. */
  async function runRemaining(session: Session) {
    while (mountedRef.current && cursorRef.current.stage < STAGE_ORDER.length) {
      const stage = cursorRef.current.stage;
      if (!(await runNextAction(session))) return;
      if (
        cursorRef.current.stage !== stage &&
        cursorRef.current.stage < STAGE_ORDER.length
      )
        await pause(450);
    }
  }

  async function guard(task: () => Promise<void>) {
    if (!programsRef.current || running) return;
    setRunning(true);
    busyRef.current = true;
    try {
      await task();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      busyRef.current = false;
      setRunning(false);
      if (!mountedRef.current) releaseSession();
    }
  }

  const runAll = () =>
    guard(async () => {
      setMode("auto");
      await runRemaining(await newSession());
    });

  /** A fresh fund, waiting for the first click. */
  const startSteps = () =>
    guard(async () => {
      setMode("step");
      await newSession();
    });

  const runNext = () =>
    guard(async () => {
      if (sessionRef.current) await runNextAction(sessionRef.current);
    });

  const runRest = () =>
    guard(async () => {
      if (sessionRef.current) await runRemaining(sessionRef.current);
    });

  const getRecord = (signature: string): TxRecord | undefined =>
    sessionRef.current?.chain.records.get(signature);
  const stepping =
    mode === "step" && !finished && !error && cursor.stage < STAGE_ORDER.length;

  return (
    <MmfDashboard
      chainStatus={chainStatus}
      mode={mode}
      next={
        stepping
          ? { key: STAGE_ORDER[cursor.stage], action: cursor.action }
          : null
      }
      stages={stages}
      running={running}
      finished={finished}
      error={error}
      run={run}
      fund={fund}
      getRecord={getRecord}
      onRunAll={runAll}
      onStepByStep={startSteps}
      onRunNext={runNext}
      onRunRest={runRest}
    />
  );
}
