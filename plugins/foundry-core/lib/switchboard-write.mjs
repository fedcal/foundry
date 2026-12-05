/**
 * Does a shell command write Foundry's switchboard: the `.foundry/` directory itself or a file
 * directly inside it (config.json, overrides.json, approvals.json — what decides whether a gate is
 * on and what it lets through)?
 *
 * guard-bash rule `foundry-config-write` used to look for the literal text `.foundry/config.json`
 * next to a write-ish word. The review of c50b36c bypassed it three ways (`cd .foundry && echo … >
 * config.json`, `cp x .foundry/`, a `conf*.json` glob) and found it denied reads (`jq …
 * .foundry/config.json`, `git diff … > f`). This module instead finds each command's WRITE
 * TARGETS and resolves them against a working directory that follows `cd`:
 *  - redirections (`>`, `>>`, `>|`, `&>`, `2>`), except duplications (`>&2`) and /dev/null;
 *  - the destination of cp, mv, install, ln, rsync (last operand, or -t/--target-directory), and
 *    every operand of mv (the source disappears), tee, touch, truncate, rm, unlink, shred;
 *  - the operands of `sed -i` / `perl -i`, and `dd of=`;
 *  - every non-parameter operand of the PowerShell write cmdlets;
 *  - a script interpreter (python, node, ruby, perl, sh -c, pwsh -c …) or `xargs`/`find -exec`
 *    whose arguments mention `.foundry` anywhere: their writes cannot be read from outside.
 * A target is protected when it resolves to `.foundry` or to a direct child of it, glob included
 * (`.foundry/conf*.json`). Subdirectories (`.foundry/memory/…`, `.foundry/scratch/…`) are not.
 * Linear in the command's length: one pass to split into words, one pass over the words; the
 * tracked working directory is capped at MAX_CWD characters.
 */
import path from 'node:path';

const CD = new Set(['cd', 'pushd', 'chdir', 'set-location', 'sl', 'push-location']);
const PREFIX = new Set(['sudo', 'command', 'builtin', 'exec', 'nohup', 'time', 'env', 'doas']);
const DEST_LAST = new Set(['cp', 'install', 'ln', 'rsync', 'scp', 'copy-item', 'cpi', 'copy', 'cpp']);
const ALL_OPERANDS = new Set(['mv', 'tee', 'touch', 'truncate', 'rm', 'unlink', 'shred', 'rmdir', 'mkdir',
  'move-item', 'mi', 'move', 'set-content', 'sc', 'add-content', 'ac', 'out-file', 'new-item', 'ni',
  'remove-item', 'ri', 'del', 'erase', 'clear-content', 'clc', 'rename-item', 'rni', 'ren', 'tee-object']);
const IN_PLACE = new Set(['sed', 'gsed', 'perl']);
const OPAQUE = new Set(['python', 'python3', 'python2', 'node', 'nodejs', 'deno', 'bun', 'ruby', 'php', 'perl',
  'sh', 'bash', 'zsh', 'dash', 'ksh', 'fish', 'pwsh', 'powershell', 'cmd', 'xargs', 'find', 'awk', 'gawk',
  'invoke-expression', 'iex', 'start-process']);
const PROTECTED = /(?:^|\/)\.foundry(?:\/[^/]*)?\/?$/i;
const SWITCHBOARD_NAME = /config|overrides|approvals|[*?[]/i;
// A tracked working directory longer than this is dropped to "unknown": otherwise `cd x; cd x; …`
// grows it on every segment and the scan turns quadratic.
const MAX_CWD = 1024;

/**
 * Split a command into segments of words in ONE linear pass, quotes removed. A separator (`&&`,
 * `||`, `;`, `|`, a newline, a lone `&`) splits only outside quotes, so `python3 -c "import os;
 * open('.foundry/config.json','w')"` stays one segment. A `>` inside quotes is text, not a
 * redirection, and is kept out of the redirection parser by a sentinel.
 */
const QUOTED_GT = '￿';
function segments(cmd) {
  const out = [];
  let ws = [];
  let cur = '';
  let quote = null;
  let started = false;
  const endWord = () => { if (started || cur) ws.push(cur); cur = ''; started = false; };
  const endSegment = () => { endWord(); if (ws.length) out.push(ws); ws = []; };
  for (let i = 0; i < cmd.length; i += 1) {
    const ch = cmd[i];
    if (quote) {
      if (ch === quote) quote = null; else cur += ch === '>' ? QUOTED_GT : ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch; started = true;
    } else if (ch === ';' || ch === '\n' || ch === '|') {
      endSegment();
      if (ch === '|' && cmd[i + 1] === '|') i += 1;
    } else if (ch === '&') {
      if (cmd[i + 1] === '&') { endSegment(); i += 1; }
      else if (cmd[i - 1] === '>' || cmd[i - 1] === '<' || cmd[i + 1] === '>') cur += ch;
      else endSegment();
    } else if (/\s/.test(ch)) {
      endWord();
    } else {
      cur += ch; started = true;
    }
  }
  endSegment();
  return out;
}

const commandName = (w) => path.posix.basename(w.replace(/\\/g, '/')).toLowerCase().replace(/\.exe$/, '');
const isOption = (w) => /^-{1,2}[A-Za-z]/.test(w) || /^\/[A-Za-z]$/.test(w);

/**
 * Resolve `target` against the virtual working directory. `cwd` is a posix path ('' is the
 * project directory) or null when a `cd` went somewhere that cannot be read ($VAR, `-`, `~`).
 */
function isProtected(target, state) {
  if (!target || target === '/dev/null' || /^nul$/i.test(target)) return false;
  const t = target.replace(/\\/g, '/');
  // A target built from a variable or a substitution cannot be read: protected whenever the
  // command names .foundry anywhere (`F=.foundry/config.json; echo x > $F`).
  if (/[$`]/.test(t)) return state.mentionsFoundry;
  if (path.posix.isAbsolute(t) || /^[A-Za-z]:\//.test(t)) return PROTECTED.test(path.posix.normalize(t));
  // After a `cd` that cannot be followed ($VAR, -, ~, or a path past MAX_CWD), a relative
  // target is protected when the cd named .foundry, or when it is named like a switchboard file
  // or is a glob that could expand to one.
  if (state.cwd === null) {
    return state.cdMentionedFoundry || PROTECTED.test(path.posix.normalize(t))
      || (!t.includes('/') && SWITCHBOARD_NAME.test(t));
  }
  return PROTECTED.test(path.posix.normalize(path.posix.join(state.cwd || '.', t)));
}

function changeDirectory(arg, state) {
  if (arg && /\.foundry/i.test(arg)) state.cdMentionedFoundry = true;
  if (!arg || arg === '-' || arg.startsWith('~') || /[$`]/.test(arg)) { state.cwd = null; return; }
  const a = arg.replace(/\\/g, '/');
  if (path.posix.isAbsolute(a) || /^[A-Za-z]:\//.test(a)) { state.cwd = a.length > MAX_CWD ? null : a; return; }
  const next = state.cwd === null ? null : path.posix.normalize(path.posix.join(state.cwd || '.', a));
  state.cwd = next !== null && next.length > MAX_CWD ? null : next;
}

/** Write targets of one segment's words, redirections first. */
function targets(ws) {
  const found = [];
  const rest = [];
  for (let i = 0; i < ws.length; i += 1) {
    const m = /^(?:\d*|&)>{1,2}\|?(.*)$/.exec(ws[i]);
    if (m && ws[i].includes('>')) {
      const t = m[1] !== '' ? m[1] : ws[i + 1];
      if (m[1] === '') i += 1;
      if (t !== undefined && !t.startsWith('&')) found.push(t);
      continue;
    }
    // A redirection glued to the end of a word: `echo x>file`.
    const glued = /^([^>]*[^>\d&])(>{1,2})(.+)$/.exec(ws[i]);
    if (glued && !glued[3].startsWith('&')) { rest.push(glued[1]); found.push(glued[3]); continue; }
    rest.push(ws[i]);
  }
  let k = 0;
  while (k < rest.length && (/^[A-Za-z_][\w]*=/.test(rest[k]) || PREFIX.has(commandName(rest[k])))) k += 1;
  const name = commandName(rest[k] || '');
  const args = rest.slice(k + 1);
  const operands = args.filter((a) => !isOption(a));
  return { name, args, operands, found };
}

export function writesSwitchboard(cmd) {
  const state = { cwd: '', cdMentionedFoundry: false, mentionsFoundry: /\.foundry/i.test(String(cmd)) };
  for (const ws of segments(String(cmd))) {
    const { name, args, operands, found } = targets(ws);
    if (CD.has(name)) { changeDirectory(operands[0], state); }
    const candidates = [...found];
    if (DEST_LAST.has(name)) {
      const t = args.findIndex((a) => a === '-t' || a === '--target-directory');
      if (t !== -1 && args[t + 1]) candidates.push(args[t + 1]);
      const eq = args.find((a) => a.startsWith('--target-directory='));
      if (eq) candidates.push(eq.slice('--target-directory='.length));
      if (operands.length) candidates.push(operands[operands.length - 1]);
    }
    if (ALL_OPERANDS.has(name)) candidates.push(...operands);
    if (IN_PLACE.has(name) && args.some((a) => /^-[A-Za-z]*i/.test(a) || a.startsWith('--in-place'))) candidates.push(...operands);
    if (name === 'dd') candidates.push(...args.filter((a) => a.startsWith('of=')).map((a) => a.slice(3)));
    if (candidates.some((t) => isProtected(t, state))) return true;
    if (OPAQUE.has(name) && args.some((a) => /\.foundry/i.test(a))) return true;
    // An opaque command run from inside .foundry/ can write there without naming it.
    if (OPAQUE.has(name) && (state.cdMentionedFoundry || (state.cwd !== null && PROTECTED.test(path.posix.normalize(state.cwd || '.'))))) return true;
  }
  return false;
}
