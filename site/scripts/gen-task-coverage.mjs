#!/usr/bin/env node
// Fills the region between `<!-- gen:task-coverage:start -->` and `<!-- gen:task-coverage:end -->`
// in explanation/task-coverage.md (EN, IT) with the real output of scripts/task-coverage.mjs.
// `--check` exits 1 when a page differs. Node standard library only.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const check = process.argv.includes('--check');
const run = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'task-coverage.mjs')], { cwd: ROOT, encoding: 'utf8' });
const T = {
  en: (code) => `Output of \`node scripts/task-coverage.mjs\` (exit ${code}), generated from the catalogues in \`plugins/*/references/tasks.json\`:`,
  it: (code) => `Output di \`node scripts/task-coverage.mjs\` (exit ${code}), generato dai cataloghi in \`plugins/*/references/tasks.json\`:`,
};
const START = '<!-- gen:task-coverage:start -->';
const END = '<!-- gen:task-coverage:end -->';
let stale = 0;
for (const loc of ['en', 'it']) {
  const file = path.join(ROOT, 'site', 'src', 'content', 'docs', loc, 'explanation', 'task-coverage.md');
  const cur = fs.readFileSync(file, 'utf8');
  const a = cur.indexOf(START); const b = cur.indexOf(END);
  if (a === -1 || b === -1) { console.error(`${file}: markers missing`); process.exit(2); }
  const next = `${cur.slice(0, a + START.length)}\n\n${T[loc](run.status)}\n\n\`\`\`text\n${run.stdout.trimEnd()}\n\`\`\`\n\n${cur.slice(b)}`;
  if (next === cur) continue;
  stale += 1;
  if (check) console.error(`out of date: ${path.relative(ROOT, file)}`); else fs.writeFileSync(file, next);
}
if (check && stale) process.exit(1);
console.log(check ? 'task-coverage pages are current' : `updated ${stale} page(s)`);
