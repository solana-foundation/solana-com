// Keystatic and the published MDX renderer share these IDs. Keep the former
// block descriptions here so editors can still see them in the block preview.
export const upgradeDiagramOptions = [
  {
    label: "where Alpenglow sits",
    value: "ag-block-lifecycle",
    description: "The life of a block, with the stages Alpenglow replaces",
  },
  {
    label: "candidate banks in one slot",
    value: "ag-banks-per-slot",
    description:
      "Why keying a buffer on the slot alone fuses several banks into one block",
  },
  {
    label: "bank_id across two connections",
    value: "ag-bank-id-across-connections",
    description:
      "Why bank_id cannot be compared between providers, and blockhash can",
  },
  {
    label: "commitment levels under Alpenglow",
    value: "ag-commitment-levels",
    description:
      "How confirmed and finalized converge, and the two paths to finality",
  },
  {
    label: "Votor votes and certificates",
    value: "ag-votor-certificates",
    description:
      "The three routes out of a proposed block and the certificate each produces",
  },
  {
    label: "fast leader handover",
    value: "flh-handover",
    description:
      "How a leader switches parents mid-window, leaving two banks in one slot",
  },
  {
    label: "account data copies vs direct mapping",
    value: "dm-copy-paths",
    description:
      "How account data reaches a program before and after direct mapping",
  },
  {
    label: "account data access before vs after direct mapping",
    value: "dm-account-access",
    description:
      "Which account data accesses used to go unnoticed and now fail",
  },
  {
    label: "durable nonce vs offline signer flow",
    value: "dn-signer-flow",
    description:
      "How signing and replay protection move from the runtime into a program",
  },
  {
    label: "programmatic signer vs Vector call stacks",
    value: "dn-call-stacks",
    description: "Where the authorized instructions run in each implementation",
  },
  {
    label: "RPC 2.0: data flow",
    value: "rpc-data-flow",
    description:
      "How chain data reaches Cloudbreak and Superbank in an operator deployment",
  },
  {
    label: "RPC 2.0: request routing",
    value: "rpc-request-routing",
    description:
      "Which service answers each JSON-RPC method before and after Agave v5.0",
  },
  {
    label: "loaded account bytes running total",
    value: "tx-account-bytes",
    description:
      "How an account created after estimation pushes the running total past the limit",
  },
  {
    label: "v1 simulation failure trace",
    value: "tx-simulation-trace",
    description:
      "Where an empty v1 config fails during simulation, and what comes back",
  },
  {
    label: "transaction wire layout",
    value: "tx-wire-layout",
    description: "Byte layout of legacy, v0 and v1 transactions compared",
  },
  {
    label: "v1 vs v2 transaction layout",
    value: "pq-tx-v2-layout",
    description:
      "Where v2 differs from v1, and one ML-DSA-44 signer to scale against the size limit",
  },
] as const;

export type UpgradeDiagramId = (typeof upgradeDiagramOptions)[number]["value"];
