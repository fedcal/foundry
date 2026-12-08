#!/usr/bin/env node
/**
 * Writes plugins/<name>/README.md for every plugin in the marketplace.
 *
 *   node scripts/gen-plugin-readmes.mjs           # write
 *   node scripts/gen-plugin-readmes.mjs --check   # exit 1 when a committed README differs
 *
 * Regions between `<!-- gen:... -->` markers come from the plugin's manifest, agents, skills and
 * hooks; the rest comes from scripts/data/plugin-readmes.json. Node standard library only.
 * Exit codes: 0 up to date or written, 1 stale (--check), 2 could not generate.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { run } from './lib/plugin-readmes.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
try {
  const stale = await run(ROOT, { check });
  if (check) {
    for (const p of stale) console.error(`stale: plugins/${p}/README.md — run: node scripts/gen-plugin-readmes.mjs`);
    if (stale.length) {
      console.error(`gen-plugin-readmes: ${stale.length} stale README(s)`);
      process.exit(1);
    }
    console.log('gen-plugin-readmes: up to date');
  } else {
    for (const p of stale) console.log(`wrote plugins/${p}/README.md`);
    if (!stale.length) console.log('gen-plugin-readmes: nothing to write');
  }
} catch (e) {
  console.error(`gen-plugin-readmes: ${e.message}`);
  process.exit(2);
}
