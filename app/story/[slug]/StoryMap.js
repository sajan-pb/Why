"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { ReactFlow } from "@xyflow/react";
import "@xyflow/react/dist/base.css";
import { layout, route } from "./geometry";
import Station from "./Station";
import Line from "./Line";
import Icon from "../../Icon";
import Details from "./Details";
import styles from "./map.module.css";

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

  const close = useCallback(() => {
    setItem(null);
    trigger.current?.focus();
  }, []);

  useEffect(() => {
    if (!item) return;
    function dismiss(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    }
    document.addEventListener("keydown", dismiss, true);
    return () => document.removeEventListener("keydown", dismiss, true);
  }, [item, close]);

  const show = useCallback((event, value) => {
    trigger.current = event.currentTarget;
    trigger.current.focus({ preventScroll: true });
    setItem(value);
  }, []);

  return (
    <div className={styles.layout}>
      <div ref={frame} className={styles.frame}>
        <div className={styles.maphead}>
          <h2><Icon name="path"/>Attack map</h2>
          <span><i/>Source quote</span><span><i/>AI guess</span>
        </div>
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

  const { boxes, height, width: mapWidth } = layout(story, width, phone);
  const nodes = boxes.map(({ node, x, y, width, height, side, caption }) => ({
    id: node.id, type: "station", position: { x, y }, width, height, data: { ...node, side, caption },
    ...controls(node, (node.column === "stop" ? "Defense · " : "") + node.label),
  }));
  const edges = story.edges.map(edge => {
    const a = boxes.find(box => box.node.id === edge.from);
    const b = boxes.find(box => box.node.id === edge.to);
    const points = route(a, b);
    return {
      id: edge.id, type: "line", source: edge.from, target: edge.to,
      data: { points, column: a.node.column, to: edge.to, evidence: edge.evidence },
      ...controls(edge, [a.node.label, edge.type, b.node.label].join(" ")),
    };
  });

  function open(event, element) {
    const items = element.source ? story.edges : story.nodes;
    show(event, items.find(value => value.id === element.id));
  }

  return (
    <div className={styles.scroll}>
      <div style={{ width: mapWidth, height }}>
        <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
          onNodeClick={open} onEdgeClick={open} nodesDraggable={false} nodesConnectable={false}
          elementsSelectable={false} deleteKeyCode={null} autoPanOnNodeFocus={false}
          panOnDrag={false} zoomOnScroll={false} zoomOnPinch={false} zoomOnDoubleClick={false}
          preventScrolling={false} disableKeyboardA11y />
      </div>
    </div>
  );
});
