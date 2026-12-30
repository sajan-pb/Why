"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { stoppedSteps } from "../../../lib/chain";
import { useLearning } from "../../useLearning";
import Icon from "../../Icon";
import styles from "./map.module.css";

export const PlayContext = createContext(null);

export function Defense({ node }) {
  const { enabled, toggle } = useContext(PlayContext);
  return (
    <label className={styles.switch}>
      <input type="checkbox" checked={enabled.includes(node.id)} onChange={() => toggle(node.id)} />
      {node.label}
    </label>
  );
}

export default function Play({ story, children }) {
  const learning = useLearning();
  const steps = story.nodes.filter(n => n.column !== "stop");
  const [index, move] = useState(0);
  const [enabled, setEnabled] = useState([]);
  const current = steps[index];
  const stopped = stoppedSteps(story, enabled);
  const names = steps.filter(n => stopped.has(n.id)).map(n => n.label);

  const reader = useRef(null);
  const previous = useRef(index);
  useEffect(() => {
    if (previous.current !== index) {
      reader.current.querySelector('[data-current="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
      previous.current = index;
    }
  }, [index]);

  function toggle(id) {
    setEnabled(ids => ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id]);
  }

  return (
    <PlayContext.Provider value={{ ...learning, current, enabled, stopped, toggle }}>
      <div ref={reader} className={styles.reader}>
        {children}
        <div className={styles.notes}>
          <p aria-live="polite"><strong>{current.label}</strong> · {current.role}</p>
          <p role="status">In this model, {names.length
            ? "these steps stop — " + names.join(", ") + "."
            : "all attack steps are active."} Defense effects are inferred.</p>
        </div>
      </div>
      <section className={styles.dock} aria-label="Replay and defenses">
        <div className={styles.controls}>
          <button disabled={!index} onClick={() => move(index - 1)}><Icon name="back"/>Back</button>
          <span className="tag" aria-live="polite">Step <strong className="display">{index + 1}</strong> of {steps.length}</span>
          <button disabled={index === steps.length - 1} onClick={() => move(index + 1)}>Next<Icon name="arrow"/></button>
        </div>
        <div className={styles.choices}>
          <Icon name="shield"/>
          {story.nodes.filter(n => n.column === "stop").map(n => <Defense key={n.id} node={n} />)}
        </div>
      </section>
    </PlayContext.Provider>
  );
}
