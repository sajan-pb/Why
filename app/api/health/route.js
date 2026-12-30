import { getDb } from "../../../lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDb();
    await db.command({ ping: 1 }, { timeoutMS: 5000 });
    return Response.json({ db: "ok" });
  } catch {
    return Response.json({ db: "unavailable" }, { status: 503 });
  }
}
