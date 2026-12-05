import { migrations } from '../migrations/index.js';

/** Apply every migration not yet listed in `db.applied`, in order; returns a new object. */
export function migrate(db = {}) {
  let next = { applied: [], ...db };
  for (const m of migrations) {
    if (next.applied.includes(m.id)) continue;
    next = { ...m.up(next), applied: [...next.applied, m.id] };
  }
  return next;
}
