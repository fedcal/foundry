/**
 * Does a shell command write Foundry's switchboard: the `.foundry/` directory itself or a file
 * directly inside it (config.json, overrides.json, approvals.json — what decides whether a gate is
 * on and what it lets through)? Subdirectories (`.foundry/memory/…`, `.foundry/scratch/…`) are
 * not the switchboard: memory and runbooks are written there on purpose.
 *
 * guard-bash rule `foundry-config-write` used to look for the literal text `.foundry/config.json`
 * next to a write-ish word. The review of c50b36c bypassed it (`cd .foundry && echo … >
 * config.json`, `cp x .foundry/`, a `conf*.json` glob) and found it denied reads (`jq …
 * .foundry/config.json`, `git diff … > f`). This module instead finds each command's WRITE
 * TARGETS and resolves them against a working directory that starts at the session's cwd and
 * follows `cd` (in any position: `(cd …)`, `{ cd …; }`, `then cd …`, `cd -- …`):
 *  - redirections (`>`, `>>`, `>|`, `&>`, `2>`), except duplications (`>&2`) and /dev/null;
 *  - the destination of cp, install, ln, rsync, scp (last operand, or -t/--target-directory), and
 *    every operand of mv, tee, touch, truncate, rm, unlink, shred and the PowerShell write cmdlets;
 *  - the operands of `sed -i` / `perl -i`, and `dd of=`;
 *  - a path whose directory is a glob or brace expansion that could be `.foundry` (`.f*`,
 *    `.{foundry,x}`) or is spelled with a shell escape (`.found\ry`).
 * Commands whose writes cannot be read from outside are judged by what they can see:
 *  - an interpreter (python, node, sh, pwsh …) whose script is an argument: a write when an
 *    argument names `.foundry`, or when it runs in `.foundry/` itself, or below it with an
 *    argument naming `..` or a switchboard file;
 *  - an interpreter whose script comes from stdin (no operand, `-`, a heredoc, a pipe): a write
 *    when the command names `.foundry` anywhere, heredoc body included;
 *  - `find` with -exec/-execdir/-ok/-delete/-fprint, `awk` with an output redirection, system() or
 *    -i, `xargs` running a writer: a write when the command names `.foundry`;
 *  - a target built from a variable or substitution: a write when the command names `.foundry`.
 * Not covered (no named target): curl -o, tar -C, unzip -d, git checkout, patch, and a name
 * assembled from pieces (`F=.fou; G=ndry`).
 * Linear in the command's length: one pass to split into words, one pass over the words; the
 * tracked working directory is capped at MAX_CWD characters.
 */
import path from 'node:path';

const CD = new Set(['cd', 'pushd', 'chdir', 'set-location', 'sl', 'push-location']);
const PREFIX = new Set(['sudo', 'command', 'builtin', 'exec', 'nohup', 'time', 'env', 'doas',
  '{', '}', '!', 'then', 'do', 'else', 'elif', 'if', 'while', 'until']);
const DEST_LAST = new Set(['cp', 'install', 'ln', 'rsync', 'scp', 'copy-item', 'cpi', 'copy', 'cpp']);
const ALL_OPERANDS = new Set(['mv', 'tee', 'touch', 'truncate', 'rm', 'unlink', 'shred', 'rmdir', 'mkdir',
  'move-item', 'mi', 'move', 'set-content', 'sc', 'add-content', 'ac', 'out-file', 'new-item', 'ni',
  'remove-item', 'ri', 'del', 'erase', 'clear-content', 'clc', 'rename-item', 'rni', 'ren', 'tee-object']);
const IN_PLACE = new Set(['sed', 'gsed', 'perl']);
const INTERPRETERS = new Set(['python', 'python3', 'python2', 'node', 'nodejs', 'deno', 'bun', 'ruby', 'php', 'perl',
  'sh', 'bash', 'zsh', 'dash', 'ksh', 'fish', 'pwsh', 'powershell', 'cmd', 'invoke-expression', 'iex', 'start-process']);
const WRITERS = new Set([...DEST_LAST, ...ALL_OPERANDS, ...IN_PLACE, ...INTERPRETERS, 'dd']);
const FOUNDRY = /\.foundry/i;
const SWITCHBOARD_NAME = /config|overrides|approvals|[*?[{]/i;
// A tracked working directory longer than this is dropped to "unknown": otherwise `cd x; cd x; …`
// grows it on every segment and the scan turns quadratic.
const MAX_CWD = 1024;
const QUOTED_GT = '￿';

/**
 * Split a command into segments of words in ONE linear pass, quotes removed. A separator (`&&`,
 * `||`, `;`, `|`, a newline, a lone `&`, `(`, `)`) splits only outside quotes, so `python3 -c
 * "import os; open('.foundry/config.json','w')"` stays one segment. A `>` inside quotes is text,
 * not a redirection, and is kept out of the redirection parser by a sentinel. Each segment
 * records whether it was fed by a pipe.
 */
function segments(cmd) {
  const out = [];
  let ws = [];
  let cur = '';
  let quote = null;
  let started = false;
  let piped = false;
  const endWord = () => { if (started || cur) ws.push(cur); cur = ''; started = false; };
  const endSegment = (nextPiped) => {
    endWord();
    if (ws.length) out.push({ ws, piped });
    ws = [];
    piped = nextPiped;
  };
  for (let i = 0; i < cmd.length; i += 1) {
    const ch = cmd[i];
    if (quote) {
      if (ch === quote) quote = null; else cur += ch === '>' ? QUOTED_GT : ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch; started = true;
    } else if (ch === ';' || ch === '\n' || ch === '(' || ch === ')') {
      endSegment(false);
    } else if (ch === '|') {
      if (cmd[i + 1] === '|') { endSegment(false); i += 1; } else endSegment(true);
    } else if (ch === '&') {
      if (cmd[i + 1] === '&') { endSegment(false); i += 1; }
      else if (cmd[i - 1] === '>' || cmd[i - 1] === '<' || cmd[i + 1] === '>') cur += ch;
      else endSegment(false);
    } else if (/\s/.test(ch)) {
      endWord();
    } else {
      cur += ch; started = true;
    }
  }
  endSegment(false);
  return out;
}

const commandName = (w) => path.posix.basename(w.replace(/\\/g, '/')).toLowerCase().replace(/\.exe$/, '');
const isOption = (w) => /^-{1,2}[A-Za-z]/.test(w) || /^\/[A-Za-z]$/.test(w);
const toPosix = (p) => String(p).replace(/\\/g, '/');

/** Could one shell path component (literal, glob or brace) be `name`? A leading dot must be literal. */
function componentMatches(component, name) {
  if (component.toLowerCase() === name) return true;
  const brace = /^(.*)\{([^{}]*)\}(.*)$/.exec(component);
  if (brace) return brace[2].split(',').some((alt) => componentMatches(`${brace[1]}${alt}${brace[3]}`, name));
  if (!/[*?[]/.test(component) || !component.startsWith('.')) return false;
  let re = '';
  for (const ch of component) {
    if (ch === '*') re += '.*';
    else if (ch === '?') re += '.';
    else if (ch === '[' || ch === ']') re += ch;
    else re += ch.replace(/[\\^$.|+(){}]/g, '\\$&');
  }
  try { return new RegExp(`^${re}$`, 'i').test(name); } catch { return true; }
}

/** Is a normalised posix path `.foundry` (or a glob of it) or a direct child of it? */
function isSwitchboardPath(p) {
  const parts = p.split('/').filter((x) => x && x !== '.');
  for (let i = Math.max(0, parts.length - 2); i < parts.length; i += 1) {
    if (componentMatches(parts[i], '.foundry')) return true;
  }
  return false;
}

/** The spellings a target can have: escapes removed (bash), or backslashes as separators (Windows). */
function spellings(target) {
  return [...new Set([toPosix(target), target.replace(/\\(.)/g, '$1')])];
}

const isAbsolute = (t) => path.posix.isAbsolute(t) || /^[A-Za-z]:\//.test(t);

function resolveAgainst(cwd, t) {
  if (isAbsolute(t)) return path.posix.normalize(t);
  return path.posix.normalize(path.posix.join(cwd || '.', t));
}

function isProtected(target, state) {
  if (!target || target === '/dev/null' || /^nul$/i.test(target)) return false;
  // A target built from a variable or a substitution cannot be read: protected whenever the
  // command names .foundry anywhere (`F=.foundry/config.json; echo x > $F`).
  if (/[$`]/.test(target)) return state.mentionsFoundry;
  return spellings(target).some((t) => {
    if (isAbsolute(t)) return isSwitchboardPath(path.posix.normalize(t));
    // After a `cd` that cannot be followed ($VAR, -, ~, or a path past MAX_CWD), a relative
    // target is protected when the cd named .foundry, or when it is named like a switchboard
    // file or is a glob that could expand to one.
    if (state.cwd === null) {
      return state.cdMentionedFoundry || isSwitchboardPath(path.posix.normalize(t))
        || (!t.includes('/') && SWITCHBOARD_NAME.test(t));
    }
    return isSwitchboardPath(resolveAgainst(state.cwd, t));
  });
}

function changeDirectory(arg, state) {
  if (arg && FOUNDRY.test(arg)) state.cdMentionedFoundry = true;
  if (!arg || arg === '-' || arg.startsWith('~') || /[$`]/.test(arg)) { state.cwd = null; return; }
  const a = toPosix(arg.replace(/\\(?=[^\\/])/g, ''));
  if (state.cwd === null && !isAbsolute(a)) return;
  const next = resolveAgainst(state.cwd, a);
  state.cwd = next.length > MAX_CWD ? null : next;
}

/** Where the tracked cwd sits relative to `.foundry`: 'at' it, 'below' it, or null. */
function cwdPlace(state) {
  if (state.cwd === null) return state.cdMentionedFoundry ? 'below' : null;
  const parts = state.cwd.split('/').filter((x) => x && x !== '.');
  const i = parts.findIndex((c) => componentMatches(c, '.foundry'));
  if (i === -1) return null;
  return i === parts.length - 1 ? 'at' : 'below';
}

/** A segment's words split into redirection targets and the command proper. */
function parse(ws) {
  const found = [];
  const rest = [];
  let stdinRedirect = false;
  for (let i = 0; i < ws.length; i += 1) {
    const w = ws[i];
    if (w.startsWith('<')) { stdinRedirect = true; if (/^<+-?$/.test(w)) i += 1; continue; }
    const m = /^(?:\d*|&)>{1,2}\|?(.*)$/.exec(w);
    if (m && w.includes('>')) {
      const t = m[1] !== '' ? m[1] : ws[i + 1];
      if (m[1] === '') i += 1;
      if (t !== undefined && !t.startsWith('&')) found.push(t);
      continue;
    }
    // A redirection glued to the end of a word: `echo x>file`.
    const glued = /^([^>]*[^>\d&])(>{1,2})(.+)$/.exec(w);
    if (glued && !glued[3].startsWith('&')) { rest.push(glued[1]); found.push(glued[3]); continue; }
    rest.push(w);
  }
  let k = 0;
  while (k < rest.length && (/^[A-Za-z_][\w]*=/.test(rest[k]) || PREFIX.has(commandName(rest[k])))) k += 1;
  const name = commandName(rest[k] || '');
  const args = rest.slice(k + 1);
  const operands = args.filter((a) => !isOption(a) && a !== '--');
  return { name, args, operands, found, stdinRedirect };
}

function namedTargets({ name, args, operands, found }) {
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
  return candidates;
}

/** Commands whose write targets are not on the command line. */
function opaqueWrite(seg, state) {
  const { name, args, operands } = seg;
  if (INTERPRETERS.has(name)) {
    // The script comes from stdin (a pipe, a heredoc, `<`) when there is no script operand, or
    // it is `-`. `cat … | python3 -c '…'` has its script in -c and only reads data from stdin.
    const fromStdin = !operands.length || operands[0] === '-';
    if (fromStdin && state.mentionsFoundry) return true;
    if (args.some((a) => FOUNDRY.test(a))) return true;
    const place = cwdPlace(state);
    if (place === 'at') return true;
    return place === 'below' && args.some((a) => a.includes('..') || SWITCHBOARD_NAME.test(a));
  }
  if (!state.mentionsFoundry) return false;
  if (name === 'find') return args.some((a) => /^-(exec|execdir|ok|okdir|delete|fprint|fprint0|fprintf|fls)$/.test(a));
  if (name === 'awk' || name === 'gawk') return args.some((a) => a.includes(QUOTED_GT) || /system\s*\(|^-i$|inplace/.test(a));
  if (name === 'xargs') {
    const inner = args.find((a) => !isOption(a));
    return Boolean(inner) && WRITERS.has(commandName(inner));
  }
  return false;
}

/**
 * @param {string} cmd   the command as the tool received it
 * @param {string} [cwd] the session's working directory (absolute), so a session that already
 *                       ran `cd .foundry` in an earlier call is judged from there
 */
export function writesSwitchboard(cmd, cwd = '') {
  const start = cwd ? toPosix(cwd) : '';
  const state = { cwd: start.length > MAX_CWD ? null : start, cdMentionedFoundry: false, mentionsFoundry: FOUNDRY.test(String(cmd)) };
  for (const { ws } of segments(String(cmd))) {
    const seg = parse(ws);
    if (CD.has(seg.name)) changeDirectory(seg.operands[0], state);
    if (namedTargets(seg).some((t) => isProtected(t, state))) return true;
    if (opaqueWrite(seg, state)) return true;
  }
  return false;
}
