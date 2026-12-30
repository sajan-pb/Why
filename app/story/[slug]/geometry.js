const columns = ["what", "how", "why", "stop"];
const height = 108;
const gap = 44;

export function layout(nodes, width, phone) {
  const counts = [0, 0, 0, 0];
  const boxWidth = phone ? width - 64 : (width - 32 - 3 * gap) / 4;
  const ordered = columns.flatMap(column => nodes.filter(n => n.column === column));
  const boxes = ordered.map((node, index) => {
    const col = columns.indexOf(node.column);
    const row = phone ? index : counts[col]++;
    const x = 16 + (phone ? 0 : col * (boxWidth + gap));
    const y = 16 + row * (height + gap);
    return { node, x, y, width: boxWidth, height };
  });
  const rows = phone ? nodes.length : Math.max(...counts);
  return { boxes, height: rows * (height + gap) + 32 };
}

// Keep long links in the open gutters between rows and columns.
export function route(a, b, phone) {
  const cx = box => box.x + box.width / 2;
  const cy = box => box.y + box.height / 2;
  const right = box => box.x + box.width;
  const bottom = box => box.y + box.height;
  const vertical = a.x === b.x;
  if (vertical && Math.abs(a.y - b.y) === a.height + gap) {
    return [[cx(a), a.y < b.y ? bottom(a) : a.y], [cx(b), a.y < b.y ? b.y : bottom(b)]];
  }
  if (vertical) {
    const x = right(a) + (phone ? 28 : 12);
    return [[right(a), cy(a)], [x, cy(a)], [x, cy(b)], [right(b), cy(b)]];
  }
  if (Math.abs(a.x - b.x) <= a.width + gap + 0.01) {
    const start = a.x < b.x ? right(a) : a.x;
    const end = a.x < b.x ? b.x : right(b);
    const mid = (start + end) / 2;
    return [[start, cy(a)], [mid, cy(a)], [mid, cy(b)], [end, cy(b)]];
  }
  const y = bottom(a) + gap / 2;
  if (a.y === b.y) return [[cx(a), bottom(a)], [cx(a), y], [cx(b), y], [cx(b), bottom(b)]];
  const x = b.x + (a.x < b.x ? -gap / 2 : b.width + gap / 2);
  return [[cx(a), bottom(a)], [cx(a), y], [x, y], [x, cy(b)], [a.x < b.x ? b.x : right(b), cy(b)]];
}
