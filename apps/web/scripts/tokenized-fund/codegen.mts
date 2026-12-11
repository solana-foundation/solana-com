/**
 * Generates the @solana/kit clients for the two MMF programs from the Anchor
 * IDLs in ./idl (written by sync-programs.mts), then formats them with oxfmt.
 * The generated code is committed, so the web app builds without a Rust
 * toolchain; when a program changes, its IDL changes, the client is
 * regenerated, and any demo code that no longer matches fails
 * `pnpm check-types`.
 *
 * Run it with `pnpm tokenized-fund:codegen` from apps/web.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { rootNodeFromAnchor, type AnchorIdl } from "@codama/nodes-from-anchor";
import { renderVisitor } from "@codama/renderers-js";
import {
  createFromRoot,
  publicKeyValueNode,
  setInstructionAccountDefaultValuesVisitor,
} from "codama";

// The programs take `token_program` as a token interface, so the IDL does not
// pin it and Codama would default to legacy SPL Token. The MMF mint is
// Token-2022 only.
const TOKEN_2022 = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";

const TOOL = import.meta.dirname;
const APP = resolve(TOOL, "../..");

const PROGRAMS = [
  { idl: "idl/mmf_admin.json", out: "src/lib/mmf-demo/generated/mmf-admin" },
  {
    idl: "idl/mmf_transfer_hook.json",
    out: "src/lib/mmf-demo/generated/mmf-transfer-hook",
  },
];

for (const { idl, out } of PROGRAMS) {
  const anchorIdl = JSON.parse(
    readFileSync(resolve(TOOL, idl), "utf8"),
  ) as AnchorIdl;
  const codama = createFromRoot(rootNodeFromAnchor(anchorIdl));
  codama.update(
    setInstructionAccountDefaultValuesVisitor([
      {
        account: "tokenProgram",
        defaultValue: publicKeyValueNode(TOKEN_2022, "token2022"),
      },
    ]),
  );
  await codama.accept(
    renderVisitor(APP, {
      generatedFolder: out,
      kitImportStrategy: "rootOnly",
      syncPackageJson: false,
      deleteFolderBeforeRendering: true,
    }),
  );
  console.log(`generated ${out} from ${idl}`);
}

// The repo's formatter, so `oxfmt --check` passes on the generated code.
execFileSync("pnpm", ["exec", "oxfmt", ...PROGRAMS.map((p) => p.out)], {
  cwd: APP,
  stdio: "inherit",
});
