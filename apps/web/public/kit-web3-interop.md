# Kit ↔ web3.js Interop (boundary patterns)

## The rule

- New code: Kit types and Kit-first APIs.
- Legacy dependencies: isolate web3.js-shaped types behind an adapter boundary.

## Preferred bridge: @solana/web3.js v3

Use `@solana/web3.js` v3 (replaces the deprecated `@solana/web3-compat` package) when:

- A dependency expects `PublicKey`, `Keypair`, `Transaction`,
  `VersionedTransaction`, `Connection`, etc.
- You are migrating an existing web3.js codebase incrementally.

### Why this approach works

- `@solana/web3.js` v3 rebuilds the classic class-based API (`Connection`, `Keypair`, `Transaction`, `PublicKey`) as thin wrappers over Kit internals.
- It includes helper conversions to move between web3.js and Kit
  representations.

## Practical boundary layout

Keep these modules separate:

- `src/solana/kit/`:
- all Kit-first code: addresses, instruction builders, tx assembly, typed
  codecs, generated clients

- `src/solana/web3/`:
- adapters for legacy libs (Anchor TS client, older SDKs)
- conversions between `PublicKey` and Kit `Address`
- conversions between web3 `TransactionInstruction` and Kit instruction shapes
  (only at edges)

## Conversion helpers (examples)

Keep boundary conversion helpers isolated in `src/solana/web3/`, such as:

- `toAddress(...)`
- `toPublicKey(...)`
- `toWeb3Instruction(...)`
- `toKitSigner(...)`

## When you still need @solana/web3.js

Some legacy dependencies may still require classic `@solana/web3.js` classes outside Kit's native API. If that happens:

- keep `@solana/web3.js` as an explicit dependency
- isolate fallback usage to adapter modules only
- avoid letting `PublicKey` bleed into your core domain types

## Common mistakes to prevent

- Mixing `Address` and `PublicKey` throughout the app (causes type drift and
  confusion)
- Building transactions in one stack and signing in another without explicit
  conversion
- Passing web3.js `Connection` into Kit-native code (or vice versa) rather than
  using a single source of truth

## Decision checklist

If you're about to add web3.js:

1. Is there a Kit-native equivalent? Prefer Kit.
2. Is the only reason a legacy dependency? Isolate `@solana/web3.js` v3 at the boundary.
3. Can you generate a Kit-native client (Codama) instead? Prefer codegen.
