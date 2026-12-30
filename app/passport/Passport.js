"use client";

import Link from "next/link";
import { useLearning } from "../useLearning";

export default function Passport({ entries }) {
  const { learned } = useLearning();
  const saved = entries.filter(c => learned?.has(c.slug));
  return (
    <>
      <h1>Passport</h1>
      {!learned ? <p>Loading progress…</p> : (
        <p>{saved.length} of {entries.length} concepts learned in this browser.</p>
      )}
      {!saved.length && learned && <p><Link href="/">Open a story</Link> and answer a station question to get started.</p>}
      {saved.map(c => (
        <section key={c.slug}>
          <h2>{c.name}</h2>
          <p>{c.definition}</p>
          <ul>{c.stories.map(s => (
            <li key={s.slug}><Link href={"/story/" + s.slug}>{s.title}</Link></li>
          ))}</ul>
        </section>
      ))}
    </>
  );
}
