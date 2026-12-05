/**
 * The "Scan wide, strike narrow" Card and the generated block that carries it into agents
 * (ROADMAP §4.1, layer 2). One source — the `## Card` section of
 * plugins/foundry-core/references/lateral-strike.md — and one mechanical copy per agent.
 */
import fs from 'node:fs';
import path from 'node:path';

export const BEGIN = '<!-- foundry:lateral-strike:begin v1 -->';
export const END = '<!-- foundry:lateral-strike:end -->';
export const REFERENCE = 'plugins/foundry-core/references/lateral-strike.md';
export const PILOT = 'plugins/foundry-core/data/lateral-pilot.json';
export const CARD_MAX_LINES = 10;
export const REFERENCE_MAX_LINES = 120;

/** The Card: every line after `## Card` and its leading HTML comment, trimmed. */
export function extractCard(referenceText) {
  const text = referenceText.replace(/\r\n/g, '\n');
  const at = text.search(/^## Card\s*$/m);
  if (at < 0) throw new Error('reference has no "## Card" section');
  const lines = text.slice(at).split('\n').slice(1);
  const body = [];
  for (const line of lines) {
    if (/^## /.test(line)) break;
    if (/^<!--.*-->\s*$/.test(line)) continue;
    body.push(line);
  }
  const card = body.join('\n').trim();
  if (!card) throw new Error('the Card section is empty');
  if (card.includes(BEGIN) || card.includes(END)) throw new Error('the Card must not contain the sentinels');
  return card;
}

export function renderBlock(card) {
  return `${BEGIN}\n${card}\n${END}`;
}

/** Where the block goes in an agent with none: after the first paragraph that follows the H1, else after the frontmatter's first paragraph. */
function insertionIndex(text) {
  const fm = text.match(/^---\n[\s\S]*?\n---\n/);
  const bodyStart = fm ? fm[0].length : 0;
  const h1 = text.slice(bodyStart).search(/^# /m);
  const from = h1 >= 0 ? bodyStart + h1 : bodyStart;
  const afterHeading = h1 >= 0 ? text.indexOf('\n', from) + 1 : from;
  const para = text.slice(afterHeading).search(/\S[\s\S]*?\n\s*\n/);
  if (para < 0) return text.length;
  const start = afterHeading + para;
  const end = text.indexOf('\n\n', start);
  return end < 0 ? text.length : end + 1;
}

/** { text, state } — state is 'current', 'updated' (stale block rewritten), 'inserted' or an error string. */
export function applyBlock(agentText, card) {
  const text = agentText.replace(/\r\n/g, '\n');
  const block = renderBlock(card);
  const begins = text.split(BEGIN).length - 1;
  const ends = text.split(END).length - 1;
  if (begins > 1 || ends > 1) return { text, state: 'error: the block appears more than once' };
  if (begins !== ends) return { text, state: 'error: unbalanced sentinels' };
  if (begins === 1) {
    const b = text.indexOf(BEGIN);
    const e = text.indexOf(END) + END.length;
    if (e < b) return { text, state: 'error: end sentinel before begin sentinel' };
    if (text.slice(b, e) === block) return { text, state: 'current' };
    return { text: text.slice(0, b) + block + text.slice(e), state: 'updated' };
  }
  const at = insertionIndex(text);
  return { text: `${text.slice(0, at)}\n${block}\n${text.slice(at)}`.replace(/\n{3,}/g, '\n\n'), state: 'inserted' };
}

/** Sync every pilot agent under `root`. With check=true nothing is written. */
export function syncPilot(root, { check = false } = {}) {
  const reference = fs.readFileSync(path.join(root, REFERENCE), 'utf8');
  const problems = [];
  const refLines = reference.replace(/\n$/, '').split('\n').length;
  if (refLines > REFERENCE_MAX_LINES) problems.push(`${REFERENCE}: ${refLines} lines, over ${REFERENCE_MAX_LINES}`);
  const card = extractCard(reference);
  const cardLines = card.split('\n').length;
  if (cardLines > CARD_MAX_LINES) problems.push(`${REFERENCE}: Card has ${cardLines} lines, over ${CARD_MAX_LINES}`);
  const pilot = JSON.parse(fs.readFileSync(path.join(root, PILOT), 'utf8'));
  const results = [];
  for (const { name, file } of pilot.agents) {
    const full = path.join(root, file);
    if (!fs.existsSync(full)) { problems.push(`${file}: pilot agent ${name} does not exist`); continue; }
    const { text, state } = applyBlock(fs.readFileSync(full, 'utf8'), card);
    results.push({ file, state });
    if (state.startsWith('error')) { problems.push(`${file}: ${state}`); continue; }
    if (state === 'current') continue;
    if (check) problems.push(`${file}: block ${state === 'inserted' ? 'missing' : 'stale'}; run node scripts/sync-lateral-card.mjs`);
    else fs.writeFileSync(full, text);
  }
  return { results, problems };
}
