import { useContext, useState } from "react";
import { PlayContext } from "./Play";
import styles from "./map.module.css";

export default function Question({ concept }) {
  const { learned, learn, unsaved } = useContext(PlayContext);
  const [wrong, setWrong] = useState(false);
  const { question, slug } = concept;
  const done = learned?.has(slug);

  return (
    <section className={styles.question}>
      <h3>Prove it</h3>
      <p>{question.text}</p>
      {!done && question.options.map(option => (
        <button key={option} onClick={() => {
          if (option === question.answer) learn(slug);
          else setWrong(true);
        }}>{option}</button>
      ))}
      <div role="status">
        {done ? <p><strong>Correct · Learned</strong> — {question.answer}</p>
          : wrong && <p>Try again. Check the definition below.</p>}
        {(done || wrong) && <p>{question.explain}</p>}
        {done && unsaved && <p>Browser storage unavailable. Progress may be lost on reload.</p>}
      </div>
    </section>
  );
}
