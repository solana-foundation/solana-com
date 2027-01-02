import { authority, client, lookupTableAddress } from "./kit";

// #region close
import { getCloseLookupTableInstruction } from "@solana-program/address-lookup-table";

// Run this once the cool-down is over. Until then it fails with "Table cannot
// be closed until it's fully deactivated in N blocks".
const { context } = await client.sendTransaction([
  getCloseLookupTableInstruction({
    address: lookupTableAddress,
    authority,
    recipient: authority.address,
  }),
]);
console.log("Closed:", context.signature);
// #endregion close
