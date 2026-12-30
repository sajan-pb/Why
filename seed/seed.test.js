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
test("rejects dangling edges, duplicate nodes and invalid quiz answers", () => {
  const { story, concepts } = prepare(cases[0]);
  expect(storySchema.safeParse({ ...story, nodes: story.nodes.slice(1) }).success).toBe(false);
  expect(storySchema.safeParse({ ...story, nodes: [...story.nodes, story.nodes[0]] }).success).toBe(false);
  concepts[0].question.answer = "invalid";
  expect(conceptSchema.safeParse(concepts[0]).success).toBe(false);
});
test("news accepts only web URLs", () => {
  const news = { url: "https://www.chainalysis.com/blog/bybit-exchange-hack-february-2025-crypto-security-dprk/", sourceName: "Chainalysis", title: "test", kind: "hn", publishedAt: new Date() };
  expect(newsSchema.safeParse(news).success).toBe(true);
  expect(newsSchema.safeParse({ ...news, url: "javascript:void(0)" }).success).toBe(false);
});
