/**
 * Serves the JSON-RPC methods the demo uses from a LocalChain, so @solana/kit
 * (and the generated clients) talk to the in-browser chain exactly as they
 * would to a validator. A failed transaction comes back as the same
 * preflight-failure error a real RPC returns, logs included.
 */
import {
  createSolanaRpcFromTransport,
  getBase64Encoder,
  type Address,
  type Rpc,
  type RpcTransport,
  type SolanaRpcApi,
} from "@solana/kit";
import { parseJsonWithBigInts, type RpcResponse } from "@solana/rpc-spec-types";
import type { AccountRecord, LocalChain } from "./chain";

type Params = unknown[];

function accountInfo(a: AccountRecord | null) {
  if (!a) return null;
  return {
    data: [a.data, "base64"],
    executable: a.executable,
    lamports: a.lamports,
    owner: a.owner,
    rentEpoch: 0,
    space: a.space,
  };
}

export function createLocalRpc(chain: LocalChain): Rpc<SolanaRpcApi> {
  const b64 = getBase64Encoder();
  const context = () => ({ slot: chain.slot() });

  const methods: Record<
    string,
    (params: Params) => { result?: unknown; error?: unknown }
  > = {
    getLatestBlockhash: () => ({
      result: {
        context: context(),
        value: {
          blockhash: chain.blockhash(),
          lastValidBlockHeight: chain.slot() + 150,
        },
      },
    }),
    getAccountInfo: ([address]) => ({
      result: {
        context: context(),
        value: accountInfo(chain.account(address as Address)),
      },
    }),
    getMultipleAccounts: ([addresses]) => ({
      result: {
        context: context(),
        value: (addresses as Address[]).map((a) =>
          accountInfo(chain.account(a)),
        ),
      },
    }),
    getBalance: ([address]) => ({
      result: {
        context: context(),
        value: chain.account(address as Address)?.lamports ?? 0,
      },
    }),
    getSignatureStatuses: ([signatures]) => ({
      result: {
        context: context(),
        value: (signatures as string[]).map((s) => {
          const r = chain.records.get(s);
          return r?.ok
            ? {
                slot: chain.slot(),
                confirmations: null,
                err: null,
                status: { Ok: null },
                confirmationStatus: "finalized",
              }
            : null;
        }),
      },
    }),
    sendTransaction: ([wire]) => {
      const record = chain.send(b64.encode(wire as string) as Uint8Array);
      if (record.ok) return { result: record.signature };
      return {
        error: {
          code: -32002,
          message: `Transaction simulation failed: ${record.errText ?? "error"}`,
          data: {
            accounts: null,
            err: record.err ?? null,
            logs: record.logs,
            returnData: null,
            unitsConsumed: record.unitsConsumed,
          },
        },
      };
    },
  };

  const transport: RpcTransport = async <TResponse>({
    payload,
  }: Parameters<RpcTransport>[0]) => {
    const { id, method, params } = payload as {
      id: unknown;
      method: string;
      params: Params;
    };
    const handler = methods[method];
    const body = handler
      ? { jsonrpc: "2.0", id, ...handler(params ?? []) }
      : {
          jsonrpc: "2.0",
          id,
          error: {
            code: -32601,
            message: `Method not available in the in-browser chain: ${method}`,
          },
        };
    // Round-trip through JSON so integers become bigints, as kit expects from a real transport.
    return parseJsonWithBigInts(JSON.stringify(body)) as RpcResponse<TResponse>;
  };

  return createSolanaRpcFromTransport(transport);
}
