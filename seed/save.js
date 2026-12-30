import { prepare } from "./prepare.js";

export function fromFile(item, input) {
  if (!input?.trim()) return null;
  return prepare(item, input);
}

export async function saveDraft(db, { concepts, story }) {
  const stories = db.collection("stories");
  const { slug } = story;
  const existing = await stories.findOne({ slug }, { projection: { status: 1 } });
  if (existing && existing.status !== "draft") return "protected";

  for (const lesson of concepts) {
    const { question, ...fields } = lesson;
    await db.collection("concepts").updateOne(
      { slug: lesson.slug }, { $setOnInsert: fields, $set: { question } }, { upsert: true });
  }
  // A concurrent review must win even if it happens after the initial read.
  if (existing) {
    const result = await stories.updateOne({ slug, status: "draft" }, { $set: story });
    return result.matchedCount ? "updated" : "protected";
  }
  const result = await stories.updateOne({ slug }, { $setOnInsert: story }, { upsert: true });
  return result.upsertedCount ? "created" : "skipped";
}
