"use client";

import { createContext, useContext, useState } from "react";
import { stoppedSteps } from "../../../lib/chain";
import { useLearning } from "../../useLearning";
import styles from "./map.module.css";

export const PlayContext = createContext(null);

export function Defense({ node }) {
  const { enabled, toggle } = useContext(PlayContext);
  return (
    <label>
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
          <h2>Replay</h2>
          <button disabled={!index} onClick={() => move(index - 1)}>Back</button>
          <button disabled={index === steps.length - 1} onClick={() => move(index + 1)}>Next</button>
          <div aria-live="polite">
            <p>Step {index + 1} of {steps.length} · <strong>{current.label}</strong>
              {stopped.has(current.id) && " · Stopped in this model"}</p>
            <p>{current.role}</p>
          </div>
        </section>
        <section>
          <h2>Break the chain</h2>
          {story.nodes.filter(n => n.column === "stop").map(n => <Defense key={n.id} node={n} />)}
          <p role="status">In this model, {names.length
            ? "these steps stop — " + names.join(", ") + "."
            : "all attack steps are active."}</p>
          <small>Defense effects are inferred. Select a station to answer its question.</small>
        </section>
      </div>
      {children}
    </PlayContext.Provider>
  );
}
