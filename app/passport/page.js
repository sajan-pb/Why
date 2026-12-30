import { read, visible } from "../../lib/read";
import { publicStory, conceptSchema } from "../../lib/schemas";
import Passport from "./Passport";

export const dynamic = "force-dynamic";

export default async function Page() {
  const stories = await read("stories", visible, publicStory.pick({ slug: true, title: true, nodes: true }));
  if (!stories.ok) return <p role="alert">Stories unavailable. Please reload.</p>;
  const index = new Map();
  for (const { slug, title, nodes } of await stories.json()) {
    for (const id of new Set(nodes.map(node => node.conceptSlug))) {
      if (!index.has(id)) index.set(id, []);
      index.get(id).push({ slug, title });
    }
  }
  const result = await read("concepts", { slug: { $in: [...index.keys()] } },
    conceptSchema.pick({ slug: true, name: true, definition: true }));
  if (!result.ok) return <p role="alert">Concepts unavailable. Please reload.</p>;
  const entries = (await result.json()).map(c => ({ ...c, stories: index.get(c.slug) }));
  return <Passport entries={entries} />;
}
