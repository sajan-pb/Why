import { z } from "zod";
import { read } from "../../../lib/read.js";
import { conceptSchema, slug } from "../../../lib/schemas.js";

const slugs = z.array(slug.max(120)).min(1).max(100);
const publicConcept = z.object(conceptSchema.shape);

export function GET(request) {
  const values = new URL(request.url).searchParams.getAll("slugs");
  const result = slugs.safeParse(values.length === 1 ? values[0].split(",") : []);
  if (!result.success) return Response.json({ error: "Invalid slugs" }, { status: 400 });
  return read("concepts", { slug: { $in: result.data } }, publicConcept);
}
