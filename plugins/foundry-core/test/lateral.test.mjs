// "Scan wide, strike narrow" (ROADMAP §4.1, M13): the strike.v1 cross-field rules, the STRIKE:
// trailer, the Card sync script and its --check mode, and the strike-check hook at every setting.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { strikeProblems, parseStrikeLine, scanBudget } from '../lib/strike.mjs';
import { ensureDirs, paths, readConfig } from '../lib/foundry.mjs';
import { extractCard, applyBlock, renderBlock, BEGIN, END, REFERENCE, PILOT } from '../../../scripts/lib/lateral-card.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..', '..');
const HOOK = path.join(HERE, '..', 'hooks', 'strike-check.mjs');
const SYNC = path.join(REPO, 'scripts', 'sync-lateral-card.mjs');

const angle = (variable, kind = 'conventional', extra = {}) => ({ variable, kind, summary: `${variable} angle`, ...extra });
const cross = angle('who owns ordering', 'cross-domain', { carriesOver: 'batching', breaks: 'no locality' });
const checks3 = [1, 2, 3].map((i) => ({ cause: `c${i}`, check: `grep -n x f${i}`, result: 'not-run' }));
const scan = (over = {}) => ({ mode: 'scan', class: 'complicated', why: 'w', reframe: 'r', angles: [angle('where state lives'), angle('sync or async', 'minimal'), cross], chosen: 0, rejected: [{ angle: 1, reason: 'x' }], invertChecks: checks3, reScans: 0, ...over });

describe('strikeProblems', () => {
  test('accepts a coherent scan and a coherent skip', () => {
    assert.deepEqual(strikeProblems(scan()), []);
    assert.deepEqual(strikeProblems({ mode: 'skip', class: 'clear', why: 'rename' }), []);
  });
  test('a skip is only for clear tasks and carries no angles', () => {
    assert.match(strikeProblems({ mode: 'skip', class: 'complex', why: 'x' }).join(), /only allowed for class "clear"/);
    assert.match(strikeProblems({ mode: 'skip', class: 'clear', why: 'x', angles: [cross] }).join(), /carries no angles/);
  });
  test('a full scan needs 3 angles, a cross-domain one with its mapping, and 3 checks', () => {
    assert.match(strikeProblems(scan({ angles: [angle('a'), cross] })).join(), /at least 3 angles/);
    assert.match(strikeProblems(scan({ angles: [angle('a'), angle('b'), angle('c')] })).join(), /one cross-domain angle/);
    assert.match(strikeProblems(scan({ angles: [angle('a'), angle('b'), angle('c', 'cross-domain')] })).join(), /without both carriesOver and breaks/);
    assert.match(strikeProblems(scan({ invertChecks: checks3.slice(0, 1) })).join(), /at least 3 inversion checks/);
  });
  test('effort medium lowers the budget to 2 angles and 1 check', () => {
    assert.deepEqual(scanBudget('medium'), { angles: 2, invertChecks: 1, crossDomain: false });
    assert.deepEqual(strikeProblems(scan({ effort: 'medium', angles: [angle('a'), angle('b')], invertChecks: checks3.slice(0, 1), rejected: [] })), []);
  });
  test('catches theatre: one variable, a phantom chosen angle, chosen-and-rejected, a scanned clear task', () => {
    assert.match(strikeProblems(scan({ angles: [angle('x'), angle('x', 'minimal'), { ...cross, variable: 'x' }] })).join(), /same decision variable/);
    assert.match(strikeProblems(scan({ chosen: 7 })).join(), /chosen must index/);
    assert.match(strikeProblems(scan({ rejected: [{ angle: 0, reason: 'r' }] })).join(), /both chosen and rejected/);
    assert.match(strikeProblems(scan({ class: 'clear' })).join(), /skipped, not scanned/);
    assert.deepEqual(strikeProblems(null), ['record must be an object']);
  });
});

describe('parseStrikeLine', () => {
  test('reads both trailers and nothing else', () => {
    assert.deepEqual(parseStrikeLine('done\nSTRIKE: skip (clear) - one documented rename'), { mode: 'skip', class: 'clear', why: 'one documented rename' });
    assert.deepEqual(parseStrikeLine('STRIKE: scan - .foundry/blackboard/w/x.strike.json'), { mode: 'scan', path: '.foundry/blackboard/w/x.strike.json' });
    assert.equal(parseStrikeLine('I considered a STRIKE: scan - inline'), null);
    assert.equal(parseStrikeLine(undefined), null);
  });
});

describe('Card and block', () => {
  const reference = fs.readFileSync(path.join(REPO, REFERENCE), 'utf8');
  test('the reference is at most 120 lines and its Card at most 10', () => {
    assert.ok(reference.replace(/\n$/, '').split('\n').length <= 120);
    assert.ok(extractCard(reference).split('\n').length <= 10);
  });
  test('the Card is conditional on the opt-in marker (decision D3)', () => {
    assert.match(extractCard(reference).split('\n')[0], /only if your context contains the line `Foundry lateral: on`/);
  });
  test('applyBlock inserts once, is idempotent, rewrites a stale block and refuses duplicates', () => {
    const agent = '---\nname: a\n---\n\n# A\n\nFirst paragraph.\n\n## Rest\n';
    const once = applyBlock(agent, 'card');
    assert.equal(once.state, 'inserted');
    assert.ok(once.text.indexOf(BEGIN) > once.text.indexOf('First paragraph.'));
    assert.equal(applyBlock(once.text, 'card').state, 'current');
    assert.equal(applyBlock(once.text, 'card2').state, 'updated');
    assert.match(applyBlock(once.text + renderBlock('card'), 'card').state, /more than once/);
    assert.match(applyBlock(`${agent}${END}\n${BEGIN}\n`, 'card').state, /^error/);
  });
  test('an agent without an H1 gets the block after its first paragraph', () => {
    const out = applyBlock('---\nname: b\n---\n\nYou answer questions.\n\nMore.\n', 'card').text;
    assert.ok(out.indexOf(BEGIN) > out.indexOf('You answer questions.') && out.indexOf(BEGIN) < out.indexOf('More.'));
  });
});

describe('sync-lateral-card.mjs --check', () => {
  let root;
  before(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'foundry-lateral-'));
    const pilot = JSON.parse(fs.readFileSync(path.join(REPO, PILOT), 'utf8'));
    for (const f of [REFERENCE, PILOT, ...pilot.agents.map((a) => a.file)]) {
      fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
      fs.copyFileSync(path.join(REPO, f), path.join(root, f));
    }
  });
  after(() => fs.rmSync(root, { recursive: true, force: true }));
  const run = (...a) => spawnSync(process.execPath, [SYNC, '--root', root, ...a], { encoding: 'utf8' });

  test('exits 0 on the pilot set as committed', () => {
    const r = run('--check');
    assert.equal(r.status, 0, r.stdout);
    assert.equal((r.stdout.match(/: current/g) || []).length, 6);
  });
  test('exits 1 after a one-character edit to a block, names the file, and writes nothing', () => {
    const file = path.join(root, 'plugins/foundry-dev/agents/solution-architect.md');
    const original = fs.readFileSync(file, 'utf8');
    const edited = original.replace('400 tokens of notes', '401 tokens of notes');
    assert.notEqual(edited, original);
    fs.writeFileSync(file, edited);
    const r = run('--check');
    assert.equal(r.status, 1);
    assert.match(r.stdout, /solution-architect\.md: block stale/);
    assert.equal(fs.readFileSync(file, 'utf8'), edited, '--check must not write');
    assert.equal(run().status, 0, 'the sync mode repairs it');
    assert.equal(fs.readFileSync(file, 'utf8'), original);
    assert.equal(run('--check').status, 0);
  });
});

describe('strike-check hook', () => {
  let root;
  before(() => { root = fs.mkdtempSync(path.join(os.tmpdir(), 'foundry-strike-')); ensureDirs(root); });
  after(() => fs.rmSync(root, { recursive: true, force: true }));
  const setConfig = (cfg) => fs.writeFileSync(paths(root).config, JSON.stringify(cfg));
  const fire = (input, cwd = root, raw = null) => {
    const r = spawnSync(process.execPath, [HOOK], { input: raw ?? JSON.stringify({ cwd, hook_event_name: 'SubagentStop', ...input }), encoding: 'utf8' });
    assert.equal(r.status, 0);
    assert.equal(r.stderr, '');
    return r.stdout.trim() ? JSON.parse(r.stdout) : null;
  };
  const bare = { agent_type: 'foundry-dev:solution-architect', last_assistant_message: 'Here is the ADR.' };

  test('ships off: the default config says nothing, even for a pilot agent with no trace', () => {
    assert.equal(readConfig(root).config.lateralStrike, 'off');
    assert.deepEqual(readConfig(root).config.lateral, { enabled: false });
    setConfig({});
    assert.equal(fire(bare), null);
  });
  test('stays silent when lateral is not enabled, before init, on bad stdin, and under stop_hook_active', () => {
    setConfig({ lateralStrike: 'block', lateral: { enabled: false } });
    assert.equal(fire(bare), null);
    setConfig({ lateralStrike: 'block', lateral: { enabled: true } });
    const fresh = fs.mkdtempSync(path.join(os.tmpdir(), 'foundry-strike-noinit-'));
    assert.equal(fire(bare, fresh), null);
    assert.ok(!fs.existsSync(path.join(fresh, '.foundry')), 'must not create .foundry before init');
    fs.rmSync(fresh, { recursive: true, force: true });
    assert.equal(fire({}, root, '{not json'), null);
    assert.equal(fire({ ...bare, stop_hook_active: true }), null);
  });
  test('ignores agents outside the pilot list and replies that carry a STRIKE line', () => {
    setConfig({ lateralStrike: 'block', lateral: { enabled: true } });
    assert.equal(fire({ ...bare, agent_type: 'foundry-dev:spring-engineer' }), null);
    assert.equal(fire({ ...bare, last_assistant_message: 'ok\nSTRIKE: skip (clear) - documented rename' }), null);
  });
  test('warn adds context and never blocks; block sends the agent back once', () => {
    setConfig({ lateralStrike: 'warn', lateral: { enabled: true } });
    const warned = fire(bare);
    assert.equal(warned.decision, undefined);
    assert.match(warned.hookSpecificOutput.additionalContext, /no `STRIKE:` line/);
    setConfig({ lateralStrike: 'block', lateral: { enabled: true } });
    const blocked = fire(bare);
    assert.equal(blocked.decision, 'block');
    assert.match(blocked.reason, /solution-architect\.strike/);
  });
  test('a malformed lateral setting is refused and the safe default used', () => {
    setConfig({ lateralStrike: 'loud', lateral: true });
    const { config, issues } = readConfig(root);
    assert.equal(config.lateralStrike, 'off');
    assert.deepEqual(config.lateral, { enabled: false });
    assert.equal(issues.length, 2);
  });
});
