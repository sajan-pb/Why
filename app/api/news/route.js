import { getDb } from "../../../lib/db.js";
import { newsSchema } from "../../../lib/schemas.js";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDb();
    const rows = await db.collection("news").find({}, {
      projection: { _id: 0, url: 1, title: 1, sourceName: 1, publishedAt: 1, kind: 1 },
      sort: { publishedAt: -1, url: 1 }, limit: 15,
    }).toArray();
    return Response.json(newsSchema.array().parse(rows));
  } catch {
    return Response.json({ error: "News unavailable" }, { status: 503 });
  }
}
