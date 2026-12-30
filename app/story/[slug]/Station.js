import { useContext } from "react";
import { Handle, Position } from "@xyflow/react";
import { PlayContext } from "./Play";
import styles from "./station.module.css";

export default function Station({ data }) {
  const { learned, enabled, current, stopped } = useContext(PlayContext);
  const solid = learned?.has(data.conceptSlug);
  const active = current.id === data.id;
  const off = stopped.has(data.id);
  const state = off ? "Stopped" : enabled.includes(data.id) ? "On" : "";
  return (
    <div data-solid={solid} data-current={active} data-stopped={off}
      data-defense={data.column === "stop"} className={styles.station}
      style={{ "--caption": data.caption + "px", "--order": off ? [...stopped].indexOf(data.id) : 0 }}>
      <Handle type="target" position={Position.Left} style={{ visibility: "hidden" }} />
      <i aria-hidden="true"/>
      <div data-side={data.side}>
        <strong>{data.label}</strong>
        <span>{[active && "Now", state, solid && "Learned"].filter(Boolean).join(" · ")}</span>
      </div>
      <Handle type="source" position={Position.Right} style={{ visibility: "hidden" }} />
    </div>
  );
}
