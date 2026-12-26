// Which surprise comes next. None returns until two others have been, and the monkey comes at most once a stop.
const EARLIEST = { ulta: 1, call: 1, chaos: 2 };

export function surprises(all, random = Math.random) {
  let recent = [], stop = -1, monkeys = 0, first = null;
  return {
    arrive(at, opening = null) { stop = at; monkeys = 0; first = opening; },
    next() {
      const open = all.filter((k) => stop >= (EARLIEST[k] ?? 0) && !recent.includes(k) && !(k === 'monkey' && monkeys));
      const k = first ?? open[Math.floor(random() * open.length)];
      first = null;
      if (k === 'monkey') monkeys++;
      recent = [...recent.filter((r) => r !== k), k].slice(-2);
      return k;
    },
  };
}
