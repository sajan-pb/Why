"use client";

import Link from "next/link";
import { useLearning } from "../useLearning";
import Backdrop from "../Backdrop";
import Icon from "../Icon";
import styles from "./passport.module.css";

export default function Passport({ entries }) {
  const { learned } = useLearning();
  const saved = entries.filter(c => learned?.has(c.slug));
  return (
    <div className={styles.passport}>
      <header className="art">
        <Backdrop effect="rays"/>
        <h1>Passport</h1>
        {!learned ? <p className="state" role="status">Loading progress…</p> : (
          <div className={styles.count}>
            <p>{saved.length} of {entries.length} concepts learned in this browser.</p>
            <progress aria-label="Concepts learned" value={saved.length} max={entries.length || 1} />
          </div>
        )}
      </header>
      {!saved.length && learned && (
        <div className={styles.empty}>
          <Icon name="passport"/>
          <h2>No learned concepts yet</h2>
          <p>Answer a station question correctly to add its concept here.</p>
          <Link className="outline" href="/">Open a story <Icon name="arrow"/></Link>
        </div>
      )}
      {saved.map(c => (
        <section key={c.slug}>
          <div>
            <h2><Icon name="check"/>{c.name}</h2>
            <p>{c.definition}</p>
          </div>
          <ul>{c.stories.map(s => (
            <li key={s.slug}><Link href={"/story/" + s.slug}>{s.title} <Icon name="arrow"/></Link></li>
          ))}</ul>
        </section>
      ))}
    </div>
  );
}
