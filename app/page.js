"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Backdrop from "./Backdrop";
import Diagram from "./Diagram";
import Icon from "./Icon";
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
    <p className="state" role="alert">
      Couldn’t load this section.{" "}
      <button onClick={() => { setFailed(false); retry(attempt + 1); }}>Try again</button>
    </p>
  ) : <p className="state" role="status">Loading…</p>;
  return [data, pending];
}

const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

export default function Home() {
  return (
    <>
      <div className={styles.intro}>
        <h1 className="art"><Backdrop effect="ascii"/>Read a hack. <span>See how it happened.</span> <span>Break it yourself.</span></h1>
        <Link className="action" href="/story/binance-2026">Break the Binance hack <Icon name="arrow" /></Link>
      </div>
      <Stories />
      <News />
    </>
  );
}

function News() {
  const [items, pending] = useRead("/api/news");
  return (
    <section className={styles.news} aria-labelledby="latest-news">
      <h2 id="latest-news"><Icon name="news"/>Latest news</h2>
      {!items ? pending : !items.length ? <p className="state">No news yet.</p> : (
        <ul>
          {items.map(item => (
            <li key={item.url}>
              <a href={item.url}>{item.title}<Icon name="external"/></a>
              <small className="tag">{item.sourceName}{item.kind === "hn" && " via Hacker News"} · {date.format(new Date(item.publishedAt))}</small>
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
  if (!stories.length) return <p className="state" role="status">No stories yet.</p>;
  const current = selected ?? stories[0].slug;

  return (
    <div className={styles.home}>
      <section className={styles.list}>
        <h2><Icon name="stories"/>Stories <span className="tag">{String(stories.length).padStart(2, "0")}</span></h2>
        {stories.map((story, index) => (
          <button className={styles.story} key={story.slug} aria-pressed={current === story.slug}
            onClick={() => select(story.slug)}>
            <span className={styles.index} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <strong>{story.title}</strong>
            <Icon name="arrow"/>
            <small className="tag">{date.format(new Date(story.publishedAt))} · {story.status === "verified" ? "Verified" : "AI draft, not checked"}</small>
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
  return (
    <>
      <div className={styles.top}>
        <span className="tag"><Icon name="path"/> Map preview</span>
        <Link href={`/story/${slug}`}>Open map <Icon name="arrow" /></Link>
      </div>
      <div className={styles.copy}>
        <h2><Link href={`/story/${slug}`}>{story.title}</Link></h2>
        <p>{story.summary}</p>
      </div>
      <Diagram story={story} />
      <div className={styles.foot}>
        <span><i/>Source quote</span><span><i/>AI guess</span>
        {story.sourceUrl && <a href={story.sourceUrl}>{story.sourceName} <Icon name="external"/></a>}
      </div>
    </>
  );
}
