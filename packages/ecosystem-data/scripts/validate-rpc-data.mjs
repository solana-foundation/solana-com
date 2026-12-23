/* global console, process */
import { validateRpcProviders } from "./rpc-research.mjs";

const errors = validateRpcProviders();
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log("RPC provider data is valid.");
}
