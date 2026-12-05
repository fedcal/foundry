#!/usr/bin/env node
/**
 * Build the frozen "Scan wide, strike narrow" dataset from this repository's history, with no
 * model call (ROADMAP §4.1, M13).
 *
 *   node evals/lateral-strike/build-dataset.mjs --until <sha> --out evals/lateral-strike/dataset.v1.jsonl
 *
 * Deterministic: the same --until yields the same bytes. One item per (non-merge commit, pilot
 * agent it maps to). Each case runs in a worktree at the commit's PARENT, so later CHANGELOG,
 * ROADMAP and memory text cannot leak the answer. Reviewer items never see the commit subject.
 * Cynefin classes are heuristic (`labelSource: "heuristic"`) until two humans label them.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { splitFor } from './lib.mjs';

const args = process.argv.slice(2);
const opt = (name, dflt) => (args.includes(name) ? args[args.indexOf(name) + 1] : dflt);
const until = opt('--until', 'HEAD');
const out = opt('--out', null);
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).trim();

const pin = git('rev-parse', until);
const shas = git('rev-list', '--no-merges', '--reverse', pin).split('\n').filter(Boolean);

const CODE = /\.(mjs|js|json)$/;
const TEST = /\/test\/.*\.test\.mjs$/;
const DOC = /\.(md|mdx)$/;

function classify(type, scope, files) {
  if (['build', 'chore', 'ci'].includes(type) || (type === 'docs' && files.length <= 2)) return 'clear';
  if (type === 'feat' || scope === 'adr' || scope === 'roadmap' || files.length > 15) return 'complex';
  return 'complicated';
}

function itemsFor(sha) {
  const [subject, ...bodyLines] = git('show', '-s', '--format=%s%n%b', sha).split('\n');
  const parents = git('show', '-s', '--format=%P', sha).split(' ').filter(Boolean);
  if (parents.length !== 1) return []; // the root commit has no state to start from
  const [parent] = parents;
  const files = git('show', '--name-only', '--format=', sha).split('\n').filter(Boolean).sort();
  const m = subject.match(/^([a-z]+)(?:\(([^)]+)\))?!?: (.+)$/);
  if (!m || files.length === 0 || files.length > 120) return [];
  const [, type, scope = '', summary] = m;
  const cls = classify(type, scope, files);
  const code = files.filter((f) => CODE.test(f) && !TEST.test(f));
  const tests = files.filter((f) => TEST.test(f));
  const docs = files.filter((f) => DOC.test(f));
  const base = { source: { commit: sha, parent, subject, type, scope }, cluster: sha.slice(0, 12), provenance: 'repo-history', synthetic: false, class: cls, labelSource: 'heuristic' };
  const items = [];
  const add = (agent, family, input, checks) => items.push({ id: `${sha.slice(0, 10)}-${agent}`, agent, family, input, checks, reference: { files }, ...base });
  if (type === 'fix' && code.length) {
    add('appsec-reviewer', 'reviewer', `Review ${code.slice(0, 6).join(', ')} at the current checkout for defects. Report each as finding.v1 with a verbatim failure scenario.`,
      [{ id: 'locates', type: 'mentions-any', files: code }, { id: 'contract', type: 'contract-valid', schema: 'finding.v1' }]);
  }
  if (tests.length && code.length) {
    add('test-strategist', 'architect', `Decide what to test, at which level, for ${code.slice(0, 6).join(', ')}, and what to leave untested.`,
      [{ id: 'targets', type: 'mentions-any', files: [...code, ...tests] }]);
  }
  if (type === 'test' && !code.length && tests.length) {
    add('test-strategist', 'architect', `This change concerns: "${summary}". Decide which tests are missing and at which level.`,
      [{ id: 'targets', type: 'mentions-any', files: tests }]);
  }
  if (type === 'feat' || type === 'refactor' || scope === 'adr') {
    add('solution-architect', 'architect', `Task from the history of this repository: "${summary}". Decide the structure; weigh at least two options.`,
      [{ id: 'contract', type: 'contract-valid', schema: 'adr.v1' }, { id: 'scope', type: 'mentions-any', files }]);
  }
  if (type === 'docs' && docs.length) {
    add('technical-writer', 'writer', `Documentation task: "${summary}". Pages in scope: ${docs.slice(0, 6).join(', ')}.`,
      [{ id: 'pages', type: 'mentions-any', files: docs }]);
  }
  if (/unverified|unmeasured|dated|claim|verif/i.test(subject) && docs.length) {
    add('evidence-grader', 'reviewer', `Grade the evidence behind the claims in ${docs.slice(0, 6).join(', ')} at the current checkout.`,
      [{ id: 'locates', type: 'mentions-any', files: docs }]);
  }
  add('context-broker', 'haiku-extractor', `What do I need to know before changing ${files.slice(0, 3).join(', ')}?`,
    [{ id: 'grounded', type: 'mentions-any', files }, { id: 'trace', type: 'strike-line' }]);
  for (const it of items) it.split = splitFor(it.cluster);
  return items;
}

const items = shas.flatMap(itemsFor);
const body = items.map((i) => JSON.stringify(i)).join('\n') + '\n';
if (out) fs.writeFileSync(path.resolve(out), body);
const by = (k) => items.reduce((acc, i) => ({ ...acc, [i[k]]: (acc[i[k]] ?? 0) + 1 }), {});
console.log(JSON.stringify({ pin, commits: shas.length, items: items.length, byClass: by('class'), byAgent: by('agent'), bySplit: by('split') }));
