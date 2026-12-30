import { useContext, useId } from "react";
import { BaseEdge } from "@xyflow/react";
import { PlayContext } from "./Play";
import styles from "./line.module.css";

// Offset parallel strokes within the existing gutters without moving stations.
function displayPoints({ points, track, column }) {
  const [start, bend, turn, end] = points;
  if (track !== null) {
    const gap = bend[0] - start[0];
    const offset = (track - 1.5) * gap / 2;
    const x = start[0] + gap * (.4 + track * .36);
    return [[start[0], start[1] + offset], [x, bend[1] + offset],
      [x, turn[1] + offset], [end[0], end[1] + offset]];
  }
  if (column !== "stop" || points.length < 4 || start[0] !== bend[0]) return points;
  const shift = bend[1] - start[1];
  if (points.length === 4) {
    return [start, bend, [turn[0] + shift, turn[1]], [end[0] + shift, end[1]]];
  }
  const last = points.at(-1);
  const x = turn[0] + shift / 2;
  return [start, bend, [x, turn[1]], [x, end[1] + shift], [last[0], last[1] + shift]];
}

export default function Line({ data }) {
  const { column, evidence, to } = data;
  const points = displayPoints(data);
  const { stopped } = useContext(PlayContext);
  const mask = useId();
  const [x, y] = points.at(-1);
  const [px, py] = points.at(-2);
  const angle = Math.atan2(y - py, x - px) * 180 / Math.PI;
  const path = "M" + points.join(" L");
  const off = column !== "stop" && stopped.has(to);
  return (
    <g className={styles.line} data-ai={evidence.kind === "ai"} data-defense={column === "stop"}
      data-stopped={off} style={{ "--order": off ? [...stopped].indexOf(to) : 0 }}>
      <defs>
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width={Math.max(...points.map(p => p[0])) + 16} height={Math.max(...points.map(p => p[1])) + 16}>
          <path className={styles.reveal} d={path} pathLength="1" />
        </mask>
      </defs>
      <BaseEdge path={path} mask={`url(#${mask})`} interactionWidth={data.track === null ? 28 : 10} />
      <path className={styles.tip} transform={`translate(${x} ${y}) rotate(${angle})`} d="M0 0 L-10 -6 V6 Z" />
    </g>
  );
}
