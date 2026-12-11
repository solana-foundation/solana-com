/**
 * A private Solana chain in the visitor's tab: LiteSVM compiled to
 * WebAssembly (served from public/tokenized-fund/svm/mmf_svm.wasm), loaded with the
 * five programs the fund uses. Each demo run gets a fresh chain, so runs never
 * interfere and the clock can be moved at will.
 */
import { getAddressEncoder, type Address } from "@solana/kit";
import {
  ABL_GATE,
  MMF_ADMIN,
  MMF_HOOK,
  TOKEN_2022,
  TOKEN_ACL,
} from "../config";
import { wasiImports } from "./wasi";

/** Program builds served from public/tokenized-fund/programs (written by scripts/tokenized-fund/sync-programs.mts). */
export const PROGRAM_FILES: Array<{
  address: Address;
  name: string;
  file: string;
}> = [
  { address: MMF_ADMIN, name: "mmf_admin", file: "mmf_admin.so" },
  {
    address: MMF_HOOK,
    name: "mmf_transfer_hook",
    file: "mmf_transfer_hook.so",
  },
  { address: TOKEN_ACL, name: "Token ACL", file: "token_acl.so" },
  { address: ABL_GATE, name: "ABL gate", file: "token_acl_gate_program.so" },
  // A current Token-2022: LiteSVM's bundled one predates PermissionedBurn.
  { address: TOKEN_2022, name: "Token-2022", file: "token_2022.so" },
];

/** Where apps/web/public serves the chain and the program builds. */
const ASSET_BASE = "/tokenized-fund";

export type ProgramBinaries = Map<Address, Uint8Array>;

interface Exports {
  memory: WebAssembly.Memory;
  mmf_alloc(len: number): number;
  mmf_free(ptr: number, len: number): void;
  mmf_out_ptr(): number;
  mmf_out_len(): number;
  svm_new(unixTimestamp: bigint): number;
  svm_free(handle: number): void;
  svm_add_program(
    handle: number,
    id: number,
    elf: number,
    elfLen: number,
  ): number;
  svm_airdrop(handle: number, to: number, lamports: bigint): number;
  svm_blockhash(handle: number): number;
  svm_slot(handle: number): bigint;
  svm_unix_timestamp(handle: number): bigint;
  svm_warp(handle: number, seconds: bigint): bigint;
  svm_send_transaction(handle: number, wire: number, len: number): number;
  svm_get_account(handle: number, at: number): number;
}

let wasm: Exports | null = null;
let loading: Promise<void> | null = null;

async function instantiate(source: BufferSource | Promise<Response>) {
  const imports = wasiImports(() => wasm!.memory);
  const { instance } =
    source instanceof Promise
      ? await WebAssembly.instantiateStreaming(source, imports)
      : await WebAssembly.instantiate(source, imports);
  wasm = instance.exports as unknown as Exports;
}

/** Instantiates the WebAssembly module once. Pass the bytes in Node; the browser fetches it. */
export function loadSvm(bytes?: BufferSource): Promise<void> {
  return (loading ??= instantiate(
    bytes ?? fetch(`${ASSET_BASE}/svm/mmf_svm.wasm`),
  ));
}

/** Fetches the program builds (browser). */
export async function fetchPrograms(
  base = `${ASSET_BASE}/programs`,
): Promise<ProgramBinaries> {
  const entries = await Promise.all(
    PROGRAM_FILES.map(async (p) => {
      const res = await fetch(`${base}/${p.file}`);
      if (!res.ok) throw new Error(`Could not load ${p.name} (${res.status})`);
      return [p.address, new Uint8Array(await res.arrayBuffer())] as const;
    }),
  );
  return new Map(entries);
}

export interface TxRecord {
  signature: string;
  ok: boolean;
  logs: string[];
  unitsConsumed: number;
  /** TransactionError in JSON-RPC shape, when the transaction failed. */
  err?: unknown;
  errText?: string;
}

export interface AccountRecord {
  lamports: number;
  owner: string;
  executable: boolean;
  space: number;
  /** base64 */
  data: string;
}

const enc = getAddressEncoder();
const decoder = new TextDecoder();

function api(): Exports {
  if (!wasm) throw new Error("Call loadSvm() first");
  return wasm;
}

/** Copies bytes into wasm memory for the duration of `f`. */
function withBytes<T>(data: Uint8Array, f: (ptr: number) => T): T {
  const w = api();
  const ptr = w.mmf_alloc(data.length);
  new Uint8Array(w.memory.buffer, ptr, data.length).set(data);
  try {
    return f(ptr);
  } finally {
    w.mmf_free(ptr, data.length);
  }
}

function out(): string {
  const w = api();
  return decoder.decode(
    new Uint8Array(w.memory.buffer, w.mmf_out_ptr(), w.mmf_out_len()),
  );
}

function check(code: number) {
  if (code !== 0) throw new Error(out());
}

export class LocalChain {
  /** Every transaction sent, landed or refused, for the inspector. */
  readonly records = new Map<string, TxRecord>();
  private readonly handle: number;

  constructor(
    programs: ProgramBinaries,
    unixTimestamp = Math.floor(Date.now() / 1000),
  ) {
    this.handle = api().svm_new(BigInt(unixTimestamp));
    for (const [address, elf] of programs) {
      withBytes(enc.encode(address) as Uint8Array, (id) =>
        withBytes(elf, (p) =>
          check(api().svm_add_program(this.handle, id, p, elf.length)),
        ),
      );
    }
  }

  /** Releases the chain's memory. */
  dispose() {
    api().svm_free(this.handle);
  }

  send(wire: Uint8Array): TxRecord {
    withBytes(wire, (p) =>
      check(api().svm_send_transaction(this.handle, p, wire.length)),
    );
    const record = JSON.parse(out()) as TxRecord;
    this.records.set(record.signature, record);
    return record;
  }

  account(address: Address): AccountRecord | null {
    const found = withBytes(enc.encode(address) as Uint8Array, (p) =>
      api().svm_get_account(this.handle, p),
    );
    return found === 1 ? (JSON.parse(out()) as AccountRecord) : null;
  }

  airdrop(address: Address, lamports: bigint) {
    withBytes(enc.encode(address) as Uint8Array, (p) =>
      check(api().svm_airdrop(this.handle, p, lamports)),
    );
  }

  /** Moves the clock forward (and expires the blockhash). */
  warp(seconds: number): { from: number; to: number } {
    const from = this.now();
    return { from, to: Number(api().svm_warp(this.handle, BigInt(seconds))) };
  }

  now(): number {
    return Number(api().svm_unix_timestamp(this.handle));
  }

  slot(): number {
    return Number(api().svm_slot(this.handle));
  }

  blockhash(): string {
    check(api().svm_blockhash(this.handle));
    return out();
  }
}
