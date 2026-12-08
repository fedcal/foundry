#!/usr/bin/env node
/**
 * PreToolUse(Write|Edit|NotebookEdit) — three gates:
 *  1. hard deny on credentials being written into tracked files;
 *  2. escalate to the user on protected paths (CI workflows, lockfiles, applied migrations,
 *     lint, formatter and coverage-threshold configs);
 *  3. read-before-write: escalate the first write to an existing file this session never read
 *     (track-read.mjs keeps the ledger). Governed by `readBeforeWrite`, overridable as
 *     `read-before-write`; a new file is never gated, and without a session id it stays silent.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  readGateInput, failClosedOnCrash, setGateCwd, toolInputOf, payloadCwd, failClosed, gatePolicy, projectRoot, policyOverride, decide, noOpinion, recordMetric,
} from '../lib/foundry.mjs';
import { gateRuntimeBlock } from '../lib/preflight.mjs';
import { isKnown, sessionDirName } from '../lib/read-ledger.mjs';
import { SECRETS, DOCUMENTED_EXAMPLES } from '../lib/secrets.mjs';

// Case-insensitive volumes are the default on macOS and Windows: `.GitHub/Workflows/ci.yml`
// is the same file as `.github/workflows/ci.yml` there, so the protected-path match folds case.
// On a case-sensitive volume of either platform this only adds prompts, never removes one.
const FOLD_CASE = process.platform === 'darwin' || process.platform === 'win32';

failClosedOnCrash('guard-write');
const { input, problem } = await readGateInput();
setGateCwd(payloadCwd(input));
const ti = toolInputOf(input);
const pathField = [ti?.file_path, ti?.notebook_path].find((v) => typeof v === 'string');

/**
 * Every text the call could put in the file, whatever the tool is called. An earlier version
 * read `content ?? new_string ?? new_source` — the first field present, regardless of the tool —
 * so an Edit carrying a stray `content` hid the secret in its `new_string`, and a foreign tool
 * whose text sat under `text` was never scanned (appsec review of 0873b87). Now every top-level
 * string field is scanned except the path fields and `old_string` (removing a secret must pass),
 * plus the new strings of an `edits` batch. Bounded: at most MAX_EDITS batch entries.
 */
const NOT_TEXT = new Set(['file_path', 'notebook_path', 'old_string']);
const MAX_EDITS = 1000;
const editEntries = Array.isArray(ti?.edits) ? ti.edits.slice(0, MAX_EDITS).filter((e) => e && typeof e === 'object') : null;
const texts = [
  ...Object.entries(ti || {}).filter(([k, v]) => !NOT_TEXT.has(k) && typeof v === 'string').map(([, v]) => v),
  ...(editEntries || []).flatMap((e) => Object.entries(e).filter(([k, v]) => k !== 'old_string' && typeof v === 'string').map(([, v]) => v)),
];
const tool = typeof input.tool_name === 'string' ? input.tool_name : '';
// What must be readable. Write and Edit name their text field; NotebookEdit may carry none (a
// cell delete). Any other or missing tool name with a path but no text at all is a write this
// gate cannot see into, so it is unreadable rather than "nothing to scan".
const textMissing = tool === 'Write' ? (typeof ti?.content !== 'string' ? 'tool_input.content is missing or not a string on a Write' : null)
  : tool === 'Edit' ? (typeof ti?.new_string !== 'string' && !editEntries ? 'tool_input.new_string is missing or not a string on an Edit' : null)
    : tool === 'NotebookEdit' ? null
      : (texts.length ? null : `no text field found for tool "${tool.replace(/[^\w.-]/g, '').slice(0, 40) || '(none)'}"`);
const unreadable = problem
  || (!ti ? 'tool_input is missing or not an object' : null)
  || (pathField === undefined ? 'tool_input.file_path (or notebook_path) is missing or not a string' : null)
  || textMissing;
const file = pathField || '';
const content = texts.join('\n');

// Fail closed (Hazard H1, 2026-12-05), after the off-switches: see guard-bash.mjs. The policy
// root, not projectRoot(): a nested `.git` must not switch the gate off (gatePolicy). The read
// ledger stays where track-read.mjs writes it, under projectRoot().
const stateRoot = projectRoot(payloadCwd(input));
const policy = gatePolicy(payloadCwd(input));
if (!policy) noOpinion();
const { root, cfg } = policy;
if (cfg.enforcement === 'off') noOpinion();
// M95: at `runtime.unsupported: "block"` a Claude Code version that does not run a protection
// this project switched on denies every gated call (lib/preflight.mjs). `enforcement: "warn"`
// does not soften it (fact-0009); at the default "warn" this line does nothing and starts nothing.
const runtimeBlock = gateRuntimeBlock(policy);
if (runtimeBlock) {
  recordMetric(root, { kind: 'gate_blocked', gate: 'runtime-unsupported', tool: String(input.tool_name || 'Write').slice(0, 200) });
  decide('PreToolUse', 'deny', runtimeBlock.reason);
}
if (unreadable) failClosed(root, 'guard-write', unreadable, input);
if (!file) noOpinion();
// A relative file_path is relative to the session's working directory, as the tool resolves it,
// not to each policy root: resolving it against every base judged a different file per base
// (re-review of fdbe3cf, L1). Absolute from here on.
const target = path.resolve(typeof input.cwd === 'string' && input.cwd ? input.cwd : stateRoot, file);
const rel = path.relative(root, target).replace(/\\/g, '/');
// The file relative to EVERY governing root and to the nearest repository, as written and as
// it really lands (through symlinks). A planted `sub/.foundry/config.json` makes `sub` the
// nearest root, and judging paths against it alone let a write to the outer `.github/workflows/`
// escape the outer project's protected paths.
const bases = [...new Set([...policy.chain, stateRoot])];
const names = [...new Set(bases.flatMap((b) => {
  const plain = path.relative(b, target).replace(/\\/g, '/');
  return [plain, realRelative(b, target)];
}).filter((n) => n && !n.startsWith('..') && !path.isAbsolute(n)))];
if (!names.length) names.push(rel);
// The Foundry repository's own hooks quote credential shapes as test data: exempt only when the
// path is under plugins/foundry-core/hooks/ relative to the OUTERMOST root, which a planted
// nested `.foundry/` cannot move.
const topRel = path.relative(policy.top, target).replace(/\\/g, '/');

if (cfg.secretScan && content && !/\.(example|sample|template)$/.test(rel) && !/^plugins\/foundry-core\/hooks\//.test(topRel)) {
  for (const s of SECRETS) {
    // Every match, not just the first: a file that opens with the documented AWS example and
    // carries a live key further down used to be waved through on the strength of the example.
    // `includes` rather than equality, because a pattern anchored on its key name
    // (aws_secret_access_key = …) matches more than the credential itself.
    const matches = [...content.matchAll(new RegExp(s.re.source, `${s.re.flags.replace('g', '')}g`))];
    if (!matches.some((m) => !DOCUMENTED_EXAMPLES.some((example) => m[0].includes(example)))) continue;
    recordMetric(root, { kind: 'gate_blocked', gate: `secret:${s.id}`, file: rel });
    decide('PreToolUse', 'deny',
      `Foundry blocked this write: it contains what looks like a ${s.label}.\n` +
      `Move the value to an environment variable or a secret manager and reference it by name.\n` +
      `If this is a placeholder, make it obviously fake (e.g. "REDACTED") or use a .example file.`);
  }
}

// Foundry's switchboard: config.json decides whether every gate is on, overrides.json switches a
// rule off, approvals.json satisfies the two-person rule. Each is in DEFAULT_PROTECTED_PATHS, but a
// project's own protectedPaths replaces that list and an override for `protected-path` would
// silence it, so they are checked here on their own: always asked, never overridable.
const SWITCHBOARD = /(^|[\\/])\.foundry[\\/]+(?:config|overrides|approvals)\.json$/i;
if (names.some((n) => SWITCHBOARD.test(n)) || SWITCHBOARD.test(file)) {
  recordMetric(root, { kind: 'gate_escalated', gate: 'foundry-config', file: rel });
  decide('PreToolUse', 'ask',
    `\`${rel}\` is part of Foundry's own configuration, which decides whether every Foundry gate is on and what it lets through, so a change to it is always confirmed by a person.\n` +
    'Confirm only if you asked for this change.');
}

const protectedGlobs = cfg.protectedPaths || [];
const realRel = realRelative(root, target);
const hit = protectedGlobs.find((g) => names.some((n) => globMatch(g, n, FOLD_CASE)));
if (hit && !policyOverride(policy, 'protected-path')) {
  recordMetric(root, { kind: 'gate_escalated', gate: 'protected-path', file: rel });
  const shown = realRel && realRel !== rel ? `\`${rel}\` (resolves to \`${realRel}\`)` : `\`${rel}\``;
  decide('PreToolUse', 'ask',
    `${shown} matches the protected pattern \`${hit}\`.\nChanges here affect CI, dependency integrity, applied migrations or the checks that judge the code (lint, format, coverage thresholds). Confirm this is intended.`);
}

if (cfg.readBeforeWrite !== false && sessionDirName(input.session_id)) {
  // Relative to the session's working directory, as track-read.mjs resolves it.
  const base = typeof input.cwd === 'string' && input.cwd ? path.resolve(input.cwd) : stateRoot;
  const target = path.resolve(base, file);
  let exists = false;
  try { exists = fs.statSync(target).isFile(); } catch { /* a new file is never gated */ }
  if (exists && !isKnown(stateRoot, input.session_id, target) && !policyOverride(policy, 'read-before-write')) {
    recordMetric(root, { kind: 'gate_escalated', gate: 'read-before-write', file: rel });
    decide('PreToolUse', 'ask',
      `\`${rel}\` already exists and has not been read in this session, so this write would replace content that was never seen.\n` +
      `Read the file first, or confirm the overwrite. To switch this check off for a while, add an expiring override for the gate \`read-before-write\` in .foundry/overrides.json.`);
  }
}
noOpinion();

// Glob to RegExp, one token at a time. The earlier chain of .replace() calls rewrote the
// double-star-slash token to `(?:.*/)?` and then ran the `*` and `?` rules over its own output,
// producing `([^/]:.[^/]*/)` — a pattern that needs a literal colon — so every glob starting
// with a double-star-slash, the default `**/*.lock` included, never matched anything.
function globMatch(glob, target, foldCase = false) {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*' && glob[i + 2] === '/') { re += '(?:.*/)?'; i += 2; }
    else if (c === '*' && glob[i + 1] === '*') { re += '.*'; i += 1; }
    else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}$`, foldCase ? 'i' : '').test(target);
}

/**
 * `abs` relative to the real project root after resolving symlinks: the real path of `abs` if
 * it exists, otherwise of its nearest existing ancestor with the missing tail re-appended.
 * Null when it cannot be resolved or lands outside the project. POSIX separators.
 */
function realRelative(rootDir, abs) {
  let realRoot;
  try { realRoot = fs.realpathSync.native(rootDir); } catch { return null; }
  let cur = abs;
  let tail = [];
  let real = null;
  let hops = 0;
  while (real === null) {
    try { real = fs.realpathSync.native(cur); } catch {
      // A dangling symlink (`y.json -> .foundry/approvals.json` before that file exists) still
      // says where the write lands: follow it (re-review of fdbe3cf).
      let link = null;
      try { if (fs.lstatSync(cur).isSymbolicLink()) link = path.resolve(path.dirname(cur), fs.readlinkSync(cur)); } catch { /* not there */ }
      if (link && hops < 40) { hops += 1; cur = link; continue; }
      const parent = path.dirname(cur);
      if (parent === cur) return null;
      tail = [path.basename(cur), ...tail];
      cur = parent;
    }
  }
  const out = path.relative(realRoot, path.join(real, ...tail));
  if (!out || out.startsWith('..') || path.isAbsolute(out)) return null;
  return out.replace(/\\/g, '/');
}
