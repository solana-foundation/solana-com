/* global console, process */
import {
  buildRpcResearchQueue,
  validateRpcProviders,
} from "./rpc-research.mjs";

const options = {};
const args = process.argv.slice(2);
for (let index = 0; index < args.length; index += 1) {
  const arg = args[index];
  if (arg === "--") continue;
  if (arg === "--help") {
    console.log(`Usage: pnpm --filter @workspace/ecosystem-data rpc:research-queue [options]

--id <provider-id>           Return one canonical provider.
--stale-before <YYYY-MM-DD>  Return providers with older claims or no evidence.
--help                      Show this help.`);
    process.exit(0);
  }
  if (arg !== "--id" && arg !== "--stale-before") {
    throw new Error(`Unknown option: ${arg}`);
  }
  const value = args[++index];
  if (!value || value.startsWith("--"))
    throw new Error(`${arg} requires a value`);
  options[arg === "--id" ? "id" : "staleBefore"] = value;
}

const errors = validateRpcProviders();
if (errors.length) throw new Error(errors.join("\n"));
const providers = buildRpcResearchQueue(options);
console.log(
  JSON.stringify(
    { source: "src/rpc/provider-data.ts", count: providers.length, providers },
    null,
    2,
  ),
);
