// #region verify
import { createClient, generateKeyPairSigner, lamports } from "@solana/kit";
import { rpcAirdrop, solanaRpc } from "@solana/kit-plugin-rpc";
import { airdropPayer, payer } from "@solana/kit-plugin-signer";
import {
  closeContextStateProof,
  fetchProofContextState,
  ProofType,
  verifyPubkeyValidity,
} from "@solana-program/zk-elgamal-proof";
import { ElGamalKeypair, PubkeyValidityProofData } from "@solana/zk-sdk";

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

// Generate the proof offchain. It needs the ElGamal secret key.
const elgamalKeypair = new ElGamalKeypair();
const proof = new PubkeyValidityProofData(elgamalKeypair);

// Returns two instructions: CreateAccount, then VerifyPubkeyValidity. Keep them
// in one transaction so nobody else can initialize the new account.
const contextAccount = await generateKeyPairSigner();
const verifyInstructions = await verifyPubkeyValidity({
  rpc: client.rpc,
  payer: authority,
  proofData: proof.toBytes(),
  contextState: { contextAccount, authority: authority.address },
});
const verified = await client.sendTransaction(verifyInstructions);
console.log("Verified:", verified.context.signature);
// #endregion verify

// #region read
const context = await fetchProofContextState(
  client.rpc,
  contextAccount.address,
  { commitment: "confirmed" },
);
console.log("Proof type:", ProofType[context.data.proofType]);
console.log("Close authority:", context.data.contextStateAuthority);
console.log("Rent held (lamports):", context.lamports);
// #endregion read

// #region close
const closed = await client.sendTransaction([
  closeContextStateProof({
    contextState: contextAccount.address,
    authority,
    destination: authority.address,
  }),
]);
console.log("Closed:", closed.context.signature);
// #endregion close

export { client, contextAccount };
