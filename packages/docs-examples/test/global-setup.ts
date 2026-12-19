import { spawnSync } from "node:child_process";
import { generateKeyPairSync } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import {
  createConnection,
  createServer,
  type Server,
  type Socket,
} from "node:net";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Surfnet } from "@solana/surfpool";

// SURFPOOL_RPC_PORT / SURFPOOL_WS_PORT move the proxies off the defaults
// (vitest.config.ts points RPC_URL at the same ports).
const RPC_PORT = Number(process.env.SURFPOOL_RPC_PORT ?? 8899);
const WS_PORT = Number(process.env.SURFPOOL_WS_PORT ?? 8900);

let surfnet: Surfnet | null = null;
let rpcProxy: Server | null = null;
let wsProxy: Server | null = null;

export async function setup(): Promise<void> {
  ensureCliKeypair();

  // Mainnet datasource so cookbook examples that look up real accounts
  // (USDC mint, Token Program, Metaplex Token Metadata, etc.) resolve via
  // surfpool's lazy account cloning.
  surfnet = Surfnet.startWithConfig({
    remoteRpcUrl:
      process.env.SURFPOOL_DATASOURCE_RPC_URL ??
      "https://api.mainnet-beta.solana.com",
    // The whole cookbook suite runs in parallel against this one instance, and
    // the embedded runtime shares the Node process with the test workers. At
    // surfpool's default slot time the block height climbs faster than a
    // loaded instance serves requests, so examples intermittently lose the
    // race against their blockhash's 150-block validity window. A longer slot
    // buys wall-clock headroom for every example to land.
    slotTimeMs: 1_200,
  });

  // The SDK binds dynamic ports. Examples in the cookbook hardcode 8899/8900
  // because that is what a reader would type. Proxy the canonical ports onto
  // the SDK's actual ports so example code runs as-shipped.
  installDevnetUsdcMint(surfnet);
  deployTransferHookExample(surfnet);

  const { host: rpcHost, port: rpcPort } = parseUrl(surfnet.rpcUrl);
  const { host: wsHost, port: wsPort } = parseUrl(surfnet.wsUrl);
  rpcProxy = await startProxy(RPC_PORT, rpcHost, rpcPort);
  wsProxy = await startProxy(WS_PORT, wsHost, wsPort);
}

export async function teardown(): Promise<void> {
  // Proxies first, so the surfnet sees no in-flight client sockets when it
  // shuts down.
  await Promise.all([closeServer(rpcProxy), closeServer(wsProxy)]);
  rpcProxy = null;
  wsProxy = null;
  surfnet?.stop();
  surfnet = null;
}

/**
 * Path examples (paths/**) show readers the devnet USDC mint. The surfnet uses
 * a mainnet datasource, so install the real devnet mint account from a
 * committed fixture: the code that runs is the code on the page.
 */
function installDevnetUsdcMint(net: Surfnet): void {
  const fixture = JSON.parse(
    readFileSync(
      new URL("./fixtures/devnet-usdc-mint.json", import.meta.url),
      "utf8",
    ),
  ) as { address: string; owner: string; lamports: number; dataBase64: string };
  net.setAccount(
    fixture.address,
    fixture.lamports,
    new Uint8Array(Buffer.from(fixture.dataBase64, "base64")),
    fixture.owner,
  );
}

/**
 * The SPL transfer hook example program (built without default features, from
 * solana-program/token-2022 clients/rust-legacy/tests/fixtures). It is not on
 * mainnet, so the transfer hook examples deploy it at its usual address.
 */
function deployTransferHookExample(net: Surfnet): void {
  net.deploy({
    programId: "TokenHookExampLe8smaVNrxTBezWTRbEwxwb1Zykrb",
    soPath: fileURLToPath(
      new URL("./fixtures/spl_transfer_hook_example.so", import.meta.url),
    ),
  });
}

function startProxy(
  listenPort: number,
  targetHost: string,
  targetPort: number,
): Promise<Server> {
  const server = createServer((client: Socket) => {
    const upstream = createConnection({ host: targetHost, port: targetPort });
    client.on("error", () => upstream.destroy());
    upstream.on("error", () => client.destroy());
    client.pipe(upstream).pipe(client);
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(listenPort, "127.0.0.1", () => {
      server.removeListener("error", reject);
      resolve(server);
    });
  });
}

function closeServer(server: Server | null): Promise<void> {
  if (!server) return Promise.resolve();
  return new Promise((resolve) => {
    server.close(() => resolve());
  });
}

function parseUrl(url: string): { host: string; port: number } {
  const u = new URL(url);
  return {
    host: u.hostname,
    port: Number(u.port),
  };
}

/**
 * Cookbook examples assume a Solana CLI keypair exists at the default path.
 * On a dev machine `solana-keygen new` would have set this up; in CI we shell
 * out to the same command so the file is written exactly the way a real user
 * would have produced it.
 */
function ensureCliKeypair(): void {
  const dir = join(homedir(), ".config", "solana");
  const path = join(dir, "id.json");
  if (existsSync(path)) return;

  mkdirSync(dir, { recursive: true });
  const result = spawnSync(
    "solana-keygen",
    ["new", "--no-bip39-passphrase", "--silent", "--outfile", path],
    { stdio: "ignore" },
  );
  if (result.status === 0) return;
  // No Solana CLI on PATH (e.g. a dev machine running only the TS suite):
  // write the same file format solana-keygen produces, a JSON array of the
  // 64-byte secret key (32-byte seed followed by the 32-byte public key).
  if (
    result.error &&
    (result.error as NodeJS.ErrnoException).code === "ENOENT"
  ) {
    const { privateKey, publicKey } = generateKeyPairSync("ed25519");
    const seed = privateKey
      .export({ format: "der", type: "pkcs8" })
      .subarray(-32);
    const pub = publicKey.export({ format: "der", type: "spki" }).subarray(-32);
    writeFileSync(path, JSON.stringify([...seed, ...pub]), { mode: 0o600 });
    return;
  }
  throw new Error(
    `failed to generate fixture keypair at ${path}. Install the Solana CLI: sh -c "$(curl -sSfL https://release.anza.xyz/stable/install)"`,
  );
}
