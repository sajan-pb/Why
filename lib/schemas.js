import { z } from "zod";
import { checkEvidence } from "./evidence.js";

const text = z.string().trim().min(1);
export const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const url = z.url({ protocol: /^https?$/ });
const unique = values => new Set(values).size === values.length;

export const conceptSchema = z.strictObject({
  slug, name: text, aliases: z.array(text), definition: text,
  whyItExists: text, realUse: text, alternatives: z.array(text),
  question: z.strictObject({
    text, options: z.array(text).min(2).refine(unique), answer: text, explain: text,
  }).refine(q => q.options.includes(q.answer), "Answer must match an option"),
});

export const newsSchema = z.strictObject({
  url, title: text, sourceName: text, publishedAt: z.date(),
  kind: z.enum(["hn", "kev"]), storySlug: slug.optional(),
});

export const nodeSchema = z.strictObject({
  id: slug, conceptSlug: slug, needs: z.enum(["any", "all"]).default("any"), column: z.enum(["what", "how", "why", "stop"]),
  label: text, role: text,
});

export const edgeSchema = z.strictObject({
  id: slug, from: slug, to: slug, type: z.enum(["causes", "uses", "requires", "blocks"]),
  why: text, evidence: z.strictObject({ kind: z.enum(["source", "ai"]), quote: z.string() }),
});

export const storySummary = z.object({
  slug, title: text, summary: text, sourceName: text, sourceUrl: url.nullable(),
  publishedAt: z.date(), status: z.enum(["draft", "verified"]),
});

export const publicStory = storySummary.extend({
  nodes: z.array(nodeSchema).min(1), edges: z.array(edgeSchema),
});

export const storySchema = z.strictObject({
  ...publicStory.shape,
  sourceText: z.string(), status: z.enum(["draft", "verified", "hidden"]),
}).refine(story => story.sourceUrl || (!story.sourceText && story.status !== "verified"),
  "Source text and verified stories require a URL")
  .refine(({ nodes, edges }) => {
    const ids = nodes.map(n => n.id);
    return unique(ids) && unique(edges.map(e => e.id)) &&
      edges.every(e => e.from !== e.to && ids.includes(e.from) && ids.includes(e.to));
  }, "Invalid graph IDs or endpoints")
  .transform(story => ({
    ...story,
    edges: story.edges.map(edge => ({
      ...edge, evidence: checkEvidence(story.sourceText, edge.evidence),
    })),
  }));
