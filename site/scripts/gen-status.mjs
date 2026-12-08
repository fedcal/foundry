#!/usr/bin/env node
// Generates site/src/data/project-status.json: the facts the home status line and the plugin
// pages read. Every value is taken from the repository, none is typed by hand.
//   node site/scripts/gen-status.mjs           write the file
//   node site/scripts/gen-status.mjs --check   exit 1 if the committed file differs
// Node standard library only.
import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { emit, readRepo, repoRoot } from './lib/gen-util.mjs';

const core = JSON.parse(readRepo('plugins/foundry-core/.claude-plugin/plugin.json'));
const version = core.version;

// Release date: the CHANGELOG heading of the current version, "## [0.2.10] — 2026-12-08".
const heading = readRepo('CHANGELOG.md').match(new RegExp(`^## \\[${version.replace(/\./g, '\\.')}\\] [—-] (\\d{4}-\\d{2}-\\d{2})`, 'm'));
if (!heading) {
  console.error(`gen-status: CHANGELOG.md has no dated heading for ${version}`);
  process.exit(2);
}

const count = (dir) => (existsSync(join(repoRoot, dir)) ? readdirSync(join(repoRoot, dir)).length : 0);

const plugins = readdirSync(join(repoRoot, 'plugins'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(repoRoot, 'plugins', d.name, '.claude-plugin', 'plugin.json')))
  .map((d) => d.name)
  .sort()
  .map((name) => {
    const j = JSON.parse(readRepo(`plugins/${name}/.claude-plugin/plugin.json`));
    return {
      id: name,
      slug: name.replace(/^foundry-/, ''),
      version: j.version,
      status: j.metadata?.foundry?.status ?? 'unknown',
      defaultEnabled: j.defaultEnabled === true,
      agents: count(`plugins/${name}/agents`),
      skills: count(`plugins/${name}/skills`),
    };
  });

// Gate count: rows of the generated gates index.
const gatesIndex = readRepo('site/src/content/docs/en/reference/gates/index.md');
const gates = (gatesIndex.match(/^\| \[`[^`]+`\]\(\/foundry\/en\/reference\/gates\//gm) ?? []).length;

const status = {
  version,
  releaseDate: heading[1],
  preRelease: /^0\./.test(version),
  gates,
  pluginCount: plugins.length,
  plugins,
};

emit('gen-status', { 'site/src/data/project-status.json': JSON.stringify(status, null, 2) + '\n' }, process.argv.slice(2));
