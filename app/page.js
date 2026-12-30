"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import styles from "./home.module.css";

function useRead(path) {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch(path, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(result => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [path, attempt]);

  const pending = failed ? (
    <p role="alert">
      Couldn’t load this section.{" "}
      <button onClick={() => { setFailed(false); retry(attempt + 1); }}>Try again</button>
    </p>
  ) : <p role="status">Loading…</p>;
  return [data, pending];
}

const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

export default function Home() {
  return <><Stories /><News /></>;
}

function News() {
  const [items, pending] = useRead("/api/news");
  return (
    <section className={styles.news} aria-labelledby="latest-news">
      <h2 id="latest-news">Latest news</h2>
      {!items ? pending : !items.length ? <p>No news yet.</p> : (
        <ul>
          {items.map(item => (
            <li key={item.url}>
              <a href={item.url}>{item.title}</a>
              <small>{item.sourceName}{item.kind === "hn" && " via Hacker News"} · {date.format(new Date(item.publishedAt))}</small>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Stories() {
  const [stories, pending] = useRead("/api/stories");
  const [selected, select] = useState(null);
  if (!stories) return pending;
  if (!stories.length) return <p role="status">No stories yet.</p>;
  const current = selected ?? stories[0].slug;

  return (
    <div className={styles.home}>
      <section>
        <h1>Stories</h1>
        {stories.map(story => (
          <button className={styles.story} key={story.slug} aria-pressed={current === story.slug}
            onClick={() => select(story.slug)}>
            <strong>{story.title}</strong>
            <small>{date.format(new Date(story.publishedAt))} · {story.status === "verified" ? "Verified" : "AI draft, not checked"}</small>
          </button>
        ))}
      </section>
      <section className={styles.preview} aria-live="polite" aria-label="Map preview">
        <Preview key={current} slug={current} />
      </section>
    </div>
  );
}

function Preview({ slug }) {
  const [story, pending] = useRead("/api/stories/" + slug);
  if (!story) return pending;
  const labels = new Map(story.nodes.map(node => [node.id, node.label]));
  return (
    <>
      <h2><Link href={`/story/${slug}`}>{story.title}</Link></h2>
      <p>{story.summary}</p>
      {story.sourceUrl && <a href={story.sourceUrl}>Read the source at {story.sourceName}</a>}
      <h3>Map preview · <Link href={`/story/${slug}`}>Open map</Link></h3>
      <div className={styles.map}>
        {["what", "how", "why", "stop"].map(column => (
          <div key={column} style={{ "--line": "var(--line-" + column + ")" }}>
            <strong>{column.toUpperCase()}</strong>
            {story.nodes.filter(node => node.column === column).map(node => (
              <p key={node.id}>{node.label}</p>
            ))}
          </div>
        ))}
      </div>
      {story.edges.map(edge => (
        <p key={edge.id}>
          {labels.get(edge.from)} <b>{edge.type}</b> {labels.get(edge.to)}
          <small> · {edge.evidence.kind === "source" ? "Source quote" : "AI guess"}</small>
        </p>
      ))}
    </>
  );
}
