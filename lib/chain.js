// Start from unblocked roots and propagate only through satisfied inputs.
// Unreachable cycles cannot keep an otherwise stopped branch alive.
export function stoppedSteps({ nodes, edges }, defenses) {
  const enabled = new Set(defenses);
  const attack = nodes.filter(n => n.column !== "stop");
  const inputs = new Map(attack.map(n => [n.id, []]));
  const blocked = new Set();
  for (const { from, to, type } of edges) {
    if (type === "blocks") {
      if (enabled.has(from)) blocked.add(to);
    } else if (inputs.has(from)) {
      inputs.get(to)?.push(from);
    }
  }

  const active = new Set();
  let before;
  do {
    before = active.size;
    for (const { id, needs } of attack) {
      if (blocked.has(id) || active.has(id)) continue;
      const parents = inputs.get(id);
      const ready = needs === "all"
        ? parents.every(parent => active.has(parent))
        : parents.some(parent => active.has(parent));
      if (!parents.length || ready) active.add(id);
    }
  } while (active.size > before);
  return new Set(attack.filter(n => !active.has(n.id)).map(n => n.id));
}
