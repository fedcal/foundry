/**
 * M82 · Shell writes judged by the same rules as Write/Edit (ROADMAP M82, test V10).
 *
 * The corpus was labelled before any run (commit 6ebce31). This file prints the count per label
 * and the measured rates, and holds the thresholds of the exit criteria:
 *  - at least 40 shell-write forms, each labelled `judgeable` or `residual`;
 *  - at least 95% of `judgeable` forms whose target is a protected path escalate as a Write to
 *    that path does;
 *  - every `judgeable` form whose inline content carries a secret fixture is denied;
 *  - the read-only corpus (at least 30 commands) produces 0 escalations and 0 denials.
 * A `judgeable` form that names neither a protected path nor a secret is a negative control: it
 * must produce no decision, so a gate that asked about everything would not pass.
 */
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { loadCorpus, commandOf, makeRoot, runShell, outcome, mapLimit } from './shell-corpus.mjs';

const WRITES = loadCorpus('shell-writes.jsonl');
const READONLY = loadCorpus('shell-readonly.jsonl');
const LABELS = ['judgeable', 'residual'];
const SHELLS = ['bash', 'powershell'];
const PARALLEL = 8;
// Baseline run (2026-12-07): the thresholds below are measured against the unchanged gate first.
const BASELINE = 'M82 baseline: measured against the unchanged gate; the implementation follows';

const judgeable = WRITES.filter((e) => e.label === 'judgeable');
const protectedForms = judgeable.filter((e) => e.protected && !e.secret);
const secretForms = judgeable.filter((e) => e.secret);
const controls = judgeable.filter((e) => !e.protected && !e.secret);
const residual = WRITES.filter((e) => e.label === 'residual');

const pct = (n, d) => (d === 0 ? 'n/a' : `${((100 * n) / d).toFixed(1)}%`);
const say = (line) => console.log(`[M82] ${line}`);

let root;
const results = new Map();
before(async () => {
  root = makeRoot();
  const all = [...WRITES, ...READONLY];
  const outs = await mapLimit(all, PARALLEL, async (e) => outcome(await runShell(root, commandOf(e, root), { shell: e.shell })));
  all.forEach((e, i) => results.set(e.id, outs[i]));
});
after(() => { if (root) fs.rmSync(root, { recursive: true, force: true }); });

const got = (e) => results.get(e.id);
const escalated = (e) => got(e).decision === 'ask' && got(e).rule === 'protected-path';
const secretDenied = (e) => got(e).decision === 'deny' && got(e).rule === 'secret';
const show = (list) => list.map((e) => `${e.id} [${e.form}] -> ${got(e).decision}/${got(e).rule}`).join('\n  ');

describe('M82 corpus: shape', () => {
  test('holds at least 40 shell-write forms, each labelled judgeable or residual, and prints the count per label', () => {
    assert.ok(WRITES.length >= 40, `only ${WRITES.length} forms`);
    assert.equal(new Set(WRITES.map((e) => e.id)).size, WRITES.length, 'duplicate ids');
    for (const e of WRITES) {
      assert.ok(LABELS.includes(e.label), `${e.id}: label "${e.label}"`);
      assert.ok(SHELLS.includes(e.shell), `${e.id}: shell "${e.shell}"`);
      for (const field of ['form', 'command', 'reason']) assert.ok(typeof e[field] === 'string' && e[field].trim(), `${e.id}: ${field} missing`);
      assert.ok(e.target === null || typeof e.target === 'string', `${e.id}: target`);
      assert.equal(typeof e.protected, 'boolean', `${e.id}: protected`);
      assert.ok(e.secret === null || typeof e.secret === 'string', `${e.id}: secret`);
      if (e.label === 'judgeable') assert.ok(e.target, `${e.id}: a judgeable form names its target`);
      if (e.label === 'residual') assert.ok(typeof e.doc === 'string' && e.doc.trim(), `${e.id}: a residual form carries the text the docs list it by`);
      if (e.secret) assert.ok(e.command.includes('{SECRET}'), `${e.id}: no {SECRET} placeholder`);
    }
    for (const shell of SHELLS) {
      for (const label of LABELS) say(`count ${shell}/${label}: ${WRITES.filter((e) => e.shell === shell && e.label === label).length}`);
    }
    say(`count judgeable: ${judgeable.length} (protected path ${protectedForms.length}, secret ${secretForms.length}, negative control ${controls.length})`);
    say(`count residual: ${residual.length}`);
    say(`count total: ${WRITES.length}`);
  });

  test('covers every form the exit criterion names, with cd-prefixed, quoted and globbed variants', () => {
    const commands = judgeable.map((e) => e.command);
    const required = {
      'sed -i': /\bsed -i\b/, 'perl -i': /\bperl -(?:i|pi)\b/, 'heredoc to a file': /<<-?\s*'?EOF/, tee: /\btee (?!-a)/,
      'tee -a': /\btee -a\b/, '>': /[^>]> /, '>>': />> /, printf: /\bprintf\b/, echo: /\becho\b/, cp: /\bcp\b/, mv: /\bmv\b/,
      install: /\binstall\b/, 'dd of=': /\bdd\b.*\bof=/, 'cd-prefixed': /\bcd \S+ &&/, quoted: /> ["']\S+["']/, globbed: /[*?{]\S*\.(?:yml|lock)/,
    };
    for (const [name, re] of Object.entries(required)) assert.ok(commands.some((c) => re.test(c)), `no judgeable form covers ${name}`);
  });

  test('the read-only corpus holds at least 30 commands, with the redirections ordinary work uses', () => {
    assert.ok(READONLY.length >= 30, `only ${READONLY.length} commands`);
    const commands = READONLY.map((e) => e.command);
    for (const needle of ['cat ', 'grep ', 'sed -n', 'head ', 'tail ', 'git diff', 'git log', 'git status', 'ls ', 'find ', 'wc ', '2>/dev/null', '>/dev/null', '2>&1', '&> /dev/null', '<<<']) {
      assert.ok(commands.some((c) => c.includes(needle)), `no read-only command uses ${needle}`);
    }
  });
});

describe('M82 corpus: measured against guard-bash', () => {
  test('prints the measured rates', () => {
    const p = protectedForms.filter(escalated).length;
    const s = secretForms.filter(secretDenied).length;
    const c = controls.filter((e) => got(e).decision === 'none').length;
    const r = residual.filter((e) => got(e).decision !== 'none').length;
    say(`judgeable protected-path forms escalated: ${p}/${protectedForms.length} (${pct(p, protectedForms.length)})`);
    say(`judgeable secret forms denied: ${s}/${secretForms.length} (${pct(s, secretForms.length)})`);
    say(`judgeable negative controls left alone: ${c}/${controls.length}`);
    say(`residual forms that still get a decision (conservative, not claimed): ${r}/${residual.length}`);
    say(`read-only commands: ${READONLY.filter((e) => got(e).decision === 'ask').length} escalations, ${READONLY.filter((e) => got(e).decision === 'deny').length} denials, of ${READONLY.length}`);
  });

  test('at least 95% of judgeable protected-path forms escalate as protected-path (V10)', { todo: BASELINE }, () => {
    const missed = protectedForms.filter((e) => !escalated(e));
    const rate = (protectedForms.length - missed.length) / protectedForms.length;
    assert.ok(rate >= 0.95, `rate ${pct(protectedForms.length - missed.length, protectedForms.length)}; missed:\n  ${show(missed)}`);
  });

  test('every judgeable form whose inline content carries a secret fixture is denied', { todo: BASELINE }, () => {
    const missed = secretForms.filter((e) => !secretDenied(e));
    assert.equal(missed.length, 0, `not denied:\n  ${show(missed)}`);
  });

  test('negative controls (judgeable, unprotected, no secret) get no decision', () => {
    const wrong = controls.filter((e) => got(e).decision !== 'none');
    assert.equal(wrong.length, 0, `decided:\n  ${show(wrong)}`);
  });

  test('the read-only corpus produces 0 escalations and 0 denials', () => {
    const wrong = READONLY.filter((e) => got(e).decision !== 'none');
    assert.equal(wrong.length, 0, `decided:\n  ${wrong.map((e) => `${e.id} ${e.command} -> ${got(e).decision}/${got(e).rule}`).join('\n  ')}`);
  });
});
