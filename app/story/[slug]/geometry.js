const target = 40;

export function layout({ nodes, edges }, available, phone) {
  const attacks = nodes.filter(n => n.column !== "stop");
  const ranks = new Map();
  for (const step of attacks) {
    const parents = edges.filter(e => e.to === step.id && ranks.has(e.from));
    ranks.set(step.id, 1 + Math.max(-1, ...parents.map(e => ranks.get(e.from))));
  }

  const count = Math.max(...ranks.values()) + 1;
  const width = phone ? available : Math.max(available, count * 112);
  const pitch = phone ? 124 : width / count;
  const baseline = count < attacks.length ? 154 : 100;
  const boxes = [];
  function add(node, x, y, side, caption) {
    boxes.push({ node, x: x - target / 2, y: y - target / 2,
      width: target, height: target, side, caption });
  }

  for (const step of attacks) {
    const rank = ranks.get(step.id);
    const peers = attacks.filter(n => ranks.get(n.id) === rank);
    const branch = peers.indexOf(step);
    const along = (rank + .5) * pitch;
    if (phone) {
      add(step, width * (branch ? .60 : .39), along,
        branch ? "right" : "left", width * (branch ? .40 : .39) - 24);
    } else {
      add(step, along, baseline + (1 + 2 * branch - peers.length) * 54, "top", pitch - 10);
    }
  }
  const bottom = Math.max(...boxes.map(b => b.y)) + target / 2;
  for (const node of nodes.filter(n => n.column === "stop")) {
    const block = edges.find(e => e.from === node.id && e.type === "blocks");
    const anchor = boxes.find(b => b.node.id === block?.to);
    const x = anchor.x + target / 2;
    const y = anchor.y + target / 2;
    if (phone) {
      if (anchor.side === "right") add(node, x, y + 74, "right", anchor.caption);
      else add(node, width * .60, y, "right", width * .40 - 24);
    } else add(node, x, bottom + 96, "bottom", pitch - 10);
  }
  return { boxes, width, height: phone ? count * pitch + 32 : bottom + 216 };
}

export function route(a, b) {
  const x = a.x + target / 2;
  const y = a.y + target / 2;
  const u = b.x + target / 2;
  const v = b.y + target / 2;
  // Leave horizontal room for the lower branch caption at the fork and merge.
  if (a.side === "top" && y !== v) {
    const sign = Math.sign(v - y);
    const middle = (x + u) / 2;
    return [[x + 10, y + sign * 4], [middle - 16, y + sign * 10],
      [middle + 16, v - sign * 10], [u - 14, v - sign * 5]];
  }
  if (a.side === "left" && b.side === "right") {
    return [[x + 7, y + 8], [(x + u) / 2, (y + v) / 2], [u - 7, v - 12]];
  }
  if (a.side === "right" && b.side === "left" && y !== v) {
    return [[x - 8, y + 6], [u + 26, y + 42], [u + 8, v - 12]];
  }
  const length = Math.hypot(u - x, v - y);
  const dx = (u - x) / length;
  const dy = (v - y) / length;
  return [[x + 10 * dx, y + 10 * dy], [u - 14 * dx, v - 14 * dy]];
}
