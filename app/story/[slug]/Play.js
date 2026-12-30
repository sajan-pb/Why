"use client";

import { createContext, useContext, useState } from "react";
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

  function toggle(id) {
    setEnabled(ids => ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id]);
  }

  return (
    <PlayContext.Provider value={{ ...learning, current, enabled, stopped, toggle }}>
      <div className={styles.play}>
        <section>
          <h2><Icon name="replay"/>Replay</h2>
          <div className={styles.controls}>
            <button disabled={!index} onClick={() => move(index - 1)}><Icon name="back"/>Back</button>
            <button disabled={index === steps.length - 1} onClick={() => move(index + 1)}>Next<Icon name="arrow"/></button>
          </div>
          <div aria-live="polite">
            <p><span className="display">{String(index + 1).padStart(2,"0")}</span> <span className="tag">of {steps.length}</span> · <strong>{current.label}</strong>
              {stopped.has(current.id) && " · Stopped in this model"}</p>
            <p>{current.role}</p>
          </div>
        </section>
        <section>
          <h2><Icon name="shield"/>Break the chain</h2>
          <div className={styles.choices}>{story.nodes.filter(n => n.column === "stop").map(n => <Defense key={n.id} node={n} />)}</div>
          <p role="status">In this model, {names.length
            ? "these steps stop — " + names.join(", ") + "."
            : "all attack steps are active."}</p>
          <small>Defense effects are inferred.</small>
        </section>
      </div>
      {children}
    </PlayContext.Provider>
  );
}
