import { hackerNews, cisa } from "./feeds.js";

export async function saveFeed(collection, load) {
  const rows = await load();
  const unique = new Map();
  for (const row of rows.sort((a, b) => b.publishedAt - a.publishedAt)) {
    if (!unique.has(row.url)) unique.set(row.url, row);
    if (unique.size === 40) break;
  }
  if (!unique.size) throw new Error("Empty feed");
  const result = await collection.bulkWrite([...unique.values()].map(item => ({
    updateOne: { filter: { url: item.url }, update: { $setOnInsert: item }, upsert: true },
  })), { ordered: false });
  return { ok: true, checked: unique.size, inserted: result.upsertedCount };
}

export async function ingest(collection, feeds = [hackerNews, cisa]) {
  await collection.createIndex({ url: 1 }, { unique: true });
  const results = await Promise.allSettled(feeds.map(load => saveFeed(collection, load)));
  const [hn, kev] = results.map(r => r.status === "fulfilled" ? r.value : { ok: false });
  return { hn, kev };
}
