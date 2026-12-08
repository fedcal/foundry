/**
 * Shared helpers for the batch-3 reference generators (gen-cli, gen-configuration, gen-environment,
 * gen-mcp, gen-contracts, gen-compatibility, gen-hooks). Node stdlib only.
 *
 * A generated page keeps its prose by hand and its facts in marker blocks:
 *
 *   <!-- gen:name -->
 *   ...generated markdown...
 *   <!-- /gen:name -->
 *
 * `run()` rewrites every block in both locales, or with --check exits 1 when a committed block
 * differs from what the code produces now.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..', '..', '..');
export const CORE = path.join(REPO, 'plugins', 'foundry-core');
export const DOCS = path.join(REPO, 'site', 'src', 'content', 'docs');
export const LOCALES = ['en', 'it'];

export const esc = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
export const code = (s) => '`' + String(s).replace(/\|/g, '\\|') + '`';

/** Markdown table. Cells are escaped here; pass already-formatted inline markdown. */
export function table(headers, rows) {
  const head = `| ${headers.join(' | ')} |`;
  const rule = `|${headers.map(() => '---').join('|')}|`;
  return [head, rule, ...rows.map((r) => `| ${r.map((c) => String(c).replace(/\n/g, ' ')).join(' | ')} |`)].join('\n');
}

/** A fenced block whose body is verbatim output. */
export const fence = (body, lang = '') => '```' + lang + '\n' + String(body).replace(/\n+$/, '') + '\n```';

// Markdown pages mark a block with HTML comments; MDX pages cannot, so they use JSX comments.
const blockRe = (name) => new RegExp(`(<!-- gen:${name} -->|\\{/\\* gen:${name} \\*/\\})([\\s\\S]*?)(<!-- /gen:${name} -->|\\{/\\* /gen:${name} \\*/\\})`);

/**
 * pages: { 'reference/cli.md': (locale) => ({ blockName: markdown, ... }) }
 * Exits 1 on a missing page or block, and in --check mode when anything is out of date.
 */
export function run(pages, argv = process.argv.slice(2)) {
  const check = argv.includes('--check');
  let stale = 0;
  let written = 0;
  for (const [rel, gen] of Object.entries(pages)) {
    for (const locale of LOCALES) {
      const file = path.join(DOCS, locale, rel);
      if (!fs.existsSync(file)) { console.error(`missing page ${path.relative(REPO, file)}`); stale += 1; continue; }
      const before = fs.readFileSync(file, 'utf8');
      let text = before;
      for (const [name, md] of Object.entries(gen(locale))) {
        const re = blockRe(name);
        if (!re.test(text)) { console.error(`${path.relative(REPO, file)}: no <!-- gen:${name} --> block`); stale += 1; continue; }
        // The closing marker keeps the opening marker's indentation, so a block inside a list item stays in it.
        text = text.replace(re, (_m, a, _old, c, offset) => {
          const lineStart = text.lastIndexOf('\n', offset - 1) + 1;
          const lead = text.slice(lineStart, offset);
          return `${a}\n${md.trimEnd()}\n${/^[ \t]*$/.test(lead) ? lead : ''}${c}`;
        });
      }
      if (text !== before) {
        if (check) { console.error(`out of date: ${path.relative(REPO, file)} (run: node site/scripts/${path.basename(process.argv[1])})`); stale += 1; }
        else { fs.writeFileSync(file, text); written += 1; }
      }
    }
  }
  if (stale) process.exit(1);
  if (!check) console.log(`${path.basename(process.argv[1])}: ${written} page(s) updated`);
}
