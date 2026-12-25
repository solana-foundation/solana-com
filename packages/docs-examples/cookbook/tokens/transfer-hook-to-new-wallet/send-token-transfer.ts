// #region send
import {
  appendTransactionMessageInstructions,
  assertIsTransactionWithBlockhashLifetime,
  compileTransaction,
  createTransactionMessage,
  getBase64EncodedWireTransaction,
  getSignatureFromTransaction,
  pipe,
  sendAndConfirmTransactionFactory,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signTransactionMessageWithSigners,
  type Address,
  type Rpc,
  type RpcSubscriptions,
  type SolanaRpcApi,
  type SolanaRpcSubscriptionsApi,
  type TransactionSigner,
} from "@solana/kit";
import {
  findAssociatedTokenPda,
  getCreateAssociatedTokenIdempotentInstructionAsync,
  getTransferCheckedWithTransferHookInstructionAsync,
  TOKEN_2022_PROGRAM_ADDRESS,
} from "@solana-program/token-2022";

/**
 * Builds, simulates, and sends a Token-2022 transfer to a wallet, creating
 * the wallet's ATA if it doesn't exist yet and resolving transfer hook extra
 * accounts when the mint requires them.
 */
export async function sendTokenTransfer({
  rpc,
  rpcSubscriptions,
  source,
  mint,
  recipient,
  owner,
  feePayer,
  amount,
  decimals,
}: {
  rpc: Rpc<SolanaRpcApi>;
  rpcSubscriptions: RpcSubscriptions<SolanaRpcSubscriptionsApi>;
  source: Address;
  mint: Address;
  recipient: Address; // The wallet receiving the tokens.
  owner: TransactionSigner; // Authority over the source token account.
  feePayer: TransactionSigner; // Also pays rent if the ATA is created.
  amount: bigint;
  decimals: number;
}) {
  const [destination] = await findAssociatedTokenPda({
    mint,
    owner: recipient,
    tokenProgram: TOKEN_2022_PROGRAM_ADDRESS,
  });

  // 1. Create the recipient's ATA. Idempotent: a no-op if it already exists.
  const createDestination =
    await getCreateAssociatedTokenIdempotentInstructionAsync({
      payer: feePayer,
      owner: recipient,
      mint,
      tokenProgram: TOKEN_2022_PROGRAM_ADDRESS,
    });

  // 2. Build the transfer. When the mint has a transfer hook this fetches it,
  // resolves the ExtraAccountMetaList, and appends the accounts the hook's CPI
  // needs; when it doesn't, you get a plain transferChecked. `recipient` lets
  // hook seeds that read the destination resolve before the ATA exists. It
  // re-fetches the mint on every call, so don't cache the result across sends.
  const transfer = await getTransferCheckedWithTransferHookInstructionAsync(
    { rpc },
    { source, mint, destination, authority: owner, amount, decimals },
    { recipient },
  );

  const { value: latestBlockhash } = await rpc.getLatestBlockhash().send();
  const message = pipe(
    createTransactionMessage({ version: 0 }),
    (tx) => setTransactionMessageFeePayerSigner(feePayer, tx),
    (tx) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
    (tx) =>
      appendTransactionMessageInstructions([createDestination, transfer], tx),
  );

  // 3. Simulate before signing, so the user is never prompted to authorize a
  // transfer the hook would reject (an allowlist check, a paused mint, a stale
  // ExtraAccountMetaList). sigVerify: false runs it without signatures.
  const simulation = await rpc
    .simulateTransaction(
      getBase64EncodedWireTransaction(compileTransaction(message)),
      { encoding: "base64", sigVerify: false, replaceRecentBlockhash: true },
    )
    .send();
  if (simulation.value.err) {
    // The error can contain bigints, which JSON.stringify can't serialize.
    const err = JSON.stringify(simulation.value.err, (_, value) =>
      typeof value === "bigint" ? value.toString() : value,
    );
    throw new Error(
      `Transfer simulation failed: ${err}\n` +
        simulation.value.logs?.join("\n"),
    );
  }

  // 4. Sign only after a successful simulation, then send.
  const signedMessage = await signTransactionMessageWithSigners(message);
  assertIsTransactionWithBlockhashLifetime(signedMessage);
  await sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions })(
    signedMessage,
    { commitment: "confirmed" },
  );
  return getSignatureFromTransaction(signedMessage);
}
// #endregion send
