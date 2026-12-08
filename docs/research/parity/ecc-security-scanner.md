# ECC security surface and scanner — requirements analysis (REQ-ECCX)

Status: requirements analysis, proposed, not decided. Written 2026-12-08 on branch
`research/parity-ecc-security`. Part of the parity programme (shared brief of 2026-12-08:
superpowers, ECC and claude-skills become Foundry's own requirements, never dependencies).

## 1 Header

| Field | Value |
|---|---|
| Source A | ECC (`affaan-m/ECC`, package `ecc-universal`), version **2.2.3** (`package.json`), commit **4adeee6** (local clone at `~/.claude/plugins/marketplaces/ecc`, `git log -1`) |
| Source A licence | MIT (repository `LICENSE`) |
| Source B | AgentShield (`affaan-m/agentshield`, npm `ecc-agentshield`) — **external**, not shipped in the ECC clone |
| Source B version | npm `ecc-agentshield` **1.6.0** (`npm view ecc-agentshield version`, retrieved 2026-12-08T08:16Z); repository `package.json` at HEAD also says 1.6.0 |
| Source B commit | `b0891303bdcd6037376a94263d45cfd2ff3dfb98` (default branch `main` HEAD via `gh api`, commit date 2026-09-10; retrieved 2026-12-08T08:16Z) |
| Source B licence | MIT (`gh api repos/affaan-m/agentshield` → `license.spdx_id`) |
| Foundry baseline | worktree `parity-ecc-security` at `8faf139` (branch from `phase1/integration`); M82 read-only from `feat/m82-shell-writes` |
| Method | Read-only. No ECC or AgentShield code was executed. AgentShield source was read through the GitHub API into the session scratchpad; only `README.md`, `package.json`, `action.yml` and ten `src/` files were read (listed in §2.3). Everything else about AgentShield is marked unverified. |

### 1.1 Counts (taken by command)

| Count | Value | Command |
|---|---|---|
| ECC files matching `security\|agentshield\|secret\|injection\|sandbox\|permission` (case-insensitive) under `agents skills commands rules hooks scripts` | **514** | `grep -ril '…' agents skills commands rules hooks scripts \| wc -l` |
| …by directory | agents 72, commands 32, hooks 2, rules 51, scripts 108, skills 249 | `awk -F/ '{print $1}' \| sort \| uniq -c` |
| Security-primary subset (the inventory of §3) | **95** | path regex filter, see §3.1 |
| …by directory | agents 2, commands 2, rules 22, scripts 40, skills 27, plus `SECURITY.md` and `the-security-guide.md` | same |
| Incidental matches (word appears, file is not about security) | **419** = 514 − 95 | — |

The 514 figure is the brief's grep and is reported as found. It is dominated by incidental
mentions: every one of the 72 ECC agents matches (most say "security" in a review checklist), and
249 of the skill files match. Those 419 files are not security surface; §3.1 states the rule that
separates them and gives them one collective verdict.

## 2 How the source works

(First pass, written early so the analysis survives a network failure. Expanded below.)

### 2.1 ECC's security surface is four layers that do not share a contract

1. **Guidance, advisory only.** `the-security-guide.md` (463 lines, an essay on agent attack
   surfaces: CVE-2025-59536 and CVE-2026-21852 as cited by the guide, sandboxing, deny lists,
   sanitisation of hidden Unicode and comments, least agency, logging, kill switches, memory
   poisoning, an eleven-point "minimum bar"), `SECURITY.md` (disclosure policy, official
   distribution surfaces, supply-chain rules, secrets handling, a grep one-liner for tokens in
   `~/.claude/settings.json`, triage of suspicious `<system-reminder>` blocks),
   `rules/common/security.md` plus 21 per-language `rules/*/security.md`, and the skills
   `security-review`, `agent-security-hardening`, `safety-guard` (explicitly "advisory: no hook
   ships with it"), language/framework security skills, domain skills (`hipaa-compliance`,
   `healthcare-phi-compliance`, `llm-trading-agent-security`, `defi-amm-security`), and the
   offensive-leaning `security-bounty-hunter`.
2. **Runtime hooks, partly enforced.** `hooks/hooks.json` wires 28 hook entries. The ones with a
   security effect: `block-no-verify` (blocks `--no-verify` and `core.hooksPath` redirection on
   git commands, with a documented static-model limit), `config-protection` (blocks edits to
   existing lint/formatter configs), `gateguard-fact-force` (denies the first Edit/Write/Bash per
   target until the agent states facts — a quality gate, not a security gate, but it also
   classifies destructive commands), `governance-capture` (opt-in via `ECC_GOVERNANCE_CAPTURE=1`;
   records secret detections and policy events to a state store, does not block),
   `mcp-health-check` (availability, with a fail-open switch `ECC_MCP_HEALTH_FAIL_OPEN`),
   `hookify-runtime` (user regex rules in markdown, **fails open on invalid configuration**),
   and the opt-in `insaits-security-monitor` (Python, off unless `ECC_ENABLE_INSAITS`).
   Every hook is selected by `ECC_HOOK_PROFILE=minimal|standard|strict` (default `standard`) and
   can be disabled one by one with `ECC_DISABLED_HOOKS` — environment variables, which the agent's
   own shell can set.
3. **Repository CI scripts, enforced in ECC's own CI only.** `scripts/ci/check-unicode-safety.js`,
   `validate-workflow-security.js` (rejects `pull_request_target`/`workflow_run` checkouts of PR
   code), `scan-supply-chain-iocs.js` (+ `supply-chain-advisory-sources.js`), `validate-hooks.js`,
   `issue-submission-guard.js`, `pr-burst-guard.js`, `release-approval-gate.js`. These protect the
   ECC repository, not the user's project.
4. **Configuration audits.** `scripts/config-health.py` (+ three helper modules): read-only,
   **always exit 0**, verifies that every hook command's script exists, rule references resolve
   and guards are not stale; counts what it declined to judge. `scripts/harness-audit.js`: a
   deterministic scorecard of 12 categories whose "Security Guardrails" category awards points for
   the **existence** of files (`skills/security-review/SKILL.md`, `agents/security-reviewer.md`,
   `commands/security-scan.md`, `SECURITY.md`, a `.gitignore` covering `.env`, a hook file that
   mentions `PreToolUse`). `scripts/mcp-inventory.js` (+ readers) lists MCP servers across
   harnesses. And the scanner entry points `skills/security-scan` and `commands/security-scan`,
   which **delegate entirely to AgentShield**.

### 2.2 AgentShield: what it is and where it lives

AgentShield is **not in the ECC clone**. `grep -rli agentshield` finds only documentation,
release notes, tests that assert documentation text, `.claude/workflows/ecc-pro-security-roadmap.js`,
and one evidence pair under `docs/security/evidence/` (a markdown note and a SARIF file produced
by an AgentShield run). ECC's skill and command invoke it with `npx ecc-agentshield scan`, i.e.
they download and execute an unpinned npm package at scan time. `SECURITY.md` names `ecc-agentshield`
and `github.com/affaan-m/agentshield` as the official AgentShield surface.

AgentShield is a TypeScript CLI (dependencies include `@anthropic-ai/sdk`, `chalk`, `commander`,
`zod`), also published as a GitHub Action (`action.yml`, `runs.using: node24`), with a
"MiniClaw" sandboxed agent runtime bundled, and an LLM mode.

### 2.3 AgentShield — what was read, what was verified

Read on 2026-12-08 from commit `b0891303…`: `README.md` (1057 lines), `package.json`, `action.yml`,
`src/index.ts`, `src/types.ts`, `src/rules/index.ts`, `src/fingerprint.ts`,
`src/reporter/sarif.ts`, `src/reporter/score.ts`, `src/baseline/compare.ts`,
`src/policy/types.ts`, `src/runtime/policy.ts`, `src/runtime/evaluator.ts`,
`src/scanner/discovery.ts`, `src/runtime/install.ts`, `src/supply-chain/verify.ts`.
Not read: the 15 rule modules themselves, the fixer, the corpus, `false-positive-audit.md`,
`API.md`, `CHANGELOG.md`. Rule counts below are therefore **the README's claims**, not counted.

Verified from source:

- **Rule registry** (`src/rules/index.ts`): 15 modules — secrets, permissions, hooks, mcp,
  mcp-cve, mcp-tool-poisoning, mcp-remote, package-manager, skills, agents, prompt-defense,
  codex, hermes, claude-code, harnesses.
- **Finding shape** (`src/types.ts`): `id, severity, category, title, description, file,
  runtimeConfidence?, line?, evidence?, fix?`. Severity `critical|high|medium|low|info`.
  `runtimeConfidence ∈ active-runtime | project-local-optional | template-example | docs-example |
  plugin-cache | plugin-manifest | hook-code`.
- **Fingerprint** (`src/fingerprint.ts`): `ruleId::file::sha256(evidence)[0..16]` — no line
  number, so moving a line does not churn the baseline; changing the evidence text does.
- **Score** (`src/reporter/score.ts`): starts at 100 per category; deductions critical 25,
  high 15, medium 5, low 2, info 0, multiplied by a confidence weight; template findings capped
  at 10 points per file and category. "Recognised defences" are listed and never add points.
- **SARIF** (`src/reporter/sarif.ts`): SARIF 2.1.0, `automationDetails.id
  agentshield/security-scan`, score and grade as run properties, policy violations emitted as
  extra results.
- **Exit codes** (`src/index.ts`): `0` no critical finding; `1` usage or runtime error;
  `2` at least one critical finding; `3` baseline gate failed; `4` policy **load failure or**
  policy non-compliance (the same code for both); `5` supply-chain verification error;
  `6` evidence-pack / runtime-status check failure. The README documents only 0/1/2.
  A scan with only `high` findings exits 0.
- **Suppression**: there is no inline or per-finding suppression file. The two mechanisms are a
  **baseline** (stored fingerprints; `--gate` fails on new critical/high or a score drop) and
  **organisation-policy exceptions** (`id, rule, owner, reason, expires_at` required;
  `scope, severity, ticket` optional) which waive a *policy* rule, not a finding.
- **Runtime monitor policy** (`src/runtime/policy.ts`): when the policy file is missing **or
  invalid** it silently returns an allow-all default — the PreToolUse monitor fails open.

Claimed by the README and not verified by this analysis: "268 rules across 15 modules" (the same
README's summary table says 102 rules and its architecture block gives yet other per-module
numbers — the document contradicts itself); detection of the listed secret prefixes; the hook,
MCP and agent rule families; `--fix` verify-after-fix rollback; the `--opus` three-agent LLM
pipeline; taint, sandbox and injection modes; compliance mapping to SOC 2 / PCI DSS / ISO 27001;
evidence packs with SHA-256 manifests; MiniClaw's security layers.

(Sections 3–7 follow.)
