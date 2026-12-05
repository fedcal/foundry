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
  readGateInput, toolInputOf, payloadCwd, failClosed, projectRoot, config, activeOverride, decide, noOpinion, recordMetric, foundryInitialised,
} from '../lib/foundry.mjs';
import { isKnown, sessionDirName } from '../lib/read-ledger.mjs';
import { SECRETS, DOCUMENTED_EXAMPLES } from '../lib/secrets.mjs';

// Case-insensitive volumes are the default on macOS and Windows: `.GitHub/Workflows/ci.yml`
// is the same file as `.github/workflows/ci.yml` there, so the protected-path match folds case.
// On a case-sensitive volume of either platform this only adds prompts, never removes one.
const FOLD_CASE = process.platform === 'darwin' || process.platform === 'win32';

const { input, problem } = await readGateInput();
const ti = toolInputOf(input);
const pathField = [ti?.file_path, ti?.notebook_path].find((v) => typeof v === 'string');
// The text a Write or Edit is about to put in the file must be readable too: a call whose text
// cannot be found would skip the secret scan, which is the same fail-open by another route.
// Edit's `edits` batch form is the one guard-claims also reads; its new strings are scanned.
const editTexts = Array.isArray(ti?.edits) ? ti.edits.map((e) => e?.new_string).filter((v) => typeof v === 'string') : null;
const textMissing = (input.tool_name === 'Write' && typeof ti?.content !== 'string') ? 'tool_input.content is missing or not a string on a Write'
  : (input.tool_name === 'Edit' && typeof ti?.new_string !== 'string' && !editTexts) ? 'tool_input.new_string is missing or not a string on an Edit'
    : null;
const unreadable = problem
  || (!ti ? 'tool_input is missing or not an object' : null)
  || (pathField === undefined ? 'tool_input.file_path (or notebook_path) is missing or not a string' : null)
  || textMissing;
const file = pathField || '';
// NotebookEdit delivers the text as new_source; without it the notebook path was
// matched by the hook but never actually scanned.
const content = String(
  ti?.content ?? ti?.new_string ?? ti?.new_source ?? (editTexts ? editTexts.join('\n') : ''),
);

// Fail closed (Hazard H1, 2026-12-05), after the off-switches: see guard-bash.mjs.
const root = projectRoot(payloadCwd(input));
if (!foundryInitialised(root)) noOpinion();
const cfg = config(root);
if (cfg.enforcement === 'off') noOpinion();
if (unreadable) failClosed(root, 'guard-write', unreadable, input);
if (!file) noOpinion();
const rel = path.relative(root, path.resolve(root, file)).replace(/\\/g, '/');

if (cfg.secretScan && content && !/\.(example|sample|template)$/.test(rel) && !/^plugins\/foundry-core\/hooks\//.test(rel)) {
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

const protectedGlobs = cfg.protectedPaths || [];
// Both the path as written and the path it really lands on: a write through a symlinked
// directory (wf/ci.yml -> .github/workflows/ci.yml) must be judged by its destination.
const realRel = realRelative(root, path.resolve(root, file));
const names = realRel && realRel !== rel ? [rel, realRel] : [rel];
const hit = protectedGlobs.find((g) => names.some((n) => globMatch(g, n, FOLD_CASE)));
if (hit && !activeOverride(root, 'protected-path')) {
  recordMetric(root, { kind: 'gate_escalated', gate: 'protected-path', file: rel });
  const shown = names.length > 1 ? `\`${rel}\` (resolves to \`${realRel}\`)` : `\`${rel}\``;
  decide('PreToolUse', 'ask',
    `${shown} matches the protected pattern \`${hit}\`.\nChanges here affect CI, dependency integrity, applied migrations or the checks that judge the code (lint, format, coverage thresholds). Confirm this is intended.`);
}

if (cfg.readBeforeWrite !== false && sessionDirName(input.session_id)) {
  // Relative to the session's working directory, as track-read.mjs resolves it.
  const base = typeof input.cwd === 'string' && input.cwd ? path.resolve(input.cwd) : root;
  const target = path.resolve(base, file);
  let exists = false;
  try { exists = fs.statSync(target).isFile(); } catch { /* a new file is never gated */ }
  if (exists && !isKnown(root, input.session_id, target) && !activeOverride(root, 'read-before-write')) {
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
  while (real === null) {
    try { real = fs.realpathSync.native(cur); } catch {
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
