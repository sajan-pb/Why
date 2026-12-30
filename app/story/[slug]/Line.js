import { useContext, useId } from "react";
import { BaseEdge } from "@xyflow/react";
import { PlayContext } from "./Play";
import styles from "./line.module.css";

export default function Line({ data }) {
  const { points, column, evidence, to } = data;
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
      <BaseEdge path={path} mask={`url(#${mask})`} interactionWidth={28} />
      <path className={styles.tip} transform={`translate(${x} ${y}) rotate(${angle})`} d="M0 0 L-10 -6 V6 Z" />
    </g>
  );
}
