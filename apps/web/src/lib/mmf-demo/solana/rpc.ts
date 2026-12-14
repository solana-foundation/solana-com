import type { Rpc, Signature, SolanaRpcApi } from "@solana/kit";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Poll getSignatureStatuses until confirmed or finalized, or the transaction errors. */
export async function confirmSignature(
  rpc: Rpc<SolanaRpcApi>,
  sig: Signature,
  timeoutMs = 45_000,
): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const { value } = await rpc.getSignatureStatuses([sig]).send();
    const st = value[0];
    if (st) {
      if (st.err)
        throw new Error(
          `Transaction failed: ${JSON.stringify(st.err, (_, v) => (typeof v === "bigint" ? v.toString() : v))}`,
        );
      if (
        st.confirmationStatus === "confirmed" ||
        st.confirmationStatus === "finalized"
      )
        return;
    }
    await sleep(400);
  }
  throw new Error(`Timed out confirming ${sig}`);
}
