import { read, visible } from "../../../../lib/read.js";
import { publicStory, slug } from "../../../../lib/schemas.js";

export async function GET(request, { params }) {
  const result = slug.max(120).safeParse((await params).slug);
  if (!result.success) return Response.json({ error: "Invalid slug" }, { status: 400 });
  return read("stories", { ...visible, slug: result.data }, publicStory, true);
}
