import { z } from "zod";
import { conceptSchema, storySchema } from "../lib/schemas.js";

const webUrl = z.url({ protocol: /^https?$/ });

export function prepare(item, input = "") {
  const [first, ...lines] = input.split("\n");
  const body = lines.join("\n");
  const sourceUrl = input ? webUrl.parse(first.trim()) : null;
  if (sourceUrl && !body.trim()) throw new Error("Missing text for " + item.slug);

  const rows = [...item.attack, ...item.defenses];
  const concepts = rows.map(([slug, name, role, definition, whyItExists, realUse], i) => {
    const other = rows[(i + 1) % rows.length][3];
    return conceptSchema.parse({
      slug, name, definition, whyItExists, realUse, aliases: [], alternatives: [],
      question: {
        text: "Which description fits “" + name + "” in this story?",
        options: i % 2 ? [other, definition] : [definition, other],
        answer: definition, explain: role,
      },
    });
  });

  // Attack order is independent of display columns. Defenses always come last.
  const nodes = rows.map(([id, label, role], i) => {
    const column = i >= item.attack.length ? "stop" : i < 2 ? "why" : i < 4 ? "how" : "what";
    return { id, conceptSlug: id, column, label, role };
  });
  function edge(from, to, type, why, quote) {
    const evidence = quote && body.includes(quote)
      ? { kind: "source", quote }
      : { kind: "ai", quote: "" };
    return { id: from + "-to-" + to, from, to, type, why, evidence };
  }

  const edges = item.links.map(([a, b, quote]) =>
    edge(nodes[a].id, nodes[b].id, "causes", nodes[b].role, quote));
  for (const [id, , role, , , , target] of item.defenses) {
    edges.push(edge(id, target, "blocks", role));
  }
  const story = storySchema.parse({
    slug: item.slug, title: item.title, summary: item.summary, sourceName: item.sourceName,
    publishedAt: new Date(item.date), sourceUrl,
    sourceText: z.string().max(500000).parse(body), status: "draft", nodes, edges,
  });
  return { concepts, story };
}
