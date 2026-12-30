import { expect, test } from "vitest";
import { layout, route } from "./geometry";
import { cases } from "../../../seed/data";
import { prepare } from "../../../seed/prepare";

function check(story, width, phone) {
  const map = layout(story, width, phone);
  const { boxes } = map;
  expect(boxes).toHaveLength(story.nodes.length);
  for (const a of boxes) {
    expect(a.x).toBeGreaterThanOrEqual(0);
    expect(a.y).toBeGreaterThanOrEqual(0);
    expect(a.x + a.width).toBeLessThan(map.width);
    expect(a.y + a.height).toBeLessThan(map.height);
    for (const b of boxes) {
      if (a === b) continue;
      expect(Math.abs(a.x - b.x) >= a.width || Math.abs(a.y - b.y) >= a.height).toBe(true);
    }
  }
  for (const edge of story.edges) {
    const a = boxes.find(b => b.node.id === edge.from);
    const b = boxes.find(b => b.node.id === edge.to);
    if (edge.type === "blocks") {
      expect(phone ? a.x > b.x || a.y > b.y : a.x === b.x && a.y > b.y).toBe(true);
    } else {
      expect(phone ? b.y > a.y : b.x > a.x).toBe(true);
    }
    const path = route(a, b);
    for (const other of boxes.filter(c => c !== a && c !== b)) {
      for (let i = 1; i < path.length; i++) {
        const [x, y] = path[i - 1];
        const [u, v] = path[i];
        expect(Math.min(x,u) >= other.x + other.width || Math.max(x,u) <= other.x ||
          Math.min(y,v) >= other.y + other.height || Math.max(y,v) <= other.y).toBe(true);
      }
    }
  }
  return boxes.filter(b => b.node.column !== "stop");
}

test.each(cases)("reads $slug in attack order with aligned defenses", item => {
  const { story } = prepare(item);
  for (const phone of [false, true]) {
    const steps = check(story, phone ? 288 : 680, phone);
    const positions = steps.map(b => phone ? b.y : b.x);
    expect(positions).toEqual([...positions].sort((a,b) => a-b));
    if (story.slug === "ronin-2022") expect(positions[2]).toBe(positions[3]);
    else expect(new Set(steps.map(b => phone ? b.x : b.y)).size).toBe(1);
  }
});

test("long maps reserve space for all 12 stations", () => {
  const nodes = Array.from({ length: 12 }, (_, id) => ({ id, column: "how" }));
  const edges = nodes.slice(1).map(({ id }) => ({ from: id - 1, to: id }));
  check({ nodes, edges }, 817, false);
  check({ nodes, edges }, 336, true);
});
