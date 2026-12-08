// Shared helpers for site/scripts/gen-*.mjs. Node standard library only.
//
// A generator computes { relativePath: content } pairs and hands them to `emit`, which either
// writes the files or, with --check, compares them with what is committed and exits 1 on drift.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Absolute path of the repository root (site/scripts/lib -> three levels up from this file's dir). */
export const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

/** Absolute path of the docs content root for both locales. */
export const docsRoot = join(repoRoot, 'site', 'src', 'content', 'docs');

/** Read a repository file as UTF-8 text, with LF line endings. */
export function readRepo(rel) {
  return readFileSync(join(repoRoot, rel), 'utf8').replace(/\r\n/g, '\n');
}

/**
 * Write generated files, or verify them with --check.
 * @param {string} name  generator name, for messages
 * @param {Record<string,string>} files  path relative to the repository root -> content
 * @param {string[]} argv  process.argv.slice(2)
 */
export function emit(name, files, argv) {
  const check = argv.includes('--check');
  const drift = [];
  for (const [rel, content] of Object.entries(files)) {
    const abs = join(repoRoot, rel);
    const current = existsSync(abs) ? readFileSync(abs, 'utf8').replace(/\r\n/g, '\n') : null;
    if (current === content) continue;
    if (check) {
      drift.push(rel);
    } else {
      mkdirSync(dirname(abs), { recursive: true });
      writeFileSync(abs, content);
    }
  }
  if (check && drift.length > 0) {
    console.error(`${name}: generated pages are out of date; run \`npm run gen\` in site/ and commit:`);
    for (const rel of drift) console.error(`  ${rel}`);
    process.exit(1);
  }
  console.log(`${name}: ${Object.keys(files).length} page(s) ${check ? 'match the committed files' : 'written'}`);
}

/** Quote a string as a YAML double-quoted scalar. */
export function yamlString(s) {
  return JSON.stringify(s);
}
