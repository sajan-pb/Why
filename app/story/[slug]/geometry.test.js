import { expect, test } from "vitest";
import { layout, route } from "./geometry";
import { cases } from "../../../seed/data";
import { prepare } from "../../../seed/prepare";

function crosses(box, [x, y], [u, v]) {
  return Math.min(x, u) < box.x + box.width && Math.max(x, u) > box.x &&
    Math.min(y, v) < box.y + box.height && Math.max(y, v) > box.y;
}

function check(nodes, width, phone) {
  const { boxes, height } = layout(nodes, width, phone);
  expect(boxes).toHaveLength(nodes.length);
  for (const a of boxes) {
    expect(a.x + a.width).toBeLessThan(width);
    expect(a.y + a.height).toBeLessThan(height);
    for (const b of boxes) {
      if (a === b) continue;
      expect(Math.abs(a.x - b.x) >= a.width || Math.abs(a.y - b.y) >= a.height).toBe(true);
      const path = route(a, b, phone);
      const collision = path.slice(1).some((point, i) =>
        boxes.some(box => crosses(box, path[i], point)));
      expect(collision).toBe(false);
    }
  }
}

test.each(cases)("routes all $slug connections outside stations", item => {
  const { story } = prepare(item);
  check(story.nodes, 680, false);
  check(story.nodes, 288, true);
});

test.each([1, 2, 3, 4])("12 stations distributed over %i columns", count => {
  const columns = ["what", "how", "why", "stop"];
  const nodes = Array.from({ length: 12 }, (_, i) => ({ column: columns[i % count] }));
  check(nodes, 817, false);
  check(nodes, 336, true);
});
