import { getDb } from "./db.js";

export const visible = { status: { $in: ["draft", "verified"] } };

export async function read(collection, filter, schema, single = false) {
  try {
    const db = await getDb();
    const projection = { _id: 0 };
    for (const key of Object.keys(schema.shape)) projection[key] = 1;
    const records = db.collection(collection);
    if (single) {
      const row = await records.findOne(filter, { projection });
      if (!row) return Response.json({ error: "Story not found" }, { status: 404 });
      return Response.json(schema.parse(row));
    }
    const sort = collection === "stories" ? { publishedAt: -1, slug: 1 } : { slug: 1 };
    const rows = await records.find(filter, { projection, sort }).toArray();
    return Response.json(schema.array().parse(rows));
  } catch {
    return Response.json({ error: "Data unavailable" }, { status: 503 });
  }
}
