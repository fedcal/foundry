#!/usr/bin/env node
// Runs every site/scripts/gen-*.mjs, in name order, with the same arguments.
//   node scripts/run-gen.mjs           regenerate the committed pages
//   node scripts/run-gen.mjs --check   exit 1 if any generated page differs from what is committed
// Node standard library only.
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const generators = readdirSync(dir)
  .filter((f) => /^gen-.+\.mjs$/.test(f))
  .sort();

if (generators.length === 0) {
  console.error('run-gen: no site/scripts/gen-*.mjs found');
  process.exit(2);
}

let failed = 0;
for (const file of generators) {
  const r = spawnSync(process.execPath, [join(dir, file), ...args], { stdio: 'inherit' });
  if (r.status !== 0) {
    failed += 1;
    console.error(`run-gen: ${file} exited ${r.status ?? r.signal}`);
  }
}
if (failed > 0) {
  console.error(`run-gen: ${failed} of ${generators.length} generators failed`);
  process.exit(1);
}
console.log(`run-gen: ${generators.length} generators ok${args.includes('--check') ? ' (no drift)' : ''}`);
