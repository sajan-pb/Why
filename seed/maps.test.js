import { test, expect, vi } from "vitest";
import { cases } from "./data.js";
import { fromFile, saveDraft } from "./save.js";

const url = "https://www.theblock.co/news/regulation/2022-07-06-how-a-fake-job-offer-took-down-the-worlds-most-popular-crypto-game-156038";

test.each(cases)("$slug has ordered attacks and two independent defenses", item => {
  const input = url + "\r\n\r\n" + item.links.map(link => link[2]).join("\r\n");
  const { story, concepts } = fromFile(item, input);
  expect(story.status).toBe("draft");
  expect(story.sourceUrl).toBe(url);
  expect(story.nodes.length).toBeGreaterThanOrEqual(7);
  expect(story.nodes.length).toBeLessThanOrEqual(10);
  expect(story.nodes.map(n => n.id)).toEqual(concepts.map(c => c.slug));
  const attack = story.nodes.filter(n => n.column !== "stop").map(n => n.id);
  const stops = story.nodes.filter(n => n.column === "stop");
  expect(stops).toHaveLength(2);
  const depth = new Map([[attack[0], 1]]);
  for (const edge of story.edges.filter(e => e.type !== "blocks")) {
    expect(attack.indexOf(edge.from)).toBeLessThan(attack.indexOf(edge.to));
    expect(depth.has(edge.from)).toBe(true);
    depth.set(edge.to, Math.max(depth.get(edge.to) ?? 0, depth.get(edge.from) + 1));
    if (edge.to === "ronin-loss") {
      expect(edge.evidence).toEqual({ kind: "ai", quote: "" });
    } else {
      expect(edge.evidence.kind).toBe("source");
      expect(input).toContain(edge.evidence.quote);
    }
  }
  expect(depth.size).toBe(attack.length);
  expect(depth.get(attack.at(-1))).toBeGreaterThanOrEqual(4);
  for (const stop of stops) {
    const block = story.edges.find(e => e.from === stop.id);
    expect(block).toMatchObject({ type: "blocks", evidence: { kind: "ai", quote: "" } });
    expect(attack).toContain(block.to);
  }
});

test("missing files skip the seed and quote matching never joins text", () => {
  const item = cases[0];
  expect(fromFile(item, undefined)).toBeNull();
  expect(fromFile(item, "  ")).toBeNull();
  expect(() => fromFile(item, url)).toThrow();
  expect(() => fromFile(item, "javascript:void(0)\ntext")).toThrow();
  const split = item.links[0][2].replace(" ", "\n");
  const result = fromFile(item, url + "\n" + split);
  expect(result.story.edges.every(e => e.evidence.kind === "ai" && !e.evidence.quote)).toBe(true);
});

const entry = fromFile(cases[3], url + "\n" + cases[3].links[0][2]);
function database(status) {
  const stories = {
    findOne: vi.fn(async () => status ? { status } : null),
    updateOne: vi.fn(async () => ({ matchedCount: 1, upsertedCount: 1 })),
  };
  const concepts = { updateOne: vi.fn() };
  return { stories, concepts, collection: name => name === "stories" ? stories : concepts };
}

test.each(["verified", "hidden"])("preserves %s stories", async status => {
  const db = database(status);
  expect(await saveDraft(db, entry)).toBe("protected");
  expect(db.stories.updateOne).not.toHaveBeenCalled();
  expect(db.concepts.updateOne).not.toHaveBeenCalled();
});

test("a concurrent verification prevents the draft update", async () => {
  const db = database("draft");
  db.stories.updateOne.mockResolvedValue({ matchedCount: 0 });
  expect(await saveDraft(db, entry)).toBe("protected");
  expect(db.stories.updateOne).toHaveBeenCalledWith(
    { slug: entry.story.slug, status: "draft" }, { $set: entry.story });
});

test("new stories use insert-only writes keyed by slug", async () => {
  const db = database(null);
  await saveDraft(db, entry);
  expect(db.stories.updateOne).toHaveBeenCalledWith(
    { slug: entry.story.slug }, { $setOnInsert: entry.story }, { upsert: true });
});

test("Bybit needs the full approval-to-transfer sentence", () => {
  const item = cases.find(c => c.slug === "bybit-2025");
  const sentence = item.links.at(-1)[2];
  expect(sentence).toMatch(/^During what appeared .*signed the malicious transaction, enabling .*under their control\.$/);
  const evidence = body => fromFile(item, url + "\n" + body).story.edges.find(e => e.to === "ether-loss").evidence;
  expect(evidence(sentence)).toEqual({ kind: "source", quote: sentence });
  expect(evidence(sentence.slice(1))).toEqual({ kind: "ai", quote: "" });
});

test.each(cases)("$slug has a distinct question per concept and default any inputs", item => {
  const { concepts, story } = fromFile(item, url + "\ntext");
  expect(new Set(concepts.map(c => c.question.text)).size).toBe(concepts.length);
  for (const c of concepts) {
    expect(c.question.options).toContain(c.question.answer);
    const { text, answer, options, explain } = c.question;
    expect(options).toHaveLength(3);
    expect(explain).not.toMatch(/\n/);
    const words = value => value.toLowerCase().match(/[a-z0-9]+/g);
    const excluded = new Set(words(text + " " + c.name));
    expect(words(answer).filter(word => excluded.has(word)), c.slug).toEqual([]);
  }
  for (const n of story.nodes) expect(n.needs).toBe(n.id === "ronin-loss" ? "all" : "any");
});

test("answer positions and lengths vary across the 29 scenarios", () => {
  const questions = cases.flatMap(item => fromFile(item, url + "\ntext").concepts.map(c => c.question));
  expect(new Set(questions.map(q => q.text)).size).toBe(29);
  expect(new Set(questions.map(q => q.options.indexOf(q.answer))).size).toBe(3);
  expect(questions.some(q => q.options.some(option => option.length > q.answer.length))).toBe(true);
});
