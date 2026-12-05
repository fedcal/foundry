/**
 * Which plugins are installed and enabled (ROADMAP M12). Node standard library only.
 *
 *   enabledPluginNames({root, home})   the merged enabledPlugins set, or null when no settings file
 *                                      names one (callers then treat every plugin as enabled).
 *   defaultPluginsDir()                the directory that holds foundry-core and its siblings, in
 *                                      both the repository layout (plugins/<name>/) and the cache
 *                                      layout (<marketplace>/<name>/<version>/).
 *   pluginRoots(pluginsDir)            [{ name, root }], one per plugin, highest version in a cache.
 *   packSources({pluginsDir, enabled}) [{ plugin, root, packsDir }] for every enabled plugin that
 *                                      ships a packs/ directory.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CORE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = ['.claude-plugin', 'plugin.json'];

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, '')); } catch { return null; }
}

const isDir = (p) => { try { return fs.statSync(p).isDirectory(); } catch { return false; } };

/**
 * Claude Code merges `enabledPlugins` across scopes — user, then project, then project-local — and
 * `/plugin install` records enablement in the USER file. Later scopes win, and `false` is a
 * disable, not an absence. Moved here from bin/foundry.mjs so the pack loader shares it.
 */
export function enabledPluginNames({ root = process.cwd(), home = os.homedir() } = {}) {
  const files = [
    path.join(home, '.claude', 'settings.json'),
    path.join(root, '.claude', 'settings.json'),
    path.join(root, '.claude', 'settings.local.json'),
  ];
  const state = {};
  let sawAny = false;
  for (const file of files) {
    const settings = readJson(file);
    const raw = settings && typeof settings === 'object' ? settings.enabledPlugins : null;
    if (!raw) continue;
    const entries = Array.isArray(raw) ? raw.map((k) => [k, true]) : Object.entries(raw);
    for (const [key, on] of entries) {
      state[String(key).split('@')[0]] = Boolean(on);
      sawAny = true;
    }
  }
  if (!sawAny) return null;
  return new Set(Object.entries(state).filter(([, on]) => on).map(([name]) => name));
}

/** The directory holding foundry-core and its siblings. */
export function defaultPluginsDir(coreRoot = CORE_ROOT) {
  const parent = path.dirname(coreRoot);
  const coreName = readJson(path.join(coreRoot, ...MANIFEST))?.name;
  // Cache layout: <marketplace>/<plugin>/<version>/. The parent is then named after the plugin.
  return coreName && path.basename(parent) === coreName && !fs.existsSync(path.join(parent, ...MANIFEST))
    ? path.dirname(parent)
    : parent;
}

const versionKey = (v) => v.split(/[.-]/).map((p) => (/^\d+$/.test(p) ? p.padStart(8, '0') : p)).join('.');

function asPlugin(dir) {
  if (fs.existsSync(path.join(dir, ...MANIFEST)) || isDir(path.join(dir, 'packs'))) {
    return { name: readJson(path.join(dir, ...MANIFEST))?.name ?? path.basename(dir), root: dir };
  }
  return null;
}

/** One entry per plugin; a cache directory of versions contributes its highest version only. */
export function pluginRoots(pluginsDir) {
  let names = [];
  try { names = fs.readdirSync(pluginsDir).sort(); } catch { return []; }
  const out = [];
  for (const name of names) {
    const dir = path.join(pluginsDir, name);
    if (!isDir(dir)) continue;
    const direct = asPlugin(dir);
    if (direct) { out.push(direct); continue; }
    const versions = fs.readdirSync(dir).filter((v) => isDir(path.join(dir, v)) && asPlugin(path.join(dir, v)));
    versions.sort((a, b) => versionKey(b).localeCompare(versionKey(a)));
    if (versions.length) out.push(asPlugin(path.join(dir, versions[0])));
  }
  return out;
}

/** Every enabled plugin that ships packs/. `enabled` null means every plugin found. */
export function packSources({ pluginsDir = defaultPluginsDir(), enabled = null } = {}) {
  return pluginRoots(pluginsDir)
    .filter((p) => enabled === null || enabled.has(p.name))
    .filter((p) => isDir(path.join(p.root, 'packs')))
    .map((p) => ({ plugin: p.name, root: p.root, packsDir: path.join(p.root, 'packs') }));
}
