import assert from "node:assert/strict";
import { test } from "node:test";
import { execFileSync } from "node:child_process";
import { execPath } from "node:process";
import { fileURLToPath } from "node:url";
import {
  buildRpcResearchQueue,
  validateRpcProviders,
} from "./rpc-research.mjs";

const claim = (checkedOn) => ({
  sourceUrl: "https://example.com/docs/solana",
  checkedOn,
});
const providers = [
  {
    id: "mixed",
    name: "Mixed dates",
    url: "https://example.com/solana",
    features: { grpc: claim("2026-01-01"), free: claim("2026-12-03") },
  },
  { id: "unknown", name: "Unknown", url: "https://example.com", features: {} },
];

test("canonical RPC data passes the same validation used by the research CLI", () => {
  assert.deepEqual(validateRpcProviders(), []);
});

test("rejects duplicate identities and malformed affirmative evidence", () => {
  const errors = validateRpcProviders([
    ...providers,
    {
      ...providers[0],
      url: "https://user:secret@example.com",
      features: {
        grpc: { sourceUrl: "http://example.com", checkedOn: "2026-02-30" },
        unrecognized: claim("2026-01-01"),
      },
    },
  ]);
  assert.ok(errors.some((error) => error.includes("Duplicate provider ID")));
  assert.ok(errors.some((error) => error.includes("Duplicate provider name")));
  assert.ok(errors.some((error) => error.includes("product URL")));
  assert.ok(errors.some((error) => error.includes("evidence URL")));
  assert.ok(errors.some((error) => error.includes("checkedOn")));
  assert.ok(errors.some((error) => error.includes("unknown feature")));
});

test("stale research includes any older claim and providers with no evidence", () => {
  const queue = buildRpcResearchQueue({ staleBefore: "2026-06-01" }, providers);
  assert.deepEqual(
    queue.map(({ id }) => id),
    ["mixed", "unknown"],
  );
  assert.deepEqual(queue[0].staleFeatures, ["grpc"]);
  assert.ok(queue[0].missingFeatures.includes("websocket"));
  assert.ok(!queue[0].missingFeatures.includes("grpc"));
  assert.equal(providers[0].staleFeatures, undefined);
  assert.deepEqual(
    buildRpcResearchQueue(
      { staleBefore: "2027-01-01", id: "mixed" },
      providers,
    )[0].staleFeatures,
    ["grpc", "free"],
  );
  assert.deepEqual(
    buildRpcResearchQueue(
      { staleBefore: "2026-01-01", id: "mixed" },
      providers,
    ),
    [],
  );
});

test("rejects unknown providers and invalid calendar dates", () => {
  assert.throws(
    () => buildRpcResearchQueue({ id: "missing" }, providers),
    /Unknown/,
  );
  assert.throws(
    () => buildRpcResearchQueue({ staleBefore: "2026-02-30" }, providers),
    /valid YYYY-MM-DD/,
  );
});

test("research CLI reads the canonical registry without app tooling", () => {
  const output = execFileSync(
    execPath,
    [
      fileURLToPath(new URL("./build-rpc-research-queue.mjs", import.meta.url)),
      "--",
      "--id",
      "chainflow",
    ],
    { encoding: "utf8" },
  );
  const queue = JSON.parse(output);
  assert.equal(queue.source, "src/rpc/provider-data.ts");
  assert.equal(queue.count, 1);
  assert.equal(queue.providers[0].id, "chainflow");
  assert.equal(queue.providers[0].missingFeatures.length, 9);
});
