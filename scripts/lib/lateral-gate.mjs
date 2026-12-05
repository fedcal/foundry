/**
 * validate-assets gate for the lateral protocol (ROADMAP M14, decision D3).
 *
 * Always enforced:
 *   - no agent file carries a static Card block (it would reach the agent when the protocol is off);
 *   - every agent in data/lateral-pilot.json exists and its frontmatter name matches;
 *   - every entry in scripts/lateral-exempt.json names a real agent, has a non-empty reason,
 *     and is not also in the pilot set (no zombie or contradictory exemptions).
 * Enforced only when data/lateral-pilot.json sets `enforceAllAgents: true` (it stays false until
 * the M13 eval decides the rollout): every agent is in the pilot set or exempt with a reason.
 *
 * Returns the drift-gate shape of scripts/validate-assets.mjs: { status, errors, unmeasured }.
 */
import fs from 'node:fs';
import path from 'node:path';
import { BEGIN, END, agentFiles, PILOT } from './lateral-card.mjs';

export const EXEMPT = 'scripts/lateral-exempt.json';

const readJson = (file) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return undefined; } };
const nameOf = (text) => /^name:\s*(.+?)\s*$/m.exec(text.split(/\n---\n/)[0])?.[1];

export function checkLateral({ root }) {
  const errors = [];
  const unmeasured = [];
  const pilot = readJson(path.join(root, PILOT));
  const exempt = readJson(path.join(root, EXEMPT));
  if (!pilot) unmeasured.push(`${PILOT} is missing or not valid JSON`);
  if (!exempt) unmeasured.push(`${EXEMPT} is missing or not valid JSON`);
  if (unmeasured.length) return { status: 'unmeasured', errors, unmeasured };

  const files = agentFiles(root);
  const names = new Map();
  for (const file of files) {
    const text = fs.readFileSync(path.join(root, file), 'utf8');
    const name = nameOf(text) ?? path.basename(file, '.md');
    names.set(name, file);
    if (text.includes(BEGIN) || text.includes(END)) errors.push(`${file}: carries a lateral-strike block; the Card is injected by hooks/lateral-inject.mjs only when lateral.enabled is true, so a static copy costs tokens when it is off`);
  }

  const inPilot = new Set();
  for (const a of pilot.agents ?? []) {
    if (inPilot.has(a.name)) errors.push(`${PILOT}: "${a.name}" is listed twice`);
    inPilot.add(a.name);
    if (!names.has(a.name)) errors.push(`${PILOT}: "${a.name}" is not an agent in this repository`);
    else if (names.get(a.name) !== a.file) errors.push(`${PILOT}: "${a.name}" is at ${names.get(a.name)}, not ${a.file}`);
  }

  const exempted = new Set();
  for (const [i, e] of (exempt.exempt ?? []).entries()) {
    const label = `${EXEMPT}: entry ${i}${e?.name ? ` ("${e.name}")` : ''}`;
    if (typeof e?.name !== 'string' || !e.name) { errors.push(`${label} has no name`); continue; }
    if (typeof e.reason !== 'string' || !e.reason.trim()) errors.push(`${label} has an empty reason`);
    if (!names.has(e.name)) errors.push(`${label} names no agent in this repository (a zombie exemption)`);
    if (inPilot.has(e.name)) errors.push(`${label} is also in the pilot set; an agent is either injected or exempt`);
    if (exempted.has(e.name)) errors.push(`${label} is listed twice`);
    exempted.add(e.name);
  }

  if (pilot.enforceAllAgents === true) {
    for (const name of [...names.keys()].sort()) {
      if (!inPilot.has(name) && !exempted.has(name)) errors.push(`${names.get(name)}: agent "${name}" is neither in the lateral pilot set nor exempt in ${EXEMPT}`);
    }
  }
  return { status: errors.length ? 'drift' : 'clean', errors, unmeasured, agentsChecked: files.length };
}
