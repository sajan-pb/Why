import { readFile } from "node:fs/promises";
import { getDb } from "../lib/db.js";
import { cases } from "./data.js";
import { prepare } from "./prepare.js";

async function load(item) {
  const path = new URL("./sources/" + item.slug + ".txt", import.meta.url);
  const input = await readFile(path, "utf8").catch(error => {
    if (error.code === "ENOENT") return "";
    throw error;
  });
  return prepare(item, input);
}

async function seed() {
  const entries = await Promise.all(cases.map(load));
  const db = await getDb();
  const concepts = db.collection("concepts");
  const stories = db.collection("stories");
  await concepts.createIndex({ slug: 1 }, { unique: true });
  await stories.createIndex({ slug: 1 }, { unique: true });
  await stories.createIndex({ status: 1, publishedAt: -1 });
  await db.collection("news").createIndex({ url: 1 }, { unique: true });

  for (const { concepts: lessons, story } of entries) {
    for (const lesson of lessons) {
      await concepts.updateOne({ slug: lesson.slug }, { $setOnInsert: lesson }, { upsert: true });
    }
    const { slug, sourceUrl, sourceText, edges } = story;
    await stories.updateOne({ slug }, { $setOnInsert: story }, { upsert: true });
    if (sourceText || slug === "ronin-2022") {
      const original = prepare(cases.find(item => item.slug === slug)).story;
      await stories.updateOne(
        { slug, status: "draft", sourceUrl: null, sourceText: "", edges: original.edges },
        { $set: { sourceUrl, sourceText, edges, sourceName: story.sourceName, publishedAt: story.publishedAt } },
      );
    }
    const saved = await stories.findOne({ slug }, { projection: { status: 1, "edges.evidence.kind": 1 } });
    console.log(slug, saved.status, saved.edges.map(e => e.evidence.kind).join(","));
  }

  for (const [collection, slugs] of [
    [stories, entries.map(entry => entry.story.slug)],
    [concepts, entries.flatMap(entry => entry.concepts.map(c => c.slug))],
  ]) {
    const count = await collection.countDocuments({ slug: { $in: slugs } });
    if (count !== slugs.length) throw new Error("Unexpected seed count");
    console.log(collection.collectionName, count);
  }
}

try {
  await seed();
} catch (error) {
  console.error("Seed failed:", error.name, error.code ?? "", "Check source files and Atlas configuration.");
  process.exitCode = 1;
} finally {
  await (await globalThis.whyConnectedClient)?.close();
}
