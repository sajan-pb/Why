"use client";

import { useState } from "react";
import Icon from "../../Icon";
import styles from "./map.module.css";

export default function HowTo() {
  const [closed, setClosed] = useState(false);
  if (closed) return null;
  return (
    <section className={styles.guide} aria-label="How to play">
      <h2>How to play</h2>
      <ol>
        <li>Replay the attack.</li>
        <li>Switch on a defense.</li>
        <li>Answer a station quiz.</li>
      </ol>
      <button aria-label="Close how to play" onClick={() => setClosed(true)}><Icon name="close"/></button>
    </section>
  );
}
