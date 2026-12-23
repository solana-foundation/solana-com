import { timingSafeEqual } from "node:crypto";
import { unstable_cache } from "next/cache";
import { getGrpcConfig, getGrpcSnapshot } from "@/lib/grpc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const responseHeaders = { "Cache-Control": "private, no-store" };

let refresh: Promise<string> | undefined;

const readSnapshot = unstable_cache(
  async () => {
    // Coalesce refreshes that reach the same function instance concurrently.
    refresh ??= loadSnapshot().finally(() => {
      refresh = undefined;
    });
    return refresh;
  },
  ["grpc-benchmark-snapshot-v1"],
  { revalidate: 60 },
);

async function loadSnapshot() {
  const config = getGrpcConfig();
  if (!config) throw new Error("Missing gRPC benchmark configuration");
  return JSON.stringify(await getGrpcSnapshot(config));
}

function matchesBearerKey(request: Request, key: string) {
  const token = /^Bearer ([^\s,]+)$/i.exec(
    request.headers.get("Authorization") ?? "",
  )?.[1];
  if (!token) return false;

  const supplied = Buffer.from(token);
  const expected = Buffer.from(key);
  return (
    supplied.length === expected.length && timingSafeEqual(supplied, expected)
  );
}

export async function GET(request: Request) {
  const key = process.env.GRPC_BENCHMARK_SNAPSHOT_API_KEY;
  if (!key) {
    return Response.json(
      { error: "snapshot_unavailable" },
      { status: 503, headers: responseHeaders },
    );
  }

  if (!matchesBearerKey(request, key)) {
    return Response.json(
      { error: "unauthorized" },
      {
        status: 401,
        headers: { ...responseHeaders, "WWW-Authenticate": "Bearer" },
      },
    );
  }

  try {
    return new Response(await readSnapshot(), {
      headers: { ...responseHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Failed to load gRPC benchmark snapshot", error);
    return Response.json(
      { error: "snapshot_unavailable" },
      { status: 503, headers: responseHeaders },
    );
  }
}
