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
| Security-primary files inside the grep result | **79** | path filter (§3.1), `comm -12` of the two sorted lists |
| Security-primary files added by hand (not matched by the grep: helper modules, `hook-flags.js`, `release-approval-gate.js`, `gateguard-report.js`, the two root documents) | **16** | `comm -13` |
| Incidental grep matches (the word appears; the file is not about security) | **435** | `comm -23` |
| False hits inside the 79 (path matched the filter, content is not security) | **4** (`angular-developer/references/injection-context.md` = Angular dependency injection; `docs-governance`, `living-docs-governance`, `module-governance`) | read |
| **Inventory unit** | **66 assets** (an asset = one skill, agent, command, rule file, hook id or script family; a family of helper files counts once) | §3.2 table, counted with `grep -c` on the verdict column |
| Verdict totals | EXISTS 12 · PLANNED 0 · GAP 16 · DECLINE 38 | §3.3, counted with `grep -c` on the table |
| AgentShield rule-object literals | **271** lines matching `^\s*id: "` across the 15 rule modules (not de-duplicated against finding ids built in the same files; the README claims 268) | `grep -cE '^\s*id: "' rules/*.ts` |
| REQ-ECCX requirements | **30** | §4 |

The 514 figure is the brief's grep and is reported as found. Every one of ECC's 72 agents matches
(most mention "security" in a review checklist); those incidental files are not security surface
and receive one collective verdict in §3.1, not 435 rows.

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
   and `insaits-security-monitor` (a Python monitor behind a JS wrapper, off unless
   `ECC_ENABLE_INSAITS` is set; **not referenced by any of the 28 `hooks.json` entries**, so it is
   shipped but not wired by default). Every wired hook is selected by
   `ECC_HOOK_PROFILE=minimal|standard|strict` (default `standard`), can be switched off one by one
   with `ECC_DISABLED_HOOKS`, and all at once with `ECC_HOOKS_ENABLED=false`
   (`scripts/lib/hook-flags.js`); plugin options and a managed `ecc/setup.json` are fallbacks.
   Whether a variable exported inside the agent's Bash tool reaches later hook processes was
   **not tested** here; the point that stands is that the switches live outside any reviewed,
   protected file.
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

Downloaded on 2026-12-08 from commit `b0891303…` into the session scratchpad (never executed):
`README.md` (1057 lines), `package.json`, `action.yml`, `false-positive-audit.md`, the 15 rule
modules `src/rules/*.ts`, and `src/index.ts`, `src/types.ts`, `src/rules/index.ts`,
`src/fingerprint.ts`, `src/reporter/sarif.ts`, `src/reporter/score.ts`,
`src/baseline/compare.ts`, `src/policy/types.ts`, `src/runtime/policy.ts`,
`src/runtime/evaluator.ts`, `src/scanner/discovery.ts`, `src/runtime/install.ts`,
`src/supply-chain/verify.ts`. **Opened and read**: README, `package.json`, `action.yml` (inputs
and `runs`), the heading list of `false-positive-audit.md`, and `index.ts` (exit sites),
`types.ts` (finding shape), `rules/index.ts`, `fingerprint.ts`, `sarif.ts` (first 80 lines),
`score.ts` (first 60 lines), `baseline/compare.ts` (the gate function), `policy/types.ts`,
`runtime/policy.ts`. The rule modules were **grepped, not read**. Downloaded but not opened:
`runtime/evaluator.ts`, `scanner/discovery.ts` (grepped only), `runtime/install.ts`,
`supply-chain/verify.ts`. Not downloaded: the fixer, the corpus, the taint/sandbox/injection
modules, `API.md`, `CHANGELOG.md`.

Read in source (the extent of each read is stated above):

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
- **Exit codes** (`process.exit` sites in `src/index.ts`, read in context for 2, 3, 4, 5 and the
  final scan exit): `0` no critical finding; `1` usage or runtime error; `2` at least one
  critical finding (also `watch --block` on a critical in the initial scan); `3` baseline gate
  failed; `4` policy **load failure and** policy non-compliance alike; `5` supply-chain
  verification error; `6` seen for the corpus gate — the other three `6` sites and
  `runtime status --check`'s computed code were not read in context. The README documents only
  0/1/2. **A scan whose worst finding is `high` exits 0.**
- **Baseline gate** (`src/baseline/compare.ts`, `evaluateGate`): fails on new critical findings,
  new high findings, or a score drop larger than a configured maximum.
- **Suppression**: a grep of the rule modules, `index.ts`, `types.ts` and `scanner/discovery.ts`
  for `ignore|suppress` found no inline or per-finding suppression mechanism (the only
  "suppression" hits are a rule that *detects* agents told to suppress security warnings). The
  mechanisms that exist are the **baseline** and **organisation-policy exceptions**
  (`id, rule, owner, reason, expires_at` required; `scope, severity, ticket` optional), which
  waive a *policy* rule (for example `required_hooks`), not a finding. The README documents
  accuracy work as source-aware reclassification and down-weighting rather than suppression.
  This is a grep-level conclusion, not a full read.
- **Hook-script writability**: a grep for `writable|statSync|.mode` across the rule modules
  found no permission-bit check; `statSync` appears only in the discovery walk. AgentShield
  appears **not** to check who can write a hook script (grep-level conclusion).
- **Plugin provenance**: one rule, `settings-marketplace-insecure` in `rules/claude-code.ts`,
  flags `extraKnownMarketplaces` entries fetched over plain `http` or from a raw IP. No rule was
  found for unpinned marketplace refs or for `enabledPlugins` provenance (grep-level).
- **Hidden Unicode**: `rules/agents.ts` matches zero-width characters (U+200B–U+200D, U+FEFF)
  and bidirectional controls (U+202A–U+202E, U+2066–U+2069). The Unicode tag block
  (U+E0000–U+E007F) was not seen in the grep.
- **Runtime monitor policy** (`src/runtime/policy.ts`): when the policy file is missing **or
  invalid** it silently returns an allow-all default — the PreToolUse monitor fails open.

Claimed by the README and not verified by this analysis: "268 rules across 15 modules" (the same
README's summary table says 102 rules and its architecture block gives yet other per-module
numbers — the document contradicts itself); detection of the listed secret prefixes; the hook,
MCP and agent rule families; `--fix` verify-after-fix rollback; the `--opus` three-agent LLM
pipeline; taint, sandbox and injection modes; compliance mapping to SOC 2 / PCI DSS / ISO 27001;
evidence packs with SHA-256 manifests; MiniClaw's security layers.

### 2.4 AgentShield — scanned surfaces, rule categories, outputs, CI, false positives

**What it scans (README, partly confirmed by the rule-module list).** Discovery starts from
`~/.claude/` or the given path and skips generated directories (`node_modules`, build output,
worktree mirrors). File types it distinguishes include `CLAUDE.md`, `settings.json` and
`settings.local.json`, `.mcp.json`/`mcp.json`/`.claude.json`, hook manifests and the scripts they
reference, agent markdown and structured subagent JSON, slash commands (typed `command-md`),
`SKILL.md`, Codex and Hermes configuration, package-manager configuration (`.npmrc`,
`.yarnrc.yml`, `pnpm-workspace.yaml`), and persistence locations abused by recent package
campaigns (editor task files that run on folder open, workflow drop-ins, launch agents).

**Rule categories.** Fifteen modules (verified list in §2.3): secrets; permissions (wildcard
allows, missing deny list, bypass flags, destructive git, unscoped network commands); hooks
(interpolation into shell, exfiltration, silent error suppression, missing PreToolUse/Stop hooks,
remote download on session start, global package installs, container escape flags, credential
store reads, reverse shells, clipboard, log tampering); MCP (risky server kinds, `npx -y`, inline
secrets, remote transports, shell metacharacters in arguments, sensitive file arguments, binding
to all interfaces, `autoApprove`, missing timeouts), plus MCP CVE, tool-poisoning and remote
modules; package-manager hardening; skills; agents (unrestricted tools, injection surface,
auto-run instructions, hidden Unicode and comments, URL execution, time bombs, prompt reflection,
output manipulation, instructions to suppress security findings); prompt defence; Codex
(`sandbox_mode = "danger-full-access"`, unpinned MCP packages); Hermes; Claude Code settings
keys (`defaultMode`, insecure marketplaces); harness adapters.

**Severity model.** Five levels. A 0–100 score and an A–F grade per category (secrets,
permissions, hooks, MCP, agents) are derived by fixed deductions; non-secret findings in
templates, docs, plugin caches and manifests are down-weighted (0.25×–0.75×) and capped per file;
secrets are never down-weighted. Protective configuration is listed as "recognised defences" and
earns no points, so a score cannot be raised by decoration.

**Output.** Terminal, JSON (the only documented machine interface), Markdown, HTML, SARIF 2.1.0,
an evidence pack (a directory of reports with a SHA-256 manifest, redacted by default), a
remediation plan keyed by stable fingerprints, and structured logs (NDJSON/JSON).

**Exit codes.** §2.3. The convention is "2 = something critical was found" — the opposite of
Foundry's "2 = could not measure".

**CI.** A GitHub Action (`uses: affaan-m/agentshield@v1`, a moving tag) with inputs for path,
minimum severity, fail-on-findings, format, SARIF path, baseline, policy, supply-chain checks
(offline by default, online registry metadata opt-in), evidence packs and policy promotion;
outputs include score, grade, counts, baseline drift and policy status. ECC's own docs pin it
by tag, not by commit SHA.

**False-positive handling.** Process, not mechanism: a `runtimeConfidence` label on each
finding, score down-weighting by source kind, an "audit before changing a rule" checklist, a
regression requirement (one real repository and one synthetic fixture), an attack corpus that
CI must keep fully detected (`--corpus-gate`), and an issue template. There is no per-finding
suppression file; accepted findings are carried by a baseline.

**LLM and active modes.** `--opus` sends the scanned configuration to an LLM provider (Anthropic
by default; a third-party router is also offered, with a README warning that secrets must be
redacted first); `--injection`, `--sandbox` (executes hooks and observes them), `--taint`,
`--deep`. These were not read and are not assessed.

**Runtime monitor.** `agentshield runtime install` adds a PreToolUse monitor with a deny list and
rate limit; its policy loader returns allow-all when the policy file is invalid (§2.3).

### 2.5 What is enforced and what is advisory in ECC

| ECC element | Mechanism | Enforced? |
|---|---|---|
| Security guide, `SECURITY.md`, `rules/*/security.md`, security skills | text the model reads | **advisory** |
| `safety-guard` (careful / freeze / guard modes) | text; the skill says no hook ships | **advisory** |
| `block-no-verify`, `config-protection` | PreToolUse, exit 2 | **enforced** when the `standard` or `strict` profile is active and the id is not in `ECC_DISABLED_HOOKS` |
| `gateguard-fact-force` | PreToolUse deny-then-allow | enforced (quality, first touch per file) |
| `hookify-runtime` | user regex rules | enforced when valid; **fails open** on invalid rules |
| `governance-capture`, `insaits` | opt-in by environment variable | logging only / not wired |
| `mcp-health-check` | availability probe | not a security control; has a fail-open switch |
| `config-health` | SessionStart warnings | **never blocks** (always exits 0) |
| `harness-audit` "Security Guardrails" | points for files existing | measures presence, not effect |
| AgentShield scan | external CLI via unpinned `npx` | enforced only where a CI job fails on it, and then only on `critical` by default in the CLI |
| `scripts/ci/*` | ECC's own CI | enforced for the ECC repository only |

### 2.6 Foundry today (worktree `8faf139`, plus `feat/m82-shell-writes` read-only)

| Area | Foundry asset | Behaviour |
|---|---|---|
| Destructive shell | `plugins/foundry-core/hooks/guard-bash.mjs` | PreToolUse and PreSkillShellCommand on Bash and PowerShell; rules `foundry-config-write`, `rm-recursive-force`, `git-push-force`, `git-reset-hard-remote`, `git-clean-force`, `db-drop`, `chmod-777`, `curl-pipe-shell`, `history-rewrite`; deny (or ask under `enforcement: "warn"`; always deny for skill-injected commands); per-rule expiring override in `.foundry/overrides.json`; fail closed on unreadable input and on commands above 100 000 characters |
| Writes | `hooks/guard-write.mjs` | credential shapes from `lib/secrets.mjs` denied with no override; switchboard files always asked, never overridable; `protectedPaths` (CI workflows, lockfiles, migrations, lint/format/coverage configs) asked; read-before-write asked |
| Shell writes | `feat/m82-shell-writes`: `lib/shell-writes.mjs`, `lib/write-rules.mjs` | the same secret and protected-path rules applied to shell write targets and inline content; a published residual (child-process writes, 36 corpus forms) |
| Connectors | `hooks/connector-gate.mjs`, `data/outward-tools.json` | `mcp__*` calls classified `local / read / outward / irreversible`; outward and irreversible asked; unknown = outward; under `scale: enterprise` a distinct approver attestation is required |
| Settings | `.foundry/config.json` | `enforcement: gate|warn|off` (strictest wins across governing roots), `secretScan`, `readBeforeWrite`, `protectedPaths`, `connectors.gate`; fact-0009: a level never disables a gate whose own flag is on |
| Diagnostics | `bin/foundry.mjs doctor`, `lib/doctor-checks.mjs` | hook integrity manifest (`match / drift / could-not-measure`), MCP probe, hook overlap, rule files; exit 0 / 1 fail / 2 could-not-measure (fact-0012) |
| Audit | `skills/audit-agent-surface/SKILL.md` (+ `references/threat-model.md`, `hardening.md`) | **a prose procedure the model follows**, read-only, emits `finding.v1[]` + `review.v1`; covers permission mode, allow/deny, hooks and the writability of their scripts, MCP, plugin provenance, credentials; no code, no rule ids, no baseline, no SARIF |
| Contracts | `schemas/finding.v1`, `check-result.v1`, `review.v1` | `finding.v1` is closed (`additionalProperties: false`) and has no rule id, fingerprint, layer, source kind or suppression state; M63 already lists "non-breaking additions to `finding`" as pending |
| Gate telemetry | `lib/gates-report.mjs` (`foundry gates report`) | counts of blocked/escalated/overridden per built-in gate id, local only |

## 3 Inventory and per-item verdicts

### 3.1 How the inventory was built

1. The brief's grep produced 514 files. A path filter selected files whose path names a security
   topic (`security|secret|sanitiz|gateguard|shield|injection|sandbox|consent|hipaa|phi-compliance|
   owasp|unicode-safety|supply-chain|no-verify|config-protection|governance|insaits|config.health|
   harness-audit|mcp-dependency|mcp-inventory|hookify|bounty|perimeter|safety-guard|validate-hooks|
   hook-flags|issue-submission-guard|pr-burst-guard|release-approval`): 79 in the grep, 16 added
   by hand (helper modules of the same families and the two root documents) = 95 files.
2. Four of the 95 are false hits (§1.1) and are excluded.
3. The remaining files were grouped into **66 assets**: helper files of one family count once
   (gateguard = skill + hook + ten `lib/gateguard-*` modules + report + eval; config-health = four
   Python files; mcp-inventory = five files; harness-audit = command + script + consumer; hookify =
   skill + runtime hook; supply-chain IOC scan = scanner + advisory sources).
4. **The 435 incidental matches** receive one collective verdict: **DECLINE here** — they are
   agents, skills and commands whose subject is not security and that are analysed by the
   catalogue-wide parity documents (`ecc-agents.tsv`, `ecc-skills.tsv`, `ecc-commands.tsv`,
   `ecc-rules.tsv`). Counting them here would double-count them.
5. The 21 language-specific `rules/*/security.md` files and the 7 framework/domain security
   skills are **DECLINE here, routed**: they are language or domain checklists owned by the ECC
   rules and ECC skills parity documents, not by the agent-surface scanner.

### 3.2 Per-asset verdict table

| # | Asset (ECC path) | Kind | What it does | Verdict | Reference |
|---|---|---|---|---|---|
| 1 | `the-security-guide.md` | doc | agent attack-surface essay and "minimum bar" | GAP | REQ-ECCX-019, -020, -022, -023, -030 |
| 2 | `SECURITY.md` | doc | disclosure policy, official surfaces, token grep | EXISTS | `SECURITY.md` (Foundry root); the token grep is subsumed by REQ-ECCX-002 |
| 3 | `agents/security-reviewer.md` | agent | code security review | EXISTS | `plugins/foundry-dev/agents/appsec-reviewer.md` |
| 4 | `agents/opensource-sanitizer.md` | agent | pre-release leak sweep (secrets, PII, internal refs) | GAP | REQ-ECCX-011 |
| 5 | `commands/security-scan.md` | command | runs AgentShield, prioritises findings | GAP | REQ-ECCX-001 |
| 6 | `commands/harness-audit.md` + `scripts/harness-audit.js` + `scripts/lib/harness-audit-consumer.js` | command+script | 12-category readiness scorecard | DECLINE | scores file presence, not effect; `foundry doctor`, `foundry gates report` and M83 measure enforcement |
| 7 | `rules/common/security.md` | rule | generic pre-commit security checklist | EXISTS | `plugins/foundry-dev/skills/security-review/SKILL.md` |
| 8 | `rules/angular/security.md` | rule | language checklist | DECLINE | routed to ECC rules parity |
| 9 | `rules/arkts/security.md` | rule | language checklist | DECLINE | routed |
| 10 | `rules/cpp/security.md` | rule | language checklist | DECLINE | routed |
| 11 | `rules/csharp/security.md` | rule | language checklist | DECLINE | routed |
| 12 | `rules/dart/security.md` | rule | language checklist | DECLINE | routed |
| 13 | `rules/fsharp/security.md` | rule | language checklist | DECLINE | routed |
| 14 | `rules/golang/security.md` | rule | language checklist | DECLINE | routed |
| 15 | `rules/java/security.md` | rule | language checklist | DECLINE | routed |
| 16 | `rules/kotlin/security.md` | rule | language checklist | DECLINE | routed |
| 17 | `rules/nuxt/security.md` | rule | framework checklist | DECLINE | routed |
| 18 | `rules/perl/security.md` | rule | language checklist | DECLINE | routed |
| 19 | `rules/php/security.md` | rule | language checklist | DECLINE | routed |
| 20 | `rules/python/security.md` | rule | language checklist | DECLINE | routed |
| 21 | `rules/react-native/security.md` | rule | framework checklist | DECLINE | routed |
| 22 | `rules/react/security.md` | rule | framework checklist | DECLINE | routed |
| 23 | `rules/ruby/security.md` | rule | language checklist | DECLINE | routed |
| 24 | `rules/rust/security.md` | rule | language checklist | DECLINE | routed |
| 25 | `rules/swift/security.md` | rule | language checklist | DECLINE | routed |
| 26 | `rules/typescript/security.md` | rule | language checklist | DECLINE | routed |
| 27 | `rules/vue/security.md` | rule | framework checklist | DECLINE | routed |
| 28 | `rules/web/security.md` | rule | web checklist | DECLINE | routed |
| 29 | `skills/agent-security-hardening` | skill | hardening guidance for agent runtimes handling untrusted content | GAP | REQ-ECCX-023 |
| 30 | `skills/defi-amm-security` | skill | Solidity AMM checklist | DECLINE | out of the scanner's mission; routed to ECC skills parity |
| 31 | `skills/django-security` | skill | framework checklist | DECLINE | routed |
| 32 | `skills/gateguard` (+ `scripts/hooks/gateguard-fact-force.js`, ten `scripts/lib/gateguard-*.js`, `gateguard-report.js`, `dev/gateguard-eval.js`) | skill+hook | deny first edit until facts are stated | EXISTS | `plugins/foundry-core/hooks/guard-write.mjs` read-before-write (the fact-forcing question set is a quality topic for the hooks parity document) |
| 33 | `skills/healthcare-phi-compliance` | skill | PHI handling patterns | DECLINE | domain compliance; routed (Foundry: `plugins/foundry-legal/skills/privacy-review`) |
| 34 | `skills/hipaa-compliance` | skill | HIPAA entry point | DECLINE | domain compliance; routed |
| 35 | `skills/hookify-rules` + `scripts/hooks/hookify-runtime.js` | skill+hook | user-authored regex warn/block rules | GAP | REQ-ECCX-026 |
| 36 | `skills/laravel-security` | skill | framework checklist | DECLINE | routed |
| 37 | `skills/llm-trading-agent-security` | skill | wallet-holding agent controls | DECLINE | domain; routed |
| 38 | `skills/mcp-dependency-review` | skill | static review of mutable MCP package references | GAP | REQ-ECCX-010 |
| 39 | `skills/perl-security` | skill | language checklist | DECLINE | routed |
| 40 | `skills/quarkus-security` | skill | framework checklist | DECLINE | routed |
| 41 | `skills/rails-security` | skill | framework checklist | DECLINE | routed |
| 42 | `skills/safety-guard` | skill | careful / freeze / guard modes, advisory | GAP | REQ-ECCX-022 (enforced, per category) |
| 43 | `skills/security-bounty-hunter` | skill | hunt reportable vulnerabilities | DECLINE | offensive work belongs behind the engagement gate (M35 scope line read); not scanner scope |
| 44 | `skills/security-review` (+ `cloud-infrastructure-security.md`) | skill | code security checklist | EXISTS | `plugins/foundry-dev/skills/security-review/SKILL.md` |
| 45 | `skills/security-scan` | skill | AgentShield wrapper | GAP | REQ-ECCX-001 |
| 46 | `skills/springboot-security` | skill | framework checklist | DECLINE | routed |
| 47 | `skills/web-perimeter-owasp-2025-audit` | skill | passive web perimeter audit | EXISTS | `plugins/foundry-dev/skills/harden-headers/SKILL.md` (perimeter breadth beyond headers routed to ECC skills parity) |
| 48 | `skills/ecc-contribution-review` (security evidence tests) | skill | ECC's own contribution intake | DECLINE | ECC-internal process |
| 49 | hook `pre:bash:block-no-verify` | hook | blocks `--no-verify` and hooks-path redirection | GAP | REQ-ECCX-017 |
| 50 | hook `pre:config-protection` | hook | blocks edits to lint/formatter configs | EXISTS | `DEFAULT_PROTECTED_PATHS` in `plugins/foundry-core/lib/foundry.mjs` (ask, not block) |
| 51 | hook `pre:governance-capture` | hook | opt-in security event capture | GAP | REQ-ECCX-021 |
| 52 | hooks `pre:mcp-health-check` / `post:mcp-health-check` | hook | MCP availability probe | EXISTS | `plugins/foundry-core/lib/mcp-probe.mjs` via `foundry doctor` |
| 53 | `scripts/hooks/insaits-security-monitor.py` + wrapper | hook script | opt-in third-party monitor, not wired | DECLINE | Python dependency in a zero-dependency kernel; not wired even in ECC |
| 54 | `scripts/config-health.py` + `config_health_{constants,paths,scan}.py` | script | hook wiring and rule reference health | EXISTS | `foundry doctor` (`lib/doctor-checks.mjs`, `integrity.mjs`, `coexistence.mjs`) |
| 55 | `scripts/mcp-inventory.js` + `lib/mcp-inventory/*` | script | MCP server inventory across harnesses | GAP | REQ-ECCX-002 |
| 56 | `scripts/ci/check-unicode-safety.js` | CI script | hidden Unicode check | GAP | REQ-ECCX-014 |
| 57 | `scripts/ci/validate-workflow-security.js` | CI script | unsafe privileged workflow checkouts | GAP | REQ-ECCX-024 |
| 58 | `scripts/ci/scan-supply-chain-iocs.js` + `supply-chain-advisory-sources.js` | CI script | incident indicators in manifests and tool configs | GAP | REQ-ECCX-010 |
| 59 | `scripts/ci/validate-hooks.js` | CI script | `hooks.json` schema validation | EXISTS | `scripts/validate-assets.mjs` |
| 60 | `scripts/ci/issue-submission-guard.js` | CI script | issue intake abuse guard | DECLINE | repository-maintenance automation, not agent-surface security |
| 61 | `scripts/ci/pr-burst-guard.js` | CI script | PR flood guard | DECLINE | same |
| 62 | `scripts/release-approval-gate.js` | script | release approval check | EXISTS | `publish-release` runbook and `.foundry/approvals.json` two-person attestation |
| 63 | `scripts/lib/claude-dry-run-sandbox.js` | script | installer dry run over Claude state | EXISTS | `foundry uninstall` / `foundry repair` dry runs (`plugins/foundry-core/lib/install-record.mjs`) |
| 64 | `scripts/lib/install/hook-consent.js` | script | consent and capability disclosure before hooks materialise | GAP | REQ-ECCX-028 |
| 65 | `scripts/lib/hook-flags.js` | script | profiles and per-hook disable by environment | DECLINE | environment switches outside a protected file are the weakness REQ-ECCX-022/-027 remove; the useful idea (profiles) is re-specified there |
| 66 | AgentShield (external, `ecc-agentshield` 1.6.0) | external tool | configuration scanner, Action, runtime monitor | GAP | REQ-ECCX-001 … -016 |

