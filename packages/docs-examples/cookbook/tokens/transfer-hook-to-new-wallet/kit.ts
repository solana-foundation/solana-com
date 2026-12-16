import {
  address,
  createClient,
  createSolanaRpcSubscriptions,
  generateKeyPairSigner,
  lamports,
} from "@solana/kit";
import { rpcAirdrop, solanaRpc } from "@solana/kit-plugin-rpc";
import { airdropPayer, payer as kitPayer } from "@solana/kit-plugin-signer";
import { getCreateAccountInstruction } from "@solana-program/system";
import {
  TOKEN_2022_PROGRAM_ADDRESS,
  extension,
  fetchToken,
  findAssociatedTokenPda,
  findExtraAccountMetaListPda,
  getCreateAssociatedTokenIdempotentInstructionAsync,
  getDefaultInitializeExtraAccountMetaListInstructionAsync,
  getInitializeMintInstruction,
  getMintSize,
  getMintToInstruction,
  getPreInitializeInstructionsForMintExtensions,
} from "@solana-program/token-2022";
import { sendTokenTransfer } from "./send-token-transfer";

// The SPL transfer hook example program, which runs any extra accounts the
// mint's validation account lists.
const HOOK_PROGRAM = address("TokenHookExampLe8smaVNrxTBezWTRbEwxwb1Zykrb");
const DECIMALS = 2;

const payer = await generateKeyPairSigner();
const mint = await generateKeyPairSigner();
const recipient = await generateKeyPairSigner();

const client = await createClient()
  .use(kitPayer(payer))
  .use(
    solanaRpc({
      rpcUrl: "http://localhost:8899",
      rpcSubscriptionsUrl: "ws://localhost:8900",
    }),
  )
  .use(rpcAirdrop())
  .use(airdropPayer(lamports(1_000_000_000n)));

// A mint whose transfer hook is the example program.
const extensions = [
  extension("TransferHook", {
    authority: payer.address,
    programId: HOOK_PROGRAM,
  }),
];
const space = BigInt(getMintSize(extensions));
await client.sendTransaction([
  getCreateAccountInstruction({
    payer,
    newAccount: mint,
    lamports: await client.rpc.getMinimumBalanceForRentExemption(space).send(),
    space,
    programAddress: TOKEN_2022_PROGRAM_ADDRESS,
  }),
  ...getPreInitializeInstructionsForMintExtensions(mint.address, extensions),
  getInitializeMintInstruction({
    mint: mint.address,
    decimals: DECIMALS,
    mintAuthority: payer.address,
  }),
]);

// The hook requires one extra account: a PDA seeded by the destination token
// account's owner field (Execute account 2, bytes 32..64). Resolving it means
// reading the destination, which doesn't exist yet for a new wallet.
const [validationAccount] = await findExtraAccountMetaListPda(
  { mint: mint.address },
  { programAddress: HOOK_PROGRAM },
);
await client.airdrop(validationAccount, lamports(10_000_000n));
await client.sendTransaction([
  await getDefaultInitializeExtraAccountMetaListInstructionAsync({
    mint: mint.address,
    authority: payer,
    transferHookProgram: HOOK_PROGRAM,
    extraAccountMetas: [
      {
        config: {
          __kind: "ProgramPda",
          seeds: [
            {
              __kind: "AccountData",
              accountIndex: 2,
              dataIndex: 32,
              length: 32,
            },
          ],
        },
        isSigner: false,
        isWritable: false,
      },
    ],
  }),
]);

// Fund the sender's own token account.
const [source] = await findAssociatedTokenPda({
  mint: mint.address,
  owner: payer.address,
  tokenProgram: TOKEN_2022_PROGRAM_ADDRESS,
});
await client.sendTransaction([
  await getCreateAssociatedTokenIdempotentInstructionAsync({
    payer,
    owner: payer.address,
    mint: mint.address,
    tokenProgram: TOKEN_2022_PROGRAM_ADDRESS,
  }),
  getMintToInstruction({
    mint: mint.address,
    token: source,
    mintAuthority: payer,
    amount: 10_000n,
  }),
]);

const send = () =>
  sendTokenTransfer({
    rpc: client.rpc,
    rpcSubscriptions: createSolanaRpcSubscriptions("ws://localhost:8900"),
    source,
    mint: mint.address,
    recipient: recipient.address,
    owner: payer,
    feePayer: payer,
    amount: 2_500n,
    decimals: DECIMALS,
  });

// The first send goes to a wallet with no token account for this mint, so it
// creates the ATA. The second goes to the ATA the first one created.
console.log("New ATA:", await send());
console.log("Existing ATA:", await send());

const [destination] = await findAssociatedTokenPda({
  mint: mint.address,
  owner: recipient.address,
  tokenProgram: TOKEN_2022_PROGRAM_ADDRESS,
});
const { data } = await fetchToken(client.rpc, destination);
console.log("Recipient token account:", destination);
console.log("Recipient balance:", data.amount);
