import styles from "./diagram.module.css";
import Icon from "./Icon";

function DiagramView({ story, phone }) {
  const steps = story.nodes.filter(n => n.column !== "stop");
  const stops = story.nodes.filter(n => n.column === "stop");
  const positions = new Map();
  steps.forEach((n, i) => {
    const level = i === 2 || i === 3 ? 48 : 34;
    positions.set(n.id, phone ? [6, (i + .5) * 100 / steps.length] : [(i + .5) * 100 / steps.length, level]);
  });
  stops.forEach(n => {
    const block = story.edges.find(e => e.from === n.id && e.type === "blocks");
    const [x, y] = positions.get(block?.to) ?? [50, 50];
    positions.set(n.id, phone ? [61, y] : [x, 77]);
  });

  return (
    <div className={phone ? styles.phone : styles.wide} style={{ "--steps": steps.length }}>
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
        {story.edges.map(edge => {
          const [x, y] = positions.get(edge.from);
          const [u, v] = positions.get(edge.to);
          const defense = edge.type === "blocks";
          const jump = !defense && Math.abs(steps.findIndex(n => n.id === edge.from) - steps.findIndex(n => n.id === edge.to)) > 1;
          let d = phone ? `M${x} ${y} L${u} ${v}` : `M${x} ${y} C${(x+u)/2} ${y} ${(x+u)/2} ${v} ${u} ${v}`;
          if (jump) d = phone
            ? `M${x} ${y} C0 ${y} 0 ${v} ${u} ${v}`
            : `M${x} ${y} C${x} ${y+23} ${u} ${v+23} ${u} ${v}`;
          return <path key={edge.id} d={d} vectorEffect="non-scaling-stroke" data-defense={defense}
            data-ai={edge.evidence.kind === "ai"}><title>{edge.type}</title></path>;
        })}
      </svg>
      {story.nodes.map(node => {
        const [x,y] = positions.get(node.id);
        const defense = node.column === "stop";
        return (
          <div key={node.id} className={styles.point} data-defense={defense}
            style={{ left: x + "%", top: y + "%" }}>
            {defense && <Icon name="shield" />}
            <span>{node.label}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function Diagram({ story }) {
  return (
    <div className={styles.diagram}>
      <DiagramView story={story} />
      <DiagramView story={story} phone />
      <ul className={styles.accessible}>
        {story.edges.map(e => (
          <li key={e.id}>{story.nodes.find(n => n.id === e.from).label} {e.type} {story.nodes.find(n => n.id === e.to).label}
            {e.evidence.kind === "source" ? " · Source quote" : " · AI guess"}</li>
        ))}
      </ul>
    </div>
  );
}
