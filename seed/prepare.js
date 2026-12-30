import { z } from "zod";
import { conceptSchema, storySchema } from "../lib/schemas.js";

const columns = ["what", "how", "why", "stop"];

export function prepare(item, input = "") {
  const [link, ...lines] = input.trim().split(/\r?\n/);
  const body = lines.join("\n").trim();
  if (link && (link.trim() !== item.url || !body)) {
    throw new Error("Expected the listed URL and article body in " + item.slug + ".txt");
  }

  const concepts = item.stations.map(([slug, name, , definition, whyItExists, realUse, text, answer, other], i) =>
    conceptSchema.parse({
      slug, name, definition, whyItExists, realUse, aliases: [], alternatives: [],
      question: { text, options: i % 2 ? [other, answer] : [answer, other], answer, explain: definition },
    }));

  const nodes = item.stations.map(([conceptSlug, label, role], i) => ({
    id: columns[i], column: columns[i], conceptSlug, label, role,
  }));
  function edge(from, to, type) {
    const id = from + "-" + to;
    const quote = id === (item.quoteEdge ?? "how-what") ? item.quote : "";
    return {
      id, from, to, type,
      why: nodes.find(node => node.id === from).role,
      evidence: { kind: "source", quote },
    };
  }

  const story = storySchema.parse({
    slug: item.slug, title: item.title, summary: item.summary, sourceName: item.sourceName,
    publishedAt: new Date(item.date), sourceUrl: link ? item.url : null,
    sourceText: z.string().max(500000).parse(body), status: "draft", nodes,
    edges: [edge("why", "how", "causes"), edge("how", "what", "causes"),
      edge("stop", "how", "blocks")],
  });
  return { concepts, story };
}
