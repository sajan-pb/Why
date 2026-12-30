import Icon from "../../Icon";
import Question from "./Question";
import { Defense } from "./Play";
import { useEffect, useRef } from "react";
import styles from "./map.module.css";

function StationDetails({ node, concept }) {
  return (
    <>
      <h2>{node.label}</h2>
      {node.column === "stop" && <Defense node={node} />}
      {concept && <Question key={concept.slug} concept={concept} />}
      <h3>Role in this story</h3>
      <p>{node.role}</p>
      {concept ? (
        <>
          <h3>Definition</h3><p>{concept.definition}</p>
          <h3>Why it exists</h3><p>{concept.whyItExists}</p>
          <h3>Real use</h3><p>{concept.realUse}</p>
          {concept.alternatives.length > 0 && (
            <>
              <h3>Alternatives</h3>
              <ul>{concept.alternatives.map(value => <li key={value}>{value}</li>)}</ul>
            </>
          )}
        </>
      ) : <p>Concept details unavailable.</p>}
    </>
  );
}

function LineDetails({ edge, story }) {
  const name = id => story.nodes.find(node => node.id === id).label;
  const sourced = edge.evidence.kind === "source" && edge.evidence.quote && story.sourceUrl;
  return (
    <>
      <h2>{name(edge.from)} → {name(edge.to)}</h2>
      <p>Type · <strong>{edge.type}</strong></p>
      <h3>Why linked</h3>
      <p>{edge.why}</p>
      {sourced ? (
        <>
          <h3>Source quote</h3>
          <blockquote>{edge.evidence.quote}</blockquote>
          <a href={story.sourceUrl}>Read the source at {story.sourceName}</a>
        </>
      ) : <strong>AI guess</strong>}
    </>
  );
}

export default function Details({ item, story, concepts, phone, close }) {
  const aside = useRef(null);
  useEffect(() => {
    if (!item || !aside.current) return;
    aside.current.scrollTop = 0;
    if (matchMedia("(width < 1120px)").matches) {
      aside.current.scrollIntoView({ block: "nearest" });
    }
  }, [item, phone]);

  const dialog = useRef(null);
  useEffect(() => {
    const sheet = dialog.current;
    if (!sheet) return;
    sheet.showModal();
    return () => sheet.close();
  }, [phone, item]);

  const body = item ? (
    <>
      <div className={styles.panelhead}>
        <span className="tag">{item.column ? "Station" : "Connection"}</span>
        <button type="button" onClick={close} aria-label="Close details"><Icon name="close"/></button>
      </div>
      <div key={item.id} className={styles.content}>
        {item.column
          ? <StationDetails node={item} concept={concepts.find(c => c.slug === item.conceptSlug)} />
          : <LineDetails edge={item} story={story} />}
      </div>
    </>
  ) : <div className={styles.idle}><Icon name="pointer"/><h2>Map details</h2><p>Select a station to explore a concept or a line to check its evidence.</p></div>;

  if (phone) return item && (
    <dialog ref={dialog} aria-label="Map details" onCancel={close} className={styles.panel}>
      {body}
    </dialog>
  );
  return <aside ref={aside} aria-live="polite" className={styles.panel}>{body}</aside>;
}
