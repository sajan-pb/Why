import styles from "./map.module.css";
import Icon from "../../Icon";
import HowTo from "./HowTo";
import Play from "./Play";
import Link from "next/link";
import { notFound } from "next/navigation";
import { read, visible } from "../../../lib/read";
import { slug, publicStory, conceptSchema } from "../../../lib/schemas";
import StoryMap from "./StoryMap";

export const dynamic = "force-dynamic";

export default async function Page({ params }) {
  const id = slug.max(120).safeParse((await params).slug);
  if (!id.success) notFound();
  const response = await read("stories", { ...visible, slug: id.data }, publicStory, true);
  if (response.status === 404) notFound();
  if (!response.ok) return <p role="alert">Map unavailable. Please reload to try again.</p>;

  const story = await response.json();
  const ids = story.nodes.map(node => node.conceptSlug);
  const result = await read("concepts", { slug: { $in: ids } }, conceptSchema);
  if (!result.ok) return <p role="alert">Concepts unavailable. Please reload to try again.</p>;

  return (
    <>
      <div className={styles.title}>
        <div><Link href="/"><Icon name="back"/> All stories</Link>
          <span className="tag">{story.status === "verified" ? "Verified" : "AI draft, not checked"}</span>
        </div>
        <h1>{story.title}</h1>
        <p>{story.summary}</p>
      </div>
      <HowTo />
      <Play key={story.slug} story={story}>
        <StoryMap story={story} concepts={await result.json()} />
      </Play>
    </>
  );
}
