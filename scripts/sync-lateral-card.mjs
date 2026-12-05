#!/usr/bin/env node
/**
 * Keep the "Scan wide, strike narrow" block current in the pilot agents (ROADMAP §4.1, M13).
 *
 *   node scripts/sync-lateral-card.mjs            # rewrite each pilot agent's block from the Card
 *   node scripts/sync-lateral-card.mjs --check    # write nothing; exit 1 on any missing or stale block
 *   node scripts/sync-lateral-card.mjs --root DIR # operate on another checkout (tests use a copy)
 *
 * Source: the `## Card` section of plugins/foundry-core/references/lateral-strike.md.
 * Targets: plugins/foundry-core/data/lateral-pilot.json. Never hand-edit a block.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { syncPilot } from './lib/lateral-card.mjs';

const args = process.argv.slice(2);
const check = args.includes('--check');
const rootAt = args.indexOf('--root');
const root = rootAt >= 0 ? path.resolve(args[rootAt + 1] ?? '.') : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

try {
  const { results, problems } = syncPilot(root, { check });
  for (const r of results) console.log(`  ${r.state === 'current' ? 'ok  ' : check ? '✗   ' : 'sync'} ${r.file}: ${r.state}`);
  for (const p of problems) console.log(`  ✗ ${p}`);
  process.exitCode = problems.length ? 1 : 0;
} catch (e) {
  console.log(`  ✗ ${e.message}`);
  process.exitCode = 2;
}
