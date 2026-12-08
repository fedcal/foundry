#!/usr/bin/env node
// Runs the repository's unit tests once and records the result in site/scripts/data/test-count.json.
// gen-status.mjs copies that file into the status data that the home page and the READMEs are checked
// against. The build never runs the suite: refresh the figure here, then commit the file.
//   npm run refresh:tests        (from site/)
//   node site/scripts/refresh-test-count.mjs
// Exit 1 when any test fails (the failure is recorded, so the page cannot claim a clean run). Node standard library only.
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { repoRoot } from './lib/gen-util.mjs';

const COMMAND = "node --test 'plugins/*/test/*.test.mjs'";
const started = Date.now();
// The glob is passed to node unexpanded; node --test expands it on every platform.
const r = spawnSync(process.execPath, ['--test', 'plugins/*/test/*.test.mjs'], { cwd: repoRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 256 * 1024 * 1024 });
const out = `${r.stdout}\n${r.stderr}`;
const pick = (name) => {
  const m = new RegExp(`^(?:# |ℹ )${name} (\\d+)\\s*$`, 'm').exec(out);
  return m ? Number(m[1]) : null;
};
const pass = pick('pass');
const fail = pick('fail');
if (pass === null || fail === null) {
  console.error('refresh-test-count: could not read the "pass" and "fail" summary lines of node --test');
  process.exit(2);
}
const record = {
  command: COMMAND,
  passed: pass,
  failed: fail,
  date: new Date().toISOString().slice(0, 10),
  platform: { darwin: 'macOS', linux: 'Linux', win32: 'Windows' }[process.platform] ?? process.platform,
  node: process.version,
  seconds: Math.round((Date.now() - started) / 1000),
};
writeFileSync(join(repoRoot, 'site', 'scripts', 'data', 'test-count.json'), `${JSON.stringify(record, null, 2)}\n`);
console.log(`refresh-test-count: ${pass} passed, ${fail} failed on ${record.date} (${record.platform}, ${record.node}, ${record.seconds} s)`);
process.exit(fail > 0 ? 1 : 0);
