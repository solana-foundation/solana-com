/** Key-facts table labels that get an explanation, by their exact text. */
const KEY_FACT_HINTS = {
  "Mainnet Adoption": "mainnetAdoption",
  "Expected Mainnet Activation Date": "expectedActivation",
} as const;

export type KeyFactHint = (typeof KEY_FACT_HINTS)[keyof typeof KEY_FACT_HINTS];

/**
 * The explanation key for a key-facts label, or null. Plain module, so the
 * server-rendered MDX table can call it before it renders the client tooltip.
 */
export function keyFactHint(label: string): KeyFactHint | null {
  return KEY_FACT_HINTS[label.trim() as keyof typeof KEY_FACT_HINTS] ?? null;
}
