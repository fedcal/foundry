/**
 * Issue #159 — the CLI and the MCP server resolve the project root with one function
 * (resolveProjectRoot in lib/foundry.mjs): FOUNDRY_PROJECT_DIR pins the root, CLAUDE_PROJECT_DIR
 * and the working directory are walked up from.
 */
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolveProjectRoot } from '../lib/foundry.mjs';

const CORE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(CORE, 'bin', 'foundry.mjs');
const SERVER = path.join(CORE, 'mcp', 'server.mjs');
const dirs = [];
const tmp = (p) => { const d = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), p))); dirs.push(d); return d; };
after(() => { for (const d of dirs) fs.rmSync(d, { recursive: true, force: true }); });
const same = (a, b) => assert.equal(fs.realpathSync(a), fs.realpathSync(b));

/** An initialised project with a package directory below it. */
function project() {
  const root = tmp('foundry-root-');
  fs.mkdirSync(path.join(root, '.git'));
  fs.mkdirSync(path.join(root, '.foundry'));
  const sub = path.join(root, 'packages', 'api');
  fs.mkdirSync(sub, { recursive: true });
  return { root, sub };
}
function envWith(extra, home) {
  const env = { ...process.env, HOME: home, USERPROFILE: home, ...extra };
  for (const k of ['FOUNDRY_PROJECT_DIR', 'CLAUDE_PROJECT_DIR']) if (!(k in extra)) delete env[k];
  return env;
}
/** The root the CLI reports (`Project root:` line of `foundry help`). */
function cliRoot(cwd, extra) {
  const r = spawnSync('node', [CLI, 'help'], { cwd, env: envWith(extra, cwd), encoding: 'utf8' });
  return /^Project root: (.+)$/m.exec(r.stdout)[1].trim();
}
/** One memory_write through the real server; returns the reply text. */
function mcpWrite(cwd, extra, title = 'Root resolution probe') {
  const lines = [
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '0' } } },
    { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'memory_write', arguments: { title, body: 'Written to find out which checkout the server governs.', type: 'domain' } } },
  ].map((l) => JSON.stringify(l)).join('\n') + '\n';
  const r = spawnSync('node', [SERVER], { cwd, input: lines, env: envWith(extra, cwd), encoding: 'utf8', timeout: 10_000 });
  const reply = r.stdout.split('\n').filter(Boolean).map((l) => JSON.parse(l)).find((m) => m.id === 2);
  assert.ok(reply?.result, r.stdout + r.stderr);
  return reply.result.content[0].text;
}
const factsIn = (dir) => { try { return fs.readdirSync(path.join(dir, '.foundry', 'memory', 'facts')); } catch { return []; } };

describe('resolveProjectRoot (#159)', () => {
  test('FOUNDRY_PROJECT_DIR pins the root; CLAUDE_PROJECT_DIR and cwd are walked up from', () => {
    const { root, sub } = project();
    same(resolveProjectRoot({ env: { FOUNDRY_PROJECT_DIR: sub }, cwd: root }), sub);
    same(resolveProjectRoot({ env: { CLAUDE_PROJECT_DIR: sub }, cwd: os.tmpdir() }), root);
    same(resolveProjectRoot({ env: {}, cwd: sub }), root);
    same(resolveProjectRoot({ env: { FOUNDRY_PROJECT_DIR: sub, CLAUDE_PROJECT_DIR: root }, cwd: root }), sub);
  });

  test('the CLI and the MCP server name the same directory for the same environment', () => {
    for (const [label, mk, want] of [
      ['FOUNDRY_PROJECT_DIR set to a package directory: pinned', (p) => ({ FOUNDRY_PROJECT_DIR: p.sub }), (p) => p.sub],
      ['CLAUDE_PROJECT_DIR set to a package directory: the governing root', (p) => ({ CLAUDE_PROJECT_DIR: p.sub }), (p) => p.root],
      ['neither: walked up from the working directory', () => ({}), (p) => p.root],
    ]) {
      const p = project();
      same(cliRoot(p.sub, mk(p)), want(p));
      mcpWrite(p.sub, mk(p));
      const other = want(p) === p.root ? p.sub : p.root;
      assert.equal(factsIn(want(p)).length, 1, `${label}: the server must write under ${want(p)}`);
      assert.equal(factsIn(other).length, 0, label);
    }
  });

  test('the plugin starts its server with CLAUDE_PROJECT_DIR, so a session opened in a subdirectory finds the governing .foundry/', () => {
    const env = JSON.parse(fs.readFileSync(path.join(CORE, '.mcp.json'), 'utf8')).mcpServers.foundry.env;
    assert.deepEqual(env, { CLAUDE_PROJECT_DIR: '${CLAUDE_PROJECT_DIR}' });
  });

  test('neither entry point resolves the root on its own', () => {
    for (const rel of ['bin/foundry.mjs', 'mcp/server.mjs']) {
      const src = fs.readFileSync(path.join(CORE, rel), 'utf8');
      assert.match(src, /resolveProjectRoot\(/, rel);
      assert.doesNotMatch(src, /process\.env\.(FOUNDRY|CLAUDE)_PROJECT_DIR/, rel);
    }
  });
});
