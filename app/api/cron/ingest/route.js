import { timingSafeEqual } from "node:crypto";
import { getDb } from "../../../../lib/db.js";
import { ingest } from "../../../../lib/news/ingest.js";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  const received = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from("Bearer " + secret);
  if (!secret || received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const db = await getDb();
    const result = await ingest(db.collection("news"));
    return Response.json(result, { status: result.hn.ok || result.kev.ok ? 200 : 503 });
  } catch {
    return Response.json({ error: "Ingestion unavailable" }, { status: 503 });
  }
}
