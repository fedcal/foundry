/**
 * `tokenBudgets` (M69): validation and the warn-only comparison. No imports, so config() can use it.
 */
/* --------------------------------------------------------------- budgets */

export const STOP_UNENFORCEABLE = 'mode "stop" is not supported: no hook is verified to stop a running wave or workflow in interactive and headless mode (ROADMAP §4.12 question 9). Use "warn".';

/** Validate one tokenBudgets block. Returns { budgets, issues }; a rejected entry is dropped, never ignored silently. */
export function validateTokenBudgets(value) {
  const issues = [];
  const budgets = {};
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return { budgets, issues: ['config.json: "tokenBudgets" must be an object of { "<wave or workflow>": { "tokens": n, "mode": "warn" } }'] };
  }
  for (const [name, b] of Object.entries(value)) {
    if (name.startsWith('_')) continue;
    if (!b || typeof b !== 'object' || !Number.isFinite(b.tokens) || b.tokens <= 0) {
      issues.push(`config.json: tokenBudgets.${name}.tokens must be a positive number — entry ignored`);
    } else if (b.mode !== undefined && b.mode !== 'warn') {
      issues.push(`config.json: tokenBudgets.${name}: ${b.mode === 'stop' ? STOP_UNENFORCEABLE : `mode must be "warn", got ${JSON.stringify(b.mode)}`} — entry ignored`);
    } else if (b.scope !== undefined && !['wave', 'workflow'].includes(b.scope)) {
      issues.push(`config.json: tokenBudgets.${name}.scope must be "wave" or "workflow" — entry ignored`);
    } else {
      budgets[name] = { tokens: b.tokens, mode: 'warn', scope: b.scope ?? 'wave' };
    }
  }
  return { budgets, issues };
}

/**
 * Compare each budget with measured usage labelled for it; with none, fall back to the caller's
 * estimate and say so. Returns the warnings, each stating its basis.
 */
export function budgetWarnings(budgets, summary, estimate = () => 0) {
  const out = [];
  for (const [name, b] of Object.entries(budgets)) {
    const row = (b.scope === 'workflow' ? summary.byWorkflow : summary.byWave)[name];
    const measured = row ? row.input + row.output + row.cacheRead + row.cacheCreation : null;
    const used = measured ?? estimate(name, b);
    if (used > b.tokens) out.push({ budget: name, scope: b.scope, used, limit: b.tokens, basis: measured === null ? 'estimated' : 'measured' });
  }
  return out;
}
