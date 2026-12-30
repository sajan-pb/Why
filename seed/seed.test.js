import { expect, test } from "vitest";
import { checkEvidence } from "../lib/evidence.js";
import { conceptSchema, newsSchema, storySchema } from "../lib/schemas.js";
import { cases } from "./data.js";
import { prepare } from "./prepare.js";

const ai = { kind: "ai", quote: "" };
const source = quote => ({ kind: "source", quote });

test("matches a substring across whitespace", () => {
  expect(checkEvidence("one\ntwo\t three four", source(" two   three "))).toEqual(source("two three"));
});
test.each(["", "   ", "Two", "two.", "missing"])("rejects unsupported quote %j", quote => {
  expect(checkEvidence("one two three", source(quote))).toEqual(ai);
});
test("does not promote an AI claim", () => {
  expect(checkEvidence("two", { kind: "ai", quote: "two" })).toEqual(ai);
});
test.each(cases)("seed $slug stays draft with or without a source", item => {
  const { story, concepts } = prepare(item);
  expect(story.status).toBe("draft");
  expect(story.edges.map(e => e.evidence)).toEqual([ai, ai, ai]);
  expect(story.nodes.map(n => n.conceptSlug)).toEqual(concepts.map(c => c.slug));
  const pasted = prepare(item, item.url + "\r\n\r\n" + item.quote).story;
  expect(pasted.status).toBe("draft");
  expect(pasted.edges.map(e => e.evidence)).toEqual(
    item.slug === "ronin-2022" ? [source(item.quote), ai, ai] : [ai, source(item.quote), ai]
  );
  expect(() => prepare(item, item.url)).toThrow();
  expect(() => prepare(item, "wrong\ntext")).toThrow();
});
test("rejects dangling edges, duplicate nodes and invalid quiz answers", () => {
  const { story, concepts } = prepare(cases[0]);
  expect(storySchema.safeParse({ ...story, nodes: story.nodes.slice(1) }).success).toBe(false);
  expect(storySchema.safeParse({ ...story, nodes: [...story.nodes, story.nodes[0]] }).success).toBe(false);
  concepts[0].question.answer = "invalid";
  expect(conceptSchema.safeParse(concepts[0]).success).toBe(false);
});
test("news accepts only web URLs", () => {
  const news = { url: cases[0].url, sourceName: "Chainalysis", title: "test", kind: "hn", publishedAt: new Date() };
  expect(newsSchema.safeParse(news).success).toBe(true);
  expect(newsSchema.safeParse({ ...news, url: "javascript:void(0)" }).success).toBe(false);
});

test("four distinct drafts include the requested Binance and Ronin sources", () => {
  expect(new Set(cases.map(item => item.slug)).size).toBe(4);
  expect(cases).toHaveLength(4);
  for (const [slug, url, date] of [
    ["binance-2026", "https://www.bleepingcomputer.com/news/security/binance-says-fake-job-interview-led-to-63-billion-crypto-heist/", "2026-11-03"],
    ["ronin-2022", "https://www.theblock.co/news/regulation/2022-07-06-how-a-fake-job-offer-took-down-the-worlds-most-popular-crypto-game-156038", "2022-07-06"],
  ]) {
    const item = cases.find(entry => entry.slug === slug);
    expect(item).toMatchObject({ url, date });
    const { story } = prepare(item, url + "\n\nunrelated text");
    expect(story.sourceUrl).toBe(url);
    expect(story.edges.every(e => e.evidence.kind === "ai")).toBe(true);
  }
});

test("Ronin uses The Block and requires the exact validator passage", () => {
  const item = cases.find(entry => entry.slug === "ronin-2022");
  const passage = "The attacker managed to leverage that access to penetrate Sky Mavis IT infrastructure and gain access to the validator nodes.";
  const read = body => prepare(item, item.url + "\n\n" + body).story;
  const story = read(passage);
  expect(story.sourceName).toBe("The Block");
  expect(story.edges.find(edge => edge.id === "why-how").evidence).toEqual(source(passage));
  expect(read(passage.slice(0, -1)).edges.every(edge => edge.evidence.kind === "ai")).toBe(true);
});
