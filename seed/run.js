import { readFile } from "node:fs/promises";
import { getDb } from "../lib/db.js";
import { cases } from "./data.js";
import { fromFile, saveDraft } from "./save.js";

async function load(item) {
  const path = new URL("./sources/" + item.slug + ".txt", import.meta.url);
  const input = await readFile(path, "utf8").catch(error => {
    if (error.code === "ENOENT") return "";
    throw error;
  });
  const entry = fromFile(item, input);
  if (!entry) console.log(item.slug, "missing source, skipped");
  return entry;
}

async function seed() {
  const entries = (await Promise.all(cases.map(load))).filter(Boolean);
  const db = await getDb();
  const concepts = db.collection("concepts");
  const stories = db.collection("stories");
  await concepts.createIndex({ slug: 1 }, { unique: true });
  await stories.createIndex({ slug: 1 }, { unique: true });
  await stories.createIndex({ status: 1, publishedAt: -1 });
  await db.collection("news").createIndex({ url: 1 }, { unique: true });

  for (const entry of entries) {
    const result = await saveDraft(db, entry);
    console.log(entry.story.slug, result);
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
