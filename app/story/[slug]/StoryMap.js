"use client";

import { memo, useContext, useCallback, useEffect, useRef, useState } from "react";
import { ReactFlow, Handle, Position, BaseEdge } from "@xyflow/react";
import "@xyflow/react/dist/base.css";
import { layout, route } from "./geometry";
import { PlayContext } from "./Play";
import Details from "./Details";
import styles from "./map.module.css";

function Station({ data }) {
  const { learned, enabled, current, stopped } = useContext(PlayContext);
  const solid = learned?.has(data.conceptSlug);
  const active = current.id === data.id;
  const state = stopped.has(data.id) ? "Stopped" : enabled.includes(data.id) ? "On" : "";
  return (
    <div data-solid={solid} data-current={active} className={styles.station} style={{ "--line": "var(--line-" + data.column + ")" }}>
      <Handle type="target" position={Position.Left} style={{ visibility: "hidden" }} />
      <small>{data.column}{active && " · Now"}</small>
      <strong>{data.label}</strong>
      <span>{[state, solid && "Learned"].filter(Boolean).join(" · ")}</span>
      <Handle type="source" position={Position.Right} style={{ visibility: "hidden" }} />
    </div>
  );
}

function Line({ data }) {
  const { points, column, evidence } = data;
  const [x, y] = points.at(-1);
  const [px, py] = points.at(-2);
  const angle = Math.atan2(y - py, x - px) * 180 / Math.PI;
  return (
    <>
      <BaseEdge path={"M" + points.join(" L")} interactionWidth={30}
        style={{ stroke: "var(--line-" + column + ")", strokeWidth: 5,
          strokeLinecap: "round", strokeLinejoin: "round",
          strokeDasharray: evidence.kind === "ai" ? "6 9" : undefined }} />
      <path transform={`translate(${x} ${y}) rotate(${angle})`}
        d="M0 0 L-10 -7 V7 Z" fill="var(--ink)" />
    </>
  );
}

const nodeTypes = { station: Station };
const edgeTypes = { line: Line };

export default function StoryMap({ story, concepts }) {
  const [item, setItem] = useState(null);
  const [size, setSize] = useState(null);
  const frame = useRef(null);
  const trigger = useRef(null);

  useEffect(() => {
    const resize = new ResizeObserver(() => {
      const phone = matchMedia("(width < 760px)").matches;
      const width = Math.max(phone ? 230 : 680, frame.current.clientWidth);
      setSize(old => old?.phone === phone && old.width === width ? old : { phone, width });
    });
    resize.observe(frame.current);
    return () => resize.disconnect();
  }, []);

  function close() {
    setItem(null);
    trigger.current?.focus();
  }

  const show = useCallback((event, value) => {
    trigger.current = event.currentTarget;
    trigger.current.focus({ preventScroll: true });
    setItem(value);
  }, []);

  return (
    <div className={styles.layout} onKeyDown={event => { if (event.key === "Escape") close(); }}>
      <div ref={frame} className={styles.frame}>
        <p>Choose a station or line. Solid lines show source quotes. Dashed lines show AI guesses.</p>
        {size && <Canvas story={story} {...size} show={show} />}
      </div>
      <Details item={item} story={story} concepts={concepts} phone={size?.phone} close={close} />
    </div>
  );
}

const Canvas = memo(function Canvas({ story, width, phone, show }) {
  function controls(value, label) {
    return {
      ariaRole: "button", ariaLabel: label, focusable: true,
      domAttributes: {
        "aria-haspopup": phone ? "dialog" : undefined,
        "aria-describedby": undefined,
        onKeyDown(event) {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            show(event, value);
          }
        },
      },
    };
  }


  const { boxes, height } = layout(story.nodes, width, phone);
  const nodes = boxes.map(({ node, x, y, width, height }) => ({
    id: node.id, type: "station", position: { x, y }, width, height, data: node,
    ...controls(node, node.column + " · " + node.label),
  }));
  const edges = story.edges.map(edge => {
    const a = boxes.find(box => box.node.id === edge.from);
    const b = boxes.find(box => box.node.id === edge.to);
    return {
      id: edge.id, type: "line", source: edge.from, target: edge.to,
      data: { points: route(a, b, phone), column: a.node.column, evidence: edge.evidence },
      ...controls(edge, [a.node.label, edge.type, b.node.label].join(" ")),
    };
  });


  function open(event, element) {
    const items = element.source ? story.edges : story.nodes;
    show(event, items.find(value => value.id === element.id));
  }

  return (
    <div className={styles.scroll}>
      <div style={{ width, height }}>
        <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
          onNodeClick={open} onEdgeClick={open} nodesDraggable={false} nodesConnectable={false}
          elementsSelectable={false} deleteKeyCode={null} autoPanOnNodeFocus={false}
          panOnDrag={false} zoomOnScroll={false} zoomOnPinch={false} zoomOnDoubleClick={false}
          preventScrolling={false} disableKeyboardA11y />
      </div>
    </div>
  );
});
