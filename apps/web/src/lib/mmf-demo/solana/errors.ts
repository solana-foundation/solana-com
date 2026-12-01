import { PROGRAM_NAMES } from "../config";

export interface DecodedError {
  /** Error identifier, e.g. `RateLimitExceeded` or `AccountFrozen`. */
  name: string;
  /** What the program said. */
  message: string;
  /** Program that raised it, when the logs say. */
  program?: string;
}

// Token-2022 shares SPL Token's first error codes; 0x43 is MintPaused.
const TOKEN_ERRORS = [
  "NotRentExempt",
  "InsufficientFunds",
  "InvalidMint",
  "MintMismatch",
  "OwnerMismatch",
  "FixedSupply",
  "AlreadyInUse",
  "InvalidNumberOfProvidedSigners",
  "InvalidNumberOfRequiredSigners",
  "UninitializedState",
  "NativeNotSupported",
  "NonNativeHasBalance",
  "InvalidInstruction",
  "InvalidState",
  "Overflow",
  "AuthorityTypeNotSupported",
  "MintCannotFreeze",
  "AccountFrozen",
  "MintDecimalsMismatch",
  "NonNativeNotSupported",
];

const name = (id: string) =>
  PROGRAM_NAMES[id] ?? `${id.slice(0, 4)}…${id.slice(-4)}`;

/** Turns simulation logs into a named error. */
export function decodeError(
  logs: readonly string[],
  raw: string,
): DecodedError {
  const failedAt = logs.findIndex((l) => /^Program \w+ failed: /.test(l));
  const failed =
    failedAt >= 0 ? logs[failedAt].match(/^Program (\w+) failed: (.*)$/) : null;
  const program = failed ? name(failed[1]) : undefined;

  // Anchor programs log their error name and message.
  for (const l of logs) {
    const m = l.match(
      /Error Code: (\w+)\. Error Number: (\d+)\. Error Message: (.*?)\.?$/,
    );
    if (m) return { name: m[1], message: m[3], program };
  }

  // SPL-style programs log a message just before failing.
  let splMsg: string | undefined;
  for (let i = failedAt - 1; i >= 0; i--) {
    const m = logs[i].match(/^Program log: (?:Error: )?(.*)$/);
    if (m && !m[1].startsWith("Instruction:")) {
      splMsg = m[1];
      break;
    }
    if (/^Program \w+ (invoke|success)/.test(logs[i])) break;
  }
  if (splMsg && /paused/i.test(splMsg))
    return { name: "MintPaused", message: splMsg, program };
  if (splMsg && /frozen/i.test(splMsg))
    return { name: "AccountFrozen", message: splMsg, program };

  const source = failed?.[2] ?? raw;
  const custom = source.match(/custom program error: 0x([0-9a-f]+)/i);
  if (custom) {
    const code = parseInt(custom[1], 16);
    if (program === "Token-2022") {
      const tokenName = code === 0x43 ? "MintPaused" : TOKEN_ERRORS[code];
      if (tokenName)
        return { name: tokenName, message: splMsg ?? tokenName, program };
    }
    if (program === "ABL gate") {
      return {
        name: "GateRejected",
        message: splMsg ?? "The allow list does not include this wallet.",
        program,
      };
    }
    return {
      name: `Custom error 0x${custom[1]}`,
      message: splMsg ?? source,
      program,
    };
  }
  return { name: "TransactionFailed", message: splMsg ?? source, program };
}
