// #region build
import type {
  Address,
  GetAccountInfoApi,
  Instruction,
  Rpc,
  TransactionSigner,
} from "@solana/kit";
import {
  findAssociatedTokenPda,
  getCreateAssociatedTokenIdempotentInstructionAsync,
  getTransferCheckedWithTransferHookInstructionAsync,
  TOKEN_2022_PROGRAM_ADDRESS,
} from "@solana-program/token-2022";

/**
 * Builds the instructions to send a Token-2022 token to a wallet, creating
 * the wallet's ATA first if it doesn't exist. Send both in one transaction.
 */
export async function buildTransferToWallet({
  rpc,
  source,
  mint,
  recipient,
  owner,
  payer,
  amount,
  decimals,
}: {
  rpc: Rpc<GetAccountInfoApi>;
  source: Address;
  mint: Address;
  recipient: Address; // The wallet receiving the tokens.
  owner: TransactionSigner; // Authority over the source token account.
  payer: TransactionSigner; // Pays rent if the ATA has to be created.
  amount: bigint;
  decimals: number;
}): Promise<Instruction[]> {
  const [destination] = await findAssociatedTokenPda({
    mint,
    owner: recipient,
    tokenProgram: TOKEN_2022_PROGRAM_ADDRESS,
  });

  const createDestination =
    await getCreateAssociatedTokenIdempotentInstructionAsync({
      payer,
      owner: recipient,
      mint,
      tokenProgram: TOKEN_2022_PROGRAM_ADDRESS,
    });

  const transfer = await getTransferCheckedWithTransferHookInstructionAsync(
    { rpc },
    { source, mint, destination, authority: owner, amount, decimals },
    { recipient },
  );

  return [createDestination, transfer];
}
// #endregion build
