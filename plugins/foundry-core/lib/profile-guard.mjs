/**
 * What `foundry profile` may change in an initialised project, and what it leaves for a person.
 *
 * History, because each step was bypassed: fdbe3cf let the Bash tool lower enforcement with one
 * `foundry profile` call; e42bd85 trusted the absence of CLAUDECODE (cleared with `export -n`);
 * f674d17 trusted `--force` with a TTY on stdin, and the re-review of f674d17 (F1c) gave the CLI a
 * TTY with `script -q /dev/null node p.mjs profile … --force`, the CLI reached through a symlink,
 * a variable, a glob or an escape so that no guard-bash pattern saw it. A process cannot tell a
 * person from a program that drives it, so the CLI has NO trust path any more:
 *
 * In an EXISTING project (`.foundry/` is there, with or without config.json), `foundry profile`
 * applies only what tightens or is neutral, whatever the flags, the terminal or the environment.
 * The rest is printed as the exact JSON to put in .foundry/config.json and .claude/settings.json;
 * the person makes that edit in their editor (a Write to config.json is always asked by
 * guard-write; settings.json is the person's own file). A project with no `.foundry/` has no
 * gates to lower and takes a profile whole.
 *
 * guardConfig is an ALLOW-LIST (re-review of e42bd85, F1b): a key applies only when this module
 * knows how to rank it.
 *  - `enforcement` (off < warn < gate), `lateralStrike` (off < warn < block), `scale` (the order in
 *    the shipped profiles/scales.json; an unknown id ranks strictest): a lower value is withheld;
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
export function guardConfig(current, profileCfg, { existing, protectedDefault = [], scaleOrder = null }) {
  if (!existing) return { config: { ...current, ...profileCfg }, withheld: [] };
  const ctx = { withheld: [], protectedDefault, scaleOrder };
  return { config: mergeRanked(current, isObj(profileCfg) ? profileCfg : {}, '', ctx), withheld: ctx.withheld };
}

/** Split a profile's permissions: in an existing project, allow rules and defaultMode are withheld. */
export function guardPermissions(perms, { existing }) {
  const p = isObj(perms) ? perms : {};
  if (!existing) return { permissions: p, withheld: [] };
  const withheld = [];
  const { allow, defaultMode, ...rest } = p;
  if (Array.isArray(allow) && allow.length) withheld.push(`allow rules not added: ${allow.join(', ')}`);
  if (defaultMode !== undefined) withheld.push(`defaultMode not set (the profile suggests "${defaultMode}")`);
  return { permissions: rest, withheld };
}

/** `next` laid over `cur`, recursing into plain objects; arrays and scalars replace. */
function deepMerge(cur, next) {
  if (!isObj(cur) || !isObj(next)) return next;
  const out = { ...cur };
  for (const [k, v] of Object.entries(next)) out[k] = deepMerge(cur[k], v);
  return out;
}

/**
 * The edit a person would make to apply what was withheld. Printed, never applied.
 *  - config: each top-level key of the profile whose value, laid over the project's current
 *    config, differs from what was written; the value is the whole key, ready to paste.
 *  - settings: the whole `permissions` key as settings.json now holds it, with the profile's
 *    missing allow rules appended and its `defaultMode` when that differs.
 */
export function withheldEdits({ applied, wanted, current, perms, currentPerms = {} }) {
  const config = {};
  const cur = isObj(current) ? current : {};
  for (const [key, value] of Object.entries(isObj(wanted) ? wanted : {})) {
    const full = deepMerge(cur[key], value);
    if (!same(applied[key], full)) config[key] = full;
  }
  const p = isObj(perms) ? perms : {};
  const now = isObj(currentPerms) ? currentPerms : {};
  const had = Array.isArray(now.allow) ? now.allow : [];
  const missing = (Array.isArray(p.allow) ? p.allow : []).filter((r) => !had.includes(r));
  const mode = p.defaultMode !== undefined && now.defaultMode !== p.defaultMode;
  if (!missing.length && !mode) return { config, settings: {} };
  // The whole `permissions` key, so pasting it keeps the ask and deny rules already there.
  const permissions = { ...now, ...(missing.length ? { allow: [...had, ...missing] } : {}), ...(mode ? { defaultMode: p.defaultMode } : {}) };
  return { config, settings: { permissions } };
}
