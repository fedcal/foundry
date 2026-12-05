/**
 * What `foundry profile` (and `foundry uninstall --apply`) may change on its own, and what it must
 * leave for a person.
 *
 * The re-review of fdbe3cf (F1) ran `node …/bin/foundry.mjs profile startup-mvp` from the Bash
 * tool: it lowered `enforcement` from gate to warn and added allow rules and
 * `defaultMode: "acceptEdits"` to .claude/settings.json. The fix in e42bd85 trusted the absence of
 * `CLAUDECODE`; the re-review of e42bd85 (F1a) cleared it with `export -n CLAUDECODE`. An
 * environment variable the caller controls proves nothing about who the caller is, so:
 *
 * In an EXISTING project (`.foundry/` is there, with or without config.json), a change that
 * loosens anything applies only with `--force` from an interactive terminal (stdin is a TTY),
 * whatever the environment says. The Bash tool has no terminal; a person running the command in
 * their own terminal does. Everything else is withheld, listed, and the command to run is printed.
 * Tightening changes still apply, so the foundry-init skill's step 6 keeps working. A project with
 * no `.foundry/` has no gates to lower and takes a profile whole.
 *
 * guardConfig is an ALLOW-LIST (F1b): a key applies only when this module knows how to rank it.
 *  - `enforcement` (off < warn < gate), `lateralStrike` (off < warn < block), `scale` (the order in
 *    profiles/scales.json; an unknown id ranks strictest): a lower value is withheld;
 *  - `protectedPaths`: the union, never narrowed;
 *  - `handoffSummaryTokenBudget`: a larger budget is looser, withheld;
 *  - `indexTokenBudget`, `memoryRetrieval`, `tokenBudgets`: no gate reads them, applied;
 *  - `connectors.toolClasses`: `outward`/`irreversible` entries are added, `read`/`local` withheld;
 *  - every other key, at any depth (`growth`, `business`, `lateral`, `connectors.gate`, …): a
 *    boolean may be switched on, never off; nested objects are compared key by key; any other
 *    value that differs from the current one is withheld, because it cannot be ranked.
 */

const ORDERS = {
  enforcement: ['off', 'warn', 'gate'],
  lateralStrike: ['off', 'warn', 'block'],
};
const NEUTRAL = new Set(['indexTokenBudget', 'memoryRetrieval', 'tokenBudgets']);

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * May this process loosen an existing project's settings? Only a person at an interactive
 * terminal who asked for it. The environment is not consulted: a caller can set or clear any of it.
 */
export function personAtKeyboard({ isTTY = Boolean(process.stdin.isTTY), force = false } = {}) {
  return isTTY === true && force === true;
}

/** Rank of `value` in `order`; an unknown value ranks strictest (fails closed). */
function rankIn(order, value) {
  const i = order.indexOf(value);
  return i === -1 ? order.length - 1 : i;
}

function guardToolClasses(cur, next, where, withheld) {
  const out = { ...(isObj(cur) ? cur : {}) };
  for (const [cls, list] of Object.entries(isObj(next) ? next : {})) {
    if (!Array.isArray(list)) { withheld.push(`${where}.${cls} not changed (not a list)`); continue; }
    const had = Array.isArray(out[cls]) ? out[cls] : [];
    const added = list.filter((p) => !had.includes(p));
    if (!added.length) continue;
    if (cls === 'outward' || cls === 'irreversible') out[cls] = [...had, ...added];
    else withheld.push(`${where}.${cls} not extended with ${added.map((p) => `"${p}"`).join(', ')} (it would exempt tools from the connector gate)`);
  }
  return out;
}

/** Merge `next` into `cur` key by key, keeping every change that does not loosen. */
function mergeRanked(cur, next, where, ctx) {
  const out = { ...(isObj(cur) ? cur : {}) };
  for (const [key, value] of Object.entries(next)) {
    const at = where ? `${where}.${key}` : key;
    const was = out[key];
    if (!where && ORDERS[key]) {
      if (rankIn(ORDERS[key], value) < rankIn(ORDERS[key], was ?? ORDERS[key][ORDERS[key].length - 1])) ctx.withheld.push(`${at} "${was}" kept (the profile asks for "${value}")`);
      else out[key] = value;
    } else if (!where && key === 'scale') {
      if (!ctx.scaleOrder) { if (!same(was, value)) ctx.withheld.push(`scale not changed (the scale matrix could not be read, so "${value}" cannot be ranked)`); }
      else if (typeof was === 'string' && rankIn(ctx.scaleOrder, value) < rankIn(ctx.scaleOrder, was)) ctx.withheld.push(`scale "${was}" kept (the profile asks for "${value}", which is less strict)`);
      else out[key] = value;
    } else if (!where && key === 'protectedPaths' && Array.isArray(value)) {
      const before = Array.isArray(was) ? was : ctx.protectedDefault;
      const dropped = before.filter((p) => !value.includes(p));
      out[key] = [...new Set([...before, ...value])];
      if (dropped.length) ctx.withheld.push(`protectedPaths kept ${dropped.map((p) => `"${p}"`).join(', ')} (the profile's list leaves them out)`);
    } else if (!where && key === 'handoffSummaryTokenBudget') {
      if (typeof value === 'number' && (typeof was !== 'number' || value <= was)) out[key] = value;
      else if (!same(was, value)) ctx.withheld.push(`${at} ${was} kept (a larger budget lets more through the subagent firewall)`);
    } else if (!where && NEUTRAL.has(key)) {
      out[key] = value;
    } else if (where === 'connectors' && key === 'toolClasses') {
      out[key] = guardToolClasses(was, value, at, ctx.withheld);
    } else if (isObj(value)) {
      out[key] = mergeRanked(was, value, at, ctx);
    } else if (typeof value === 'boolean') {
      if (value === true || was === false) out[key] = value;
      else ctx.withheld.push(`${at} kept on (the profile switches it off)`);
    } else if (!same(was, value)) {
      ctx.withheld.push(`${at} not changed (Foundry cannot tell whether ${JSON.stringify(value)} loosens a gate)`);
    }
  }
  return out;
}

/**
 * Split a profile's foundryConfig into what applies now and what is withheld.
 * `current` is the project's config as read (defaults included); `protectedDefault` is the list
 * that applies when the project sets none; `scaleOrder` is profiles/scales.json `order`, least
 * strict first, or null when it cannot be read.
 * Returns { config, withheld: string[] } where config is the full config to write.
 */
export function guardConfig(current, profileCfg, { trusted, existing, protectedDefault = [], scaleOrder = null }) {
  if (trusted || !existing) return { config: { ...current, ...profileCfg }, withheld: [] };
  const ctx = { withheld: [], protectedDefault, scaleOrder };
  return { config: mergeRanked(current, isObj(profileCfg) ? profileCfg : {}, '', ctx), withheld: ctx.withheld };
}

/** Split a profile's permissions: allow rules and defaultMode are withheld unless trusted. */
export function guardPermissions(perms, { trusted, existing }) {
  const p = isObj(perms) ? perms : {};
  if (trusted || !existing) return { permissions: p, withheld: [] };
  const withheld = [];
  const { allow, defaultMode, ...rest } = p;
  if (Array.isArray(allow) && allow.length) withheld.push(`allow rules not added: ${allow.join(', ')}`);
  if (defaultMode !== undefined) withheld.push(`defaultMode not set (the profile suggests "${defaultMode}")`);
  return { permissions: rest, withheld };
}
