// #region create
import {
  createClient,
  generateKeyPairSigner,
  lamports,
  unwrapOption,
} from "@solana/kit";
import { rpcAirdrop, solanaRpc } from "@solana/kit-plugin-rpc";
import { airdropPayer, payer } from "@solana/kit-plugin-signer";
import {
  fetchAddressLookupTable,
  findAddressLookupTablePda,
  getCreateLookupTableInstructionAsync,
} from "@solana-program/address-lookup-table";

const authority = await generateKeyPairSigner();

const client = await createClient()
  .use(payer(authority))
  .use(
    solanaRpc({
      rpcUrl: "http://localhost:8899",
      rpcSubscriptionsUrl: "ws://localhost:8900",
    }),
  )
  .use(rpcAirdrop())
  .use(airdropPayer(lamports(1_000_000_000n)));

// The table's address is derived from its authority and a recent slot. A
// finalized slot can't be skipped or rolled back before the transaction lands.
const recentSlot = await client.rpc.getSlot({ commitment: "finalized" }).send();
const [lookupTableAddress] = await findAddressLookupTablePda({
  authority: authority.address,
  recentSlot,
});

await client.sendTransaction([
  await getCreateLookupTableInstructionAsync({
    authority,
    payer: authority,
    recentSlot,
  }),
]);
console.log("Lookup table:", lookupTableAddress);
// #endregion create

// #region extend
import { getExtendLookupTableInstruction } from "@solana-program/address-lookup-table";

// Store accounts that don't sign and aren't invoked as programs.
const recipients = await Promise.all(
  Array.from(
    { length: 20 },
    async () => (await generateKeyPairSigner()).address,
  ),
);

await client.sendTransaction([
  getExtendLookupTableInstruction({
    address: lookupTableAddress,
    authority,
    payer: authority,
    addresses: recipients,
  }),
]);
// #endregion extend

// #region fetch
const lookupTable = await fetchAddressLookupTable(
  client.rpc,
  lookupTableAddress,
  { commitment: "confirmed" },
);
console.log("Authority:", unwrapOption(lookupTable.data.authority));
console.log("Last extended slot:", lookupTable.data.lastExtendedSlot);
// #endregion fetch

// #region list
lookupTable.data.addresses.forEach((address, index) => {
  console.log(index, address);
});
// #endregion list

// #region use
import {
  appendTransactionMessageInstructions,
  assertIsTransactionWithBlockhashLifetime,
  compressTransactionMessageUsingAddressLookupTables,
  createTransactionMessage,
  getSignatureFromTransaction,
  getTransactionEncoder,
  pipe,
  sendAndConfirmTransactionFactory,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signTransactionMessageWithSigners,
} from "@solana/kit";
import { getTransferSolInstruction } from "@solana-program/system";

// New addresses are usable from the slot after the one that added them.
while (
  (await client.rpc.getSlot({ commitment: "confirmed" }).send()) <=
  lookupTable.data.lastExtendedSlot
) {
  await new Promise((resolve) => setTimeout(resolve, 200));
}

const { value: latestBlockhash } = await client.rpc.getLatestBlockhash().send();

const message = pipe(
  createTransactionMessage({ version: 0 }),
  (m) => setTransactionMessageFeePayerSigner(authority, m),
  (m) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, m),
  (m) =>
    appendTransactionMessageInstructions(
      recipients.map((destination) =>
        getTransferSolInstruction({
          source: authority,
          destination,
          amount: lamports(1_000_000n),
        }),
      ),
      m,
    ),
);

// Replace every address found in the table with a 1-byte index.
const compressedMessage = compressTransactionMessageUsingAddressLookupTables(
  message,
  { [lookupTableAddress]: lookupTable.data.addresses },
);

const transaction = await signTransactionMessageWithSigners(compressedMessage);
assertIsTransactionWithBlockhashLifetime(transaction);

const uncompressed = await signTransactionMessageWithSigners(message);
const size = (tx: typeof transaction | typeof uncompressed) =>
  getTransactionEncoder().encode(tx).length;
console.log("Bytes without the table:", size(uncompressed));
console.log("Bytes with the table:", size(transaction));

await sendAndConfirmTransactionFactory({
  rpc: client.rpc,
  rpcSubscriptions: client.rpcSubscriptions,
})(transaction, { commitment: "confirmed" });

const signature = getSignatureFromTransaction(transaction);
console.log("Transaction Signature:", signature);
// #endregion use

// #region read
const confirmed = await client.rpc
  .getTransaction(signature, {
    commitment: "confirmed",
    encoding: "json",
    // 1 accepts legacy, v0, and v1. Omitting it fails on this v0 transaction.
    maxSupportedTransactionVersion: 1,
  })
  .send();

// `accountKeys` holds only the static addresses. The ones loaded from the table
// are in `meta.loadedAddresses`.
console.log("Static:", confirmed?.transaction.message.accountKeys.length);
console.log("Loaded:", confirmed?.meta?.loadedAddresses?.writable.length);
// #endregion read

// #region deactivate
import { getDeactivateLookupTableInstruction } from "@solana-program/address-lookup-table";

await client.sendTransaction([
  getDeactivateLookupTableInstruction({
    address: lookupTableAddress,
    authority,
  }),
]);
// #endregion deactivate

export { authority, client, lookupTableAddress };
