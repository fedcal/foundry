/**
 * What `foundry profile` may change on its own, and what it must leave for a person.
 *
 * The re-review of fdbe3cf (F1) ran `node …/bin/foundry.mjs profile startup-mvp` from the Bash
 * tool: it lowered `enforcement` from gate to warn and added allow rules and
 * `defaultMode: "acceptEdits"` to .claude/settings.json, so the model could switch its own gates
 * down with one command no gate looks at. A CLI the model can run is part of the attack surface.
 *
 * Rule: in an EXISTING project (it already has .foundry/config.json), a change that loosens
 * anything is applied only when the person is plainly at the keyboard:
 *  - outside Claude Code (`CLAUDECODE` unset — Claude Code sets it in every Bash tool call), or
 *  - an interactive terminal (stdin is a TTY) with `--force`.
 * Otherwise every loosening part is withheld and listed, with the command to run. Tightening
 * parts (plugins, ask and deny rules, a stricter enforcement, more protected paths) still apply,
 * so the foundry-init skill's step 6 keeps working. A fresh project (no config.json yet) has no
 * gates to lower, so a profile applies whole there.
 *
 * "Loosening": a less strict `enforcement`; dropping a protected path (the lists are unioned
 * instead); turning a boolean setting from on to off; `connectors` entries that exempt a tool
 * (`read`, `local`) or switch the connector gate off; any `allow` rule; any `defaultMode`.
 */

const STRICTNESS = { off: 0, warn: 1, gate: 2 };
const rank = (v) => (v in STRICTNESS ? STRICTNESS[v] : STRICTNESS.gate);

/** May this process loosen an existing project's settings? */
export function personAtKeyboard({ env = process.env, isTTY = Boolean(process.stdin.isTTY), force = false } = {}) {
  if (!env.CLAUDECODE) return true;
  return isTTY && force;
}

function loosensConnectors(cur = {}, next = {}) {
  if (next.gate === false && cur.gate !== false) return true;
  const tc = next.toolClasses || {};
  const had = cur.toolClasses || {};
  return ['read', 'local'].some((cls) => (tc[cls] || []).some((p) => !(had[cls] || []).includes(p)));
}

/**
 * Split a profile's foundryConfig into what applies now and what is withheld.
 * `current` is the project's config as read (defaults included); `protectedDefault` is the list
 * that applies when the project sets none.
 * Returns { config, withheld: string[] } where config is the full config to write.
 */
export function guardConfig(current, profileCfg, { trusted, existing, protectedDefault = [] }) {
  if (trusted || !existing) return { config: { ...current, ...profileCfg }, withheld: [] };
  const out = { ...current };
  const withheld = [];
  for (const [key, value] of Object.entries(profileCfg || {})) {
    const was = current[key];
    if (key === 'enforcement') {
      if (rank(value) < rank(was)) withheld.push(`enforcement "${was}" kept (the profile asks for "${value}")`);
      else out.enforcement = value;
    } else if (key === 'protectedPaths' && Array.isArray(value)) {
      const before = Array.isArray(was) ? was : protectedDefault;
      const dropped = before.filter((p) => !value.includes(p));
      out.protectedPaths = [...new Set([...before, ...value])];
      if (dropped.length) withheld.push(`protectedPaths kept ${dropped.map((p) => `"${p}"`).join(', ')} (the profile's list leaves them out)`);
    } else if (key === 'connectors' && value && typeof value === 'object') {
      if (loosensConnectors(was || {}, value)) withheld.push('connectors not changed (the profile would exempt tools or switch the connector gate off)');
      else out.connectors = { ...(was || {}), ...value };
    } else if (value === false && was !== false) {
      withheld.push(`${key} kept on (the profile switches it off)`);
    } else {
      out[key] = value;
    }
  }
  return { config: out, withheld };
}

/** Split a profile's permissions: allow rules and defaultMode are withheld unless trusted. */
export function guardPermissions(perms, { trusted, existing }) {
  const p = perms && typeof perms === 'object' ? perms : {};
  if (trusted || !existing) return { permissions: p, withheld: [] };
  const withheld = [];
  const { allow, defaultMode, ...rest } = p;
  if (Array.isArray(allow) && allow.length) withheld.push(`allow rules not added: ${allow.join(', ')}`);
  if (defaultMode !== undefined) withheld.push(`defaultMode not set (the profile suggests "${defaultMode}")`);
  return { permissions: rest, withheld };
}
