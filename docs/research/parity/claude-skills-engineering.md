# Parity research: alirezarezvani/claude-skills, engineering slice

> Requirements analysis of the engineering half of the catalogue the maintainer calls "the 410".
> The README at the analysed commit claims 434 skills. Requirement prefix: **REQ-K410E**.

## 1. Header

| Field | Value |
|---|---|
| Source | `alirezarezvani/claude-skills`, read from the local marketplace clone `~/.claude/plugins/marketplaces/claude-code-skills` |
| Licence | MIT (repository `LICENSE`). The vendored `loop-library/` carries its own MIT licence (Forward Future) |
| Commit | `ea7b5ab` ("Merge pull request #1171 from alirezarezvani/dev"), checked with `git log --oneline -1` |
| Date of analysis | 2026-12-08 |
| Analyst | `foundry-pmo:requirements-analyst` (agent), for the maintainer |
| Slice | `engineering/` and `engineering-team/` skills (`k410-skills.eng.tsv`), **all** root agents (`k410-agents.tsv`), **all** root commands (`k410-commands.tsv`), and the repository machinery: `agent-launcher/`, `orchestration/`, `loop-library/`, `standards/`, `templates/`, `audit/`, `scripts/`, `VERIFIED.md`, and the multi-harness distribution |
| Sibling document | the business, marketing, C-level, compliance and product slice is analysed by another agent (`k410-skills.biz.tsv`); rows here that belong to that slice carry a cross-reference only |
| Overlap register | ECC 2.2.3 (`ecc-skills.tsv`, 328 rows) and superpowers 7.0.2 (`sp-skills.tsv`) were consulted by name, so a requirement is not raised twice. Each requirement in §4 has an **Overlaps** line |
| Copying rule | No source text is reproduced. Behaviour is described in Foundry's own words; skill, agent and script names are used as identifiers |

### 1.1 Counts, taken by command

| What | Command (at `ea7b5ab`) | Result |
|---|---|---|
| Skills in the whole repository, mirrors excluded | `find . -name SKILL.md \| grep -Ev "$X" \| wc -l` with `X='^\./(\.git\|\.codex\|\.codex-plugin\|\.gemini\|\.hermes\|\.vibe\|docs\|audit\|node_modules\|\.github\|\.claude)/'` | **434** (matches the README) |
| Agents in the whole repository | same filter, `-path '*/agents/*' -name '*.md'`, `CLAUDE.md` and `README.md` excluded | **137** |
| Commands in the whole repository | same filter, `-path '*/commands/*'` | **188** |
| Engineering skills in this slice | `wc -l k410-skills.eng.tsv` | **164** (153 distinct directories, plus 11 byte-identical duplicate pairs; `diff -rq` finds no difference in any pair) |
| Root agents in this slice | `wc -l k410-agents.tsv` | **35** rows (31 agent files plus `CLAUDE.md`, `personas/README.md` and `personas/TEMPLATE.md`, which are not agents and are declined as such) |
| Root commands in this slice | `wc -l k410-commands.tsv` | **39** |
| Target harnesses besides Claude Code | `TOOLS=` in `scripts/convert.sh` (7: antigravity, cursor, aider, kilocode, windsurf, opencode, augment) plus the dedicated scripts for Codex, Gemini CLI, OpenClaw, Hermes and Mistral Vibe (5) | **12**, as the README says. A 13th (Codebuff, `scripts/sync-codebuff-skills.py`) has tooling but is not advertised |
| Skills with a published trigger measurement | `audit/verified-tier/trigger_results.json`, `len(skills)` | **389** measured: 152 FIRES, 204 FLAKY, 20 SILENT, 9 PLUGIN_ONLY, 4 COMMAND_ONLY |
| Of which in this slice | same file, filtered to `engineering*` | **148** measured: 51 FIRES, 82 FLAKY, 12 SILENT, 2 COMMAND_ONLY, 1 PLUGIN_ONLY |

Verdict totals for the inventory are in §3 and are recomputed from the appendix tables by command
before every commit.

## 2. How the source works

### 2.1 Architecture in one paragraph

The repository is a single Claude Code **marketplace** of about 121 plugins (`.claude-plugin/marketplace.json`).
Each domain directory (`engineering/`, `engineering-team/`, `marketing-skill/`, ...) is both an
umbrella plugin and a parent of smaller plugins. A skill is a `SKILL.md` with `name` and
`description` frontmatter, an optional `scripts/` folder of standard-library Python tools (the repo
counts 871), `references/` loaded on demand, and `assets/`. Agents (`agents/<domain>/cs-*.md`) are
orchestrators that tell the model which scripts and references of which skills to use; personas
(`agents/personas/*.md`) are tone-and-priorities prompts. Commands are thin slash wrappers. Several
skills are **published twice** (once as a standalone plugin under `engineering/<name>/skills/<name>/`
and once inside the umbrella `engineering/skills/<name>/`); CI (`check_dual_publish.py`, gate G4)
keeps the two copies byte-identical.

### 2.2 How a skill is activated

There are four routes, and the repository measures two of them.

1. **Description matching by the model.** Claude Code lists every installed skill's name and
   description; the model decides to call the `Skill` tool. This is the default route and the one
   the trigger evals measure.
2. **Slash invocation.** Every plugin skill is also `/<plugin>:<skill>`; commands are explicit
   slash entry points. Skills marked `disable-model-invocation` are measured as COMMAND_ONLY.
3. **A prompt-time hint hook.** Twelve plugins ship a byte-identical `hooks/skill_router.py`
   registered on `UserPromptSubmit`. It matches the prompt against hand-written regular expressions
   in `hooks/skill_routes.json` and, on a match, adds one line naming the skill. It never blocks,
   fails open, emits at most one hint per plugin per prompt and each skill at most once per session,
   skips prompts beginning with `/`, makes no network or model call, costs about 30 ms, and is
   switched off with `SKILL_ROUTER=0` or a per-plugin variable. `scripts/check_skill_router.py`
   (blocking in CI) checks that every copy is identical, that every route names a skill the plugin
   ships, and that every pattern compiles.
4. **Agents and orchestrators** that name skills in their body. Nothing measures whether an agent
   is chosen for a plain-words request.

### 2.3 The trigger-testing method (VERIFIED.md and the trigger gate)

This is the strongest idea in the repository and the main requirement candidate for Foundry, so it
is described in full.

**What is measured.** Whether a skill *loads* when a user describes the task in their own words
without naming the skill, and whether it stays quiet on a near-miss request. It does not measure
whether the skill then helps; that is a separate behaviour eval (six cases).

**The run.** One trial is a headless `claude -p <prompt>` with only the skill's own plugin loaded
(`--plugin-dir`), `--max-turns 2`, in an empty temporary folder, with a throwaway configuration
directory so that no user plugin, no `CLAUDE.md` and no memory leaks in. The transcript is parsed:
the trial "fired" if it contains a `Skill` tool call for exactly that skill. A call to a sibling
skill or command of the same plugin is counted separately (PLUGIN_ONLY), because it usually means
the plugin routed the request correctly to a neighbour. Hooks are disabled in these runs.

**The cases.** Each skill has two positive prompts and one near-miss prompt in
`scripts/evals/cases/trigger_cases.json` (the tuning set) and a second, independent pair in
`heldout_cases.json`. Cases are drafted by a model from the description (`generate_trigger_cases.py`,
marked `origin: generated`), hand-written during an earlier audit (`origin: v2.14-audit`) or
corrected by a person (`origin: reviewed`). The rule for a good near miss is that it must be close
to the skill's job but outside what its description claims.

**The verdicts.** FIRES: every positive trial loaded that exact skill and the near miss loaded
nothing. FLAKY: some positives loaded it. SILENT: none did. PLUGIN_ONLY: only a sibling loaded.
COMMAND_ONLY: the skill cannot be model-invoked. `VERIFIED.md` is **generated** from
`audit/verified-tier/trigger_results.json` by `scripts/build_verified_tier.py`, which also has a
`--check` mode that fails when the page is stale or names a skill that no longer exists. The page
states the Claude Code version (2.1.317), the model (`sonnet`), the three measurement campaigns
(2026-11-03: a sweep with one run per prompt, a held-out run on rewritten descriptions, and a
"blind" run with two runs per prompt), and that two prompts per skill is a small sample.

**The pull-request gate** (`.github/workflows/trigger-gate.yml`, `scripts/evals/trigger_gate.py`).
It runs only for skills whose **name or description** changed, or new skills, because the listing is
all the model sees when choosing; a body-only edit finishes with no model call. For each such skill
it runs the base-branch description and the new description **in the same job** (so a model or CLI
change moves both arms), two runs per prompt per arm, with the prompts taken from the **base
branch's** held-out file, so a pull request cannot edit its own exam. A failing skill is re-run once
and judged on the pooled trials. Verdicts: PASS; REGRESSED (fires more than a set number of points
less often than the base, default 25); BELOW_FLOOR (a new skill under a minimum rate, default 50%,
justified as optimistic because its exam is drafted from its own new description; the library's
held-out median after a rewrite was 38%); FALSE_FIRE (fired on the near miss at least once);
NOT_MEASURED (errored, or past the skill or dollar cap; explicitly **not** a pass). The gate was
validated on four planted changes (reword PASS, vague REGRESSED, widened FALSE_FIRE, new skill PASS)
for USD 5.59 according to the evals README. Fork pull requests are skipped, because secrets are
withheld and running a stranger's plugin beside a token is unsafe.

**Cost model and rotation.** The README measures about USD 0.08 per trigger trial with one plugin
loaded and USD 0.15 with all plugins, and prices a full sweep (384 skills x 3 prompts x 2 runs) at
about USD 185. The nightly job therefore rotates 15 skills a night, capped at USD 10, covering the
library every 26 nights, and passes `--max-budget-usd` to every run. Results are committed to an
`eval-results` branch with a scoreboard that flags a skill that used to fire and stopped, or a new
false fire. (These dollar figures are the source's statements; this document did not re-measure
them.)

**The silent-skills follow-up** (`audit/silent-skill-triggers-2026-11/README.md`). After two rounds
of description rewrites, about twenty skills still never loaded: on their prompts the model
answered from its own knowledge. The authors concluded wording was not the lever and added the
prompt-hint hook of §2.2. Offline (router alone), hinted positive prompts rose from 22/42 to 36/42
on the tuning set but only 20/42 to 21/42 on the held-out set. Live, with the real CLI, the skill
loaded in 2/84 positive trials with the hook off and 24/84 with it on, with 0/21 near-miss loads in
both arms; when a hint fired the skill loaded 24 of 34 times. Changing the hint wording from "load
it before answering" to "first, before you answer or ask for missing input" moved 19/84 to 24/84.

**What the method gets right**, and what Foundry should take from it:

- it tests the *real* harness end to end, in isolation, instead of reading descriptions;
- the exam is held out from the change under test and fixed on the base branch;
- base and candidate run in the same job, so drift in the model cancels out;
- "not measured" is a failure, never a silent pass;
- every published claim names the harness version, the model, the date and the sample size;
- it costs money, and the cost is measured, capped and rotated rather than ignored;
- the follow-up measured its own fix with a hook-off control arm.

**What it gets wrong or leaves open** (carried into §6):

- Two positive prompts and one or two runs cannot separate FIRES from FLAKY with any confidence; no
  interval is reported. A "Verified" skill can be one that fired 2 of 2 times.
- The trigger gate runs with hooks off, so the hint-hook fix is not measured by the gate that
  guards descriptions.
- Agents and commands are not measured at all, so "which agent does the model delegate to" is
  untested.
- Cases are mostly model-drafted from the same description they test; only some are reviewed.
- Only `claude-review` is a required status check in `.github/branch-protection-config.json`; the
  trigger gate and the other "blocking" gates fail their job but do not by themselves stop a merge,
  and the gate passes when no token is set and has an override label.
- Other harnesses are tested only for *listing* the skills, never for loading them, while the
  README's headline promise ("we test whether each skill loads when you ask in plain words") reads
  as if it covered them.
- The live silent-skill numbers come from raw data under `audits/` that is not in the repository.

### 2.4 Validation machinery other than triggers

Blocking CI gates in `ci-quality-gate.yml` (numbered G1 to G15 by the repository): paths named in
skills and agents exist (G1, `check_paths.py`); headline counts are recomputed from the tree and
must match README, `CLAUDE.md`, marketplace and docs (G3, `derive_counters.py`); duplicate copies
are byte-identical (G4); retired model ids are rejected (G7, `check_model_freshness.py`); every
Python tool exits 0 on `--help` within 15 s (G8, `smoke_scripts.py`); tools that offer JSON output
print valid JSON in a `--sample` mode, with a grandfather list that may only shrink (G9); frontmatter
parses as YAML with the required keys (G10; descriptions over 1,536 characters only warn without
`--strict`); a plugin whose files changed must bump its version (G11); each plugin's listing size
(name plus description capped at 1,536, plus model-invocable commands) may not exceed its line in
`listing_budget_baseline.txt`, new plugins capped at 6,000 characters (G12; the 30,000-character
library total is printed but never fails); committed harness mirrors equal a fresh regeneration
(G13); the docs site builds strictly with no hard-coded counts (G14). Also blocking: skill names
must not collide with Claude Code built-ins (`check_skill_names.py`) and command references must
name a real plugin (`check_command_refs.py`). Advisory or manual only: `audit_skills.py` (always
exits 0), `review-new-skills.sh` (calls validator paths that no longer exist at this commit), the
Tessl quality score (enforced only when a repository variable is set), the dependency audit and
the link check (both end in `|| true`).

### 2.5 Multi-harness distribution

| Harness | What it receives | Generated or committed | CI |
|---|---|---|---|
| Antigravity | `SKILL.md` with name and description plus three invented fields; supporting folders copied | generated by `convert.sh` | none |
| Cursor | one `.mdc` rule per skill, description only, empty globs, not always applied; **no supporting folders** | generated | none |
| Aider | one concatenated conventions file of every skill (the docs estimate about 41K lines), loaded always | generated | none |
| Kilo Code | one rule per skill with **no frontmatter**, so nothing to match on | generated | none |
| Windsurf, OpenCode, Augment | `SKILL.md` with name and description, folders copied (Augment's docs describe a different layout than the script writes) | generated | none |
| Codex | skill folders by link plus a `skills-index.json` (433 entries, 28 duplicate names); installer copies into the Codex home | committed links | install smoke in a fresh home, listing only |
| Gemini CLI | skill folders by link; root agents and most root commands are also linked in **as if they were skills**, keeping Claude-only fields | committed | listing of the committed mirror; the installer itself is not run |
| Hermes, Mistral Vibe | links, no conversion; the committed Vibe mirror uses a nested layout Vibe does not discover by default | committed | fresh sync into a temporary home |
| OpenClaw | links into its workspace; the scan also picks up mirror copies and a test fixture | not mirrored | none |
| Codebuff (not advertised) | wraps the Vibe sync | — | none |

Common facts: only `SKILL.md` content travels. **Agents, commands, hooks and plugin manifests
reach no other harness**, so every hook-based behaviour (the security write hook, the prompt-hint
router, memory hooks) and every subagent orchestrator exists only on Claude Code. Two harness pages
(Hermes, Vibe) carry an honest "what works" table; the README and the install guide carry no
equivalent statement for the other ten. Install checks pin the CLI versions and also run weekly on
the latest versions, with model credentials stripped, so they prove a skill is *listed*, never
that it *loads*.

### 2.6 The other repository directories

- **`agent-launcher/`** scaffolds hosted ("managed") agents in the user's own Anthropic account
  through six phases (orchestrator, interview, stage-launch, grade-iterate, run-without-you,
  wrap-up). It never calls the API itself: it writes payloads and a resumable `curl` script that the
  user runs with their own key, and validates payloads with scripts that exit non-zero on limits and
  on a leaked key prefix. The grading loop (rubric, at most 20 iterations, terminal states
  satisfied / max iterations / failed / interrupted) runs inside the hosted service. Its six skills
  sit in the business inventory (`k410-skills.biz.tsv`), so they are not counted again here.
- **`orchestration/ORCHESTRATION.md`** is a prose protocol: persona chooses *who*, skills choose
  *how*, task agents choose *what*; four patterns (solo sprint, domain deep-dive, multi-agent
  handoff, skill chain); a free-text handoff block. Nothing is validated; its skill count is stale.
- **`loop-library/`** is a vendored copy of an external MIT loop catalogue. It holds no loops
  locally; it reads a live web catalogue and must say so when it cannot. Its value is the
  **loop-termination contract**: every loop names its end states (success, clean no-op, blocked,
  approval required, exhausted, stagnated), and an error or an exhausted budget is never reported
  as success. It refuses to invent budgets and uses a user-supplied limit or a no-progress stop.
- **`standards/`** (communication, documentation, git, quality, security) states rules as
  "Required", but no hook or CI job enforces any of them, and the repository's own root
  `CLAUDE.md` (908 lines) breaks its 200-line documentation rule.
- **`templates/`** defines the agent shape (a `cs-` name, a "use when" description with an example,
  at least three workflows, success metrics). Newer agents do not follow it.
- **`audit/`** holds eight dated audits: a 324-skill rubric audit that found eleven correctness
  defects (newgen-2026-06); two "agentic readiness" rubric audits that score goal intake,
  decomposition, deterministic execution, verification, loop discipline and close-out, and found
  loop discipline to be the library-wide gap (engineering-agentic-2026-07, pm-product-agentic-2026-07);
  a productivity audit; an adopt-the-idea-not-the-package assessment of an external human-review
  tool (human-review-2026-08); a pull-request stream triage; the verified tier; and the silent
  triggers record.

### 2.7 Enforced versus advised

| Mechanism | Enforced how | Advisory only |
|---|---|---|
| Trigger gate | fails the job on REGRESSED, BELOW_FLOOR, FALSE_FIRE, NOT_MEASURED | not a required check; override label; passes without a token; forks skipped |
| `VERIFIED.md` | generated, `--check` for staleness | sample size too small for the word "verified" |
| Prompt-hint router | copies byte-identical, routes compile (CI) | hint only; the model may ignore it (10 of 34 hinted trials did) |
| security-guidance hook | `PreToolUse` on Write/Edit exits 2 on the first match per file and rule per session | substring patterns; repeats allowed; off by variable |
| Script-backed skills (agent-harness, agent-regression-evals, agent-run-forensics, human-gate, commit-craft, coding-agent-rollout, memory-engineering, spec-driven-workflow, tc-tracker, skill-tester) | exit codes block **if the model runs the script** | nothing forces the model to run it |
| Prose-only skills (karpathy-coder gate, focused-fix, strict-api, zero-hallucination-coder, minimalist, self-eval, adversarial-reviewer, grill-me) | — | entirely advisory |
| `standards/` | — | entirely advisory despite "Required" |
| Multi-harness | mirror freshness and listing smoke for 4 of 12 harnesses | loading on other harnesses is untested and unstated |

The pattern matters for Foundry: the source **measures** activation well but **enforces** behaviour
almost nowhere outside one write hook. Foundry is the mirror image: it enforces with hooks
(`stop-verify`, `guard-write`, `guard-bash`, `subagent-firewall`) but has never measured whether its
own skills and agents are chosen. The requirements below take the measurement and keep the
enforcement.

## 3. Inventory

Verdict tables are in Appendix A; totals are computed in §3.1 (to be added).

## 4. Requirements

(in progress)

## Appendix A. Per-item verdicts

The "Trigger (source)" column is the source's own latest measurement from `audit/verified-tier/trigger_results.json` (Claude Code 2.1.317, sonnet, 2 positive + 1 near-miss prompt). It is reported, not re-measured.

### A.1 Engineering skills (164)

| # | Item | Path | Trigger (source) | Verdict | Foundry reference / REQ | Reason |
|---|---|---|---|---|---|---|
| 1 | `a11y-audit` | `engineering-team/a11y-audit/skills/a11y-audit/SKILL.md` | FIRES | **EXISTS** | foundry-dev/skills/audit-accessibility; agents/accessibility-engineer | WCAG 2.2 AA audit with axe pass plus manual checks; Foundry adds the manual SCs automation cannot do |
| 2 | `google-workspace-cli` | `engineering-team/google-workspace-cli/skills/google-workspace-cli/SKILL.md` | FIRES | **DECLINE** | — | Workspace tenant administration is IT operations, not the engineering owner; vendor CLI wrapper; no Foundry owner in the plugin map (§3) |
| 3 | `browserstack` | `engineering-team/playwright-pro/skills/browserstack/SKILL.md` | FIRES | **DECLINE** | — | Vendor grid (BrowserStack) wrapper; cross-browser matrix is a pipeline parameter owned by e2e-engineer |
| 4 | `coverage` | `engineering-team/playwright-pro/skills/coverage/SKILL.md` | FLAKY | **EXISTS** | foundry-quality/agents/test-strategist; skills/test-plan | Coverage treated as a diagnostic, risk-driven; overlaps ECC e2e-testing |
| 5 | `fix` | `engineering-team/playwright-pro/skills/fix/SKILL.md` | FLAKY | **EXISTS** | foundry-quality/skills/quarantine-flaky; agents/e2e-engineer | Flaky protocol with owner and deadline |
| 6 | `generate` | `engineering-team/playwright-pro/skills/generate/SKILL.md` | FLAKY | **EXISTS** | foundry-quality/agents/e2e-engineer | Journey selection, state-based waits; overlaps ECC e2e-testing and the e2e-runner agent |
| 7 | `migrate` | `engineering-team/playwright-pro/skills/migrate/SKILL.md` | FIRES | **DECLINE** | — | One-off framework migration (Cypress/Selenium to Playwright); low recurring value; e2e-engineer covers the target state |
| 8 | `pw-init` | `engineering-team/playwright-pro/skills/pw-init/SKILL.md` | FIRES | **EXISTS** | foundry-quality/agents/e2e-engineer | Suite set-up is the first step of the e2e protocol |
| 9 | `pw-review` | `engineering-team/playwright-pro/skills/pw-review/SKILL.md` | FLAKY | **EXISTS** | foundry-quality/agents/e2e-engineer | Review against sleeps, stubbing policy, artefact capture |
| 10 | `pw` | `engineering-team/playwright-pro/skills/pw/SKILL.md` | PLUGIN_ONLY | **DECLINE** | — | Umbrella router skill; replaced by REQ-K410E-004 (deterministic hint) rather than a skill that costs listing budget |
| 11 | `report` | `engineering-team/playwright-pro/skills/report/SKILL.md` | FIRES | **DECLINE** | — | Summarising a run is the test runner reporter's job; foundry-quality e2e-engineer already requires trace/video/console capture on failure, and no Foundry gate consumes a prose summary |
| 12 | `testrail` | `engineering-team/playwright-pro/skills/testrail/SKILL.md` | FLAKY | **DECLINE** | — | Vendor test-management sync (TestRail); connector domain, not in the M70 catalogue request list |
| 13 | `extract` | `engineering-team/self-improving-agent/skills/extract/SKILL.md` | FIRES | **EXISTS** | foundry-core/agents/runbook-author | Recurring fix becomes a runbook, not an auto-generated skill; skill authoring itself is REQ-K410E-008 |
| 14 | `memory-review` | `engineering-team/self-improving-agent/skills/memory-review/SKILL.md` | FLAKY | **EXISTS** | foundry-core/agents/memory-curator | Review, dedupe, retire facts; budgeted index |
| 15 | `memory-status` | `engineering-team/self-improving-agent/skills/memory-status/SKILL.md` | FLAKY | **EXISTS** | foundry-core/skills/memory; mcp memory_index | Index token budget and fact counts |
| 16 | `promote` | `engineering-team/self-improving-agent/skills/promote/SKILL.md` | FIRES | **GAP** | REQ-K410E-015 | Promotion from a remembered fact to an enforced rule needs a ladder that ends in a hook rule plus a test, not a CLAUDE.md line |
| 17 | `remember` | `engineering-team/self-improving-agent/skills/remember/SKILL.md` | SILENT | **EXISTS** | foundry-core/skills/memory; hooks/prompt-context.mjs (M09 correction candidates) | Foundry stores corrections as reviewable candidates, never automatic facts |
| 18 | `self-improving-agent` | `engineering-team/self-improving-agent/skills/self-improving-agent/SKILL.md` | COMMAND_ONLY | **EXISTS** | foundry-core/skills/memory; agents/memory-curator | Curation; Foundry declines auto-promotion (§9 instincts row) |
| 19 | `adversarial-reviewer` | `engineering-team/skills/adversarial-reviewer/SKILL.md` | FLAKY | **DECLINE** | — | Hostile reviewer personas: Foundry's evidence review discards personas and unanchored self-critique (§4.1); adversarial verification of findings already exists in foundry-audit-sweep |
| 20 | `ai-security` | `engineering-team/skills/ai-security/SKILL.md` | FLAKY | **EXISTS** | foundry-ai/skills/harden-prompt; foundry-legal/agents/ai-governance-analyst | Injection resistance and governance; MITRE ATLAS mapping is not cited — noted in §6 |
| 21 | `aws-solution-architect` | `engineering-team/skills/aws-solution-architect/SKILL.md` | FLAKY | **EXISTS** | foundry-ops/agents/cloud-architect | Provider-neutral target choice with exit cost |
| 22 | `azure-cloud-architect` | `engineering-team/skills/azure-cloud-architect/SKILL.md` | FLAKY | **EXISTS** | foundry-ops/agents/cloud-architect | As above |
| 23 | `cloud-security` | `engineering-team/skills/cloud-security/SKILL.md` | FLAKY | **DECLINE** | — | Live cloud-tenant posture scanning needs tenant credentials and a connector tier; IaC-side misconfiguration is covered by foundry-ops iac-engineer (policy-as-code). M36 is offensive testing, not posture. Residual recorded in §6 (W-E9) |
| 24 | `code-reviewer` | `engineering-team/skills/code-reviewer/SKILL.md` | FLAKY | **GAP** | REQ-K410E-012 | No general-purpose change reviewer in Foundry; overlaps ECC code-reviewer and superpowers requesting-code-review |
| 25 | `email-template-builder` | `engineering-team/skills/email-template-builder/SKILL.md` | FIRES | **DECLINE** | — | Transactional e-mail templating is product feature work for one vendor set; no recurring check |
| 26 | `embedded-iot-mentor` | `engineering-team/skills/embedded-iot-mentor/SKILL.md` | FIRES | **DECLINE** | — | Embedded/IoT is beyond the planning horizon (no stack milestone) |
| 27 | `engineering-skills` | `engineering-team/skills/engineering-skills/SKILL.md` | FLAKY | **DECLINE** | — | Router meta-skill; REQ-K410E-004 replaces the pattern |
| 28 | `epic-design` | `engineering-team/skills/epic-design/SKILL.md` | FIRES | **DECLINE** | — | Visual/cinematic landing design is out of mission (Foundry critiques interaction, not decoration: ux-architect) |
| 29 | `gcp-cloud-architect` | `engineering-team/skills/gcp-cloud-architect/SKILL.md` | FLAKY | **EXISTS** | foundry-ops/agents/cloud-architect | As 21 |
| 30 | `incident-commander` | `engineering-team/skills/incident-commander/SKILL.md` | FLAKY | **EXISTS** | foundry-quality/skills/postmortem; agents/sre-planner | Operational incident roles, severity, blameless review |
| 31 | `incident-response` | `engineering-team/skills/incident-response/SKILL.md` | FLAKY | **PLANNED** | M39 Incident response and DFIR | Security breach response with evidence preservation (RFC 3227 order) |
| 32 | `ms365-tenant-manager` | `engineering-team/skills/ms365-tenant-manager/SKILL.md` | FLAKY | **DECLINE** | — | Microsoft 365 tenant administration: IT operations, no Foundry owner; AD hosts are M41 |
| 33 | `named-persona-adversarial-review` | `engineering-team/skills/named-persona-adversarial-review/SKILL.md` | FLAKY | **DECLINE** | — | Named-person personas (§4.1 evidence: personas are a strong negative for accuracy) |
| 34 | `red-green-proof` | `engineering-team/skills/red-green-proof/SKILL.md` | FIRES | **GAP** | REQ-K410E-010 | Fail-first evidence for a bug fix; overlaps superpowers test-driven-development / systematic-debugging |
| 35 | `red-team` | `engineering-team/skills/red-team/SKILL.md` | FIRES | **PLANNED** | M35 Red-team process; M36 Red-team depth | Behind engagement.v1 authorization gate in foundry-core |
| 36 | `security-pen-testing` | `engineering-team/skills/security-pen-testing/SKILL.md` | FLAKY | **PLANNED** | M36 Red-team depth | Web/API phase at method level, gated |
| 37 | `senior-architect` | `engineering-team/skills/senior-architect/SKILL.md` | FLAKY | **EXISTS** | foundry-dev/agents/solution-architect; skills/write-adr | Two-option minimum, weighted attributes, adr.v1 |
| 38 | `senior-backend` | `engineering-team/skills/senior-backend/SKILL.md` | SILENT | **EXISTS** | foundry-dev/agents/spring-engineer, fastapi-engineer, python-engineer; PLANNED M46 | Node/TS backend is M46 |
| 39 | `senior-computer-vision` | `engineering-team/skills/senior-computer-vision/SKILL.md` | FLAKY | **DECLINE** | — | Computer vision training is beyond horizon; foundry-data ml-engineer covers classical ML discipline only |
| 40 | `senior-data-engineer` | `engineering-team/skills/senior-data-engineer/SKILL.md` | FIRES | **GAP** | REQ-K410E-024 | Data-pipeline engineering (orchestrated DAGs, ELT, data contracts) has no Foundry owner or milestone |
| 41 | `senior-data-scientist` | `engineering-team/skills/senior-data-scientist/SKILL.md` | SILENT | **EXISTS** | foundry-data/agents/data-analyst; model-evaluator | Effect size with CI, leakage, subgroup analysis |
| 42 | `senior-devops` | `engineering-team/skills/senior-devops/SKILL.md` | SILENT | **EXISTS** | foundry-ops (pipeline-engineer, iac-engineer, container-engineer, kubernetes-engineer) | Split across owners deliberately |
| 43 | `senior-frontend` | `engineering-team/skills/senior-frontend/SKILL.md` | SILENT | **EXISTS** | foundry-dev/agents/angular-engineer, frontend-performance-engineer; PLANNED M45 | React/Next.js is M45 |
| 44 | `senior-fullstack` | `engineering-team/skills/senior-fullstack/SKILL.md` | FLAKY | **DECLINE** | — | Umbrella persona duplicating 37/38/43; stack choice is evaluate-technology |
| 45 | `senior-ml-engineer` | `engineering-team/skills/senior-ml-engineer/SKILL.md` | FLAKY | **EXISTS** | foundry-data/agents/mlops-engineer; foundry-ai/agents/rag-engineer | Serving, monitoring, rollback |
| 46 | `senior-prompt-engineer` | `engineering-team/skills/senior-prompt-engineer/SKILL.md` | FLAKY | **EXISTS** | foundry-ai/agents/prompt-engineer, llm-evaluator | Prompt as source with eval diff |
| 47 | `senior-qa` | `engineering-team/skills/senior-qa/SKILL.md` | FLAKY | **EXISTS** | foundry-quality/agents/test-strategist, e2e-engineer; PLANNED M45 | React testing specifics are M45 |
| 48 | `senior-secops` | `engineering-team/skills/senior-secops/SKILL.md` | SILENT | **EXISTS** | foundry-dev/agents/appsec-reviewer; skills/security-review | ASVS 5.0 mapped findings, verification gate |
| 49 | `senior-security` | `engineering-team/skills/senior-security/SKILL.md` | FLAKY | **EXISTS** | foundry-dev/skills/threat-model; agents/security-architect | STRIDE per boundary, mitigation bound to a test; DREAD is not used (deliberately) |
| 50 | `stripe-integration-expert` | `engineering-team/skills/stripe-integration-expert/SKILL.md` | FIRES | **DECLINE** | — | Single payment vendor integration; money movement is a Tier 2 connector action (M17) |
| 51 | `tdd-guide` | `engineering-team/skills/tdd-guide/SKILL.md` | SILENT | **GAP** | REQ-K410E-010 | Test-first workflow is the superpowers dependency being removed; the fail-first proof requirement lives here, the TDD discipline in the superpowers parity document |
| 52 | `tech-stack-evaluator` | `engineering-team/skills/tech-stack-evaluator/SKILL.md` | FLAKY | **EXISTS** | foundry-research/skills/evaluate-technology; agents/tech-scout | Fixed weights, maintenance signals, exit cost |
| 53 | `threat-detection` | `engineering-team/skills/threat-detection/SKILL.md` | FIRES | **PLANNED** | M38 Detection engineering | Sigma/ATT&CK linting; IOC sweeping is M39 territory |
| 54 | `snowflake-development` | `engineering-team/snowflake-development/skills/snowflake-development/SKILL.md` | FLAKY | **DECLINE** | — | Single data-warehouse vendor; folded into the research question of REQ-K410E-024 |
| 55 | `agent-harness` | `engineering/agent-harness/skills/agent-harness/SKILL.md` | FIRES | **EXISTS** | foundry-core/skills/orchestrate; agents/foundry-orchestrator; hooks/stop-verify.mjs | Goal to waves with gates and verification before done |
| 56 | `agent-memory` | `engineering/agent-memory/skills/agent-memory/SKILL.md` | FIRES | **GAP** | REQ-K410E-015 | Provenance trace from an enforced rule back to the correction that created it |
| 57 | `agent-regression-evals` | `engineering/agent-regression-evals/skills/agent-regression-evals/SKILL.md` | FLAKY | **EXISTS** | foundry-ai/skills/build-eval-suite; agents/llm-evaluator | Paired comparison with uncertainty; overlaps ECC agent-eval, eval-harness |
| 58 | `agent-run-forensics` | `engineering/agent-run-forensics/skills/agent-run-forensics/SKILL.md` | FIRES | **GAP** | REQ-K410E-011 | Session forensics against the transcript; overlaps superpowers diagnosing-superpowers, ECC agent-introspection-debugging |
| 59 | `agenthub` | `engineering/agenthub/skills/agenthub/SKILL.md` | SILENT | **GAP** | REQ-K410E-016 | Best-of-N in worktrees selected by an executable check |
| 60 | `board` | `engineering/agenthub/skills/board/SKILL.md` | FIRES | **EXISTS** | foundry-core mcp blackboard_write/blackboard_read | Typed blackboard instead of a free-text board |
| 61 | `eval` | `engineering/agenthub/skills/eval/SKILL.md` | FLAKY | **GAP** | REQ-K410E-016 | Selection by metric or judge; Foundry allows only executable selection or a calibrated judge |
| 62 | `hub-init` | `engineering/agenthub/skills/hub-init/SKILL.md` | FIRES | **GAP** | REQ-K410E-016 | Competition set-up is part of the parallel-attempts mode |
| 63 | `hub-run` | `engineering/agenthub/skills/hub-run/SKILL.md` | FLAKY | **GAP** | REQ-K410E-016 | End-to-end run of the mode |
| 64 | `hub-status` | `engineering/agenthub/skills/hub-status/SKILL.md` | FLAKY | **GAP** | REQ-K410E-016 | Progress view; M66 office would render it |
| 65 | `merge` | `engineering/agenthub/skills/merge/SKILL.md` | FLAKY | **GAP** | REQ-K410E-016 | Land the winner, archive losers, clean worktrees |
| 66 | `spawn` | `engineering/agenthub/skills/spawn/SKILL.md` | FLAKY | **GAP** | REQ-K410E-016 | Spawn isolated attempts (isolation: worktree) |
| 67 | `ar-loop` | `engineering/autoresearch-agent/skills/ar-loop/SKILL.md` | FLAKY | **GAP** | REQ-K410E-017 | Scheduled loop iterations; schedule is a configuration of the loop, gated by budget |
| 68 | `ar-resume` | `engineering/autoresearch-agent/skills/ar-resume/SKILL.md` | FLAKY | **GAP** | REQ-K410E-017 | Resume from branch and results history |
| 69 | `ar-run` | `engineering/autoresearch-agent/skills/ar-run/SKILL.md` | FLAKY | **GAP** | REQ-K410E-017 | One keep/revert iteration |
| 70 | `ar-status` | `engineering/autoresearch-agent/skills/ar-status/SKILL.md` | FIRES | **GAP** | REQ-K410E-017 | Results view |
| 71 | `autoresearch-agent` | `engineering/autoresearch-agent/skills/autoresearch-agent/SKILL.md` | SILENT | **GAP** | REQ-K410E-017 | Metric-driven keep/revert optimisation; foundry-dev optimise-query is the one existing instance |
| 72 | `setup` | `engineering/autoresearch-agent/skills/setup/SKILL.md` | FIRES | **GAP** | REQ-K410E-017 | Experiment definition: target, eval command, metric, direction |
| 73 | `behuman` | `engineering/behuman/skills/behuman/SKILL.md` | FIRES | **DECLINE** | — | Conversational tone persona; out of mission |
| 74 | `book-to-skill` | `engineering/book-to-skill/skills/book-to-skill/SKILL.md` | FIRES | **GAP** | REQ-K410E-008 | Documents as an input to skill authoring (optional ingestion step) |
| 75 | `boost-asio-pro` | `engineering/boost-asio-pro/SKILL.md` | FIRES | **DECLINE** | — | C++ networking is beyond the planning horizon (no C++ stack milestone) |
| 76 | `caveman` | `engineering/caveman/skills/caveman/SKILL.md` | FLAKY | **DECLINE** | — | Terse output mode: a style, not a check; Foundry's lever on cost is M88 (measured overhead), not prose compression of answers |
| 77 | `chaos-engineering` | `engineering/chaos-engineering/skills/chaos-engineering/SKILL.md` | FLAKY | **GAP** | REQ-K410E-021 | Fault-injection experiments with steady state, abort criteria and blast radius |
| 78 | `claude-coach` | `engineering/claude-coach/skills/claude-coach/SKILL.md` | FIRES | **DECLINE** | — | Coaching on using Claude; out of mission |
| 79 | `cloud-finops` | `engineering/cloud-finops/skills/cloud-finops/SKILL.md` | not measured | **EXISTS** | foundry-economics/agents/finops-analyst | Cost drivers, commitments, waste; anomaly thresholds included |
| 80 | `code-tour` | `engineering/code-tour/skills/code-tour/SKILL.md` | FLAKY | **DECLINE** | — | Duplicate of ECC code-tour; owned by the ECC parity analysis |
| 81 | `coding-agent-rollout` | `engineering/coding-agent-rollout/skills/coding-agent-rollout/SKILL.md` | FLAKY | **EXISTS** | foundry-core/skills/audit-agent-surface | Settings linting (blanket allows, pre-approved destructive commands, credentials, unapproved MCP/plugins) is what audit-agent-surface audits; team adoption tracking is declined |
| 82 | `collab-proof` | `engineering/collab-proof/skills/collab-proof/SKILL.md` | FIRES | **DECLINE** | — | Contribution split narrative: no decision depends on it; REQ-K410E-011 keeps the evidence part |
| 83 | `commit-craft` | `engineering/commit-craft/skills/commit-craft/SKILL.md` | FLAKY | **EXISTS** | foundry-dev/skills/secret-hygiene (references/prevention.md: pre-commit and CI gates) | Staged-secret blocking is the pre-commit layer of secret-hygiene; commit splitting and message linting are owned by the ECC parity analysis (git-workflow, conventional-commit-review) |
| 84 | `data-quality-auditor` | `engineering/data-quality-auditor/skills/data-quality-auditor/SKILL.md` | FLAKY | **EXISTS** | foundry-data/skills/explore-dataset; agents/data-analyst | Profiling, missing values, outliers, leakage |
| 85 | `deep-learning-book` | `engineering/deep-learning-book/skills/deep-learning-book/SKILL.md` | FLAKY | **DECLINE** | — | Book study guide; out of mission |
| 86 | `demo-video` | `engineering/demo-video/skills/demo-video/SKILL.md` | FLAKY | **DECLINE** | — | Demo-video production; M86 covers Foundry's own demo, not a user capability |
| 87 | `docker-development` | `engineering/docker-development/skills/docker-development/SKILL.md` | FLAKY | **EXISTS** | foundry-ops/skills/containerise; agents/container-engineer | Image hardening, SIGTERM, size |
| 88 | `feature-flags-architect` | `engineering/feature-flags-architect/skills/feature-flags-architect/SKILL.md` | FLAKY | **GAP** | REQ-K410E-020 | Flag owner, expiry and stale-flag detection |
| 89 | `grill-me` | `engineering/grill-me/skills/grill-me/SKILL.md` | FLAKY | **DECLINE** | — | Interrogation of the user in a loop; superpowers brainstorming parity owns the elicitation pattern; requirements-analyst already rejects ambiguity with exact questions |
| 90 | `grill-with-docs` | `engineering/grill-with-docs/skills/grill-with-docs/SKILL.md` | FIRES | **GAP** | REQ-K410E-014 | Plan checked against accepted ADRs and glossary facts |
| 91 | `handoff` | `engineering/handoff/skills/handoff/SKILL.md` | FIRES | **EXISTS** | foundry-core/skills/handoff (handoff.v2) | Artifact-referencing handoff within budget |
| 92 | `helm-chart-builder` | `engineering/helm-chart-builder/skills/helm-chart-builder/SKILL.md` | FIRES | **EXISTS** | foundry-ops/agents/kubernetes-engineer | Workload hardening; a dedicated chart linter is not present (noted §6) |
| 93 | `hivemind` | `engineering/hivemind/SKILL.md` | FIRES | **DECLINE** | — | Delegation to another harness's free workers: unbounded third-party executors, credential and data-custody exposure; M68 routing is the sanctioned cost lever |
| 94 | `human-gate` | `engineering/human-gate/skills/human-gate/SKILL.md` | FIRES | **GAP** | REQ-K410E-025 | Enforced sign-off record (named reviewer, no open blocker, artifact unchanged since review); M17 plans an approver ledger only for Tier 2 connector actions |
| 95 | `i18n-localization` | `engineering/i18n-localization/skills/i18n-localization/SKILL.md` | FIRES | **GAP** | REQ-K410E-022 | i18n completeness checks |
| 96 | `karpathy-coder` | `engineering/karpathy-coder/skills/karpathy-coder/SKILL.md` | FIRES | **GAP** | REQ-K410E-012 | Diff discipline metrics |
| 97 | `kubernetes-operator` | `engineering/kubernetes-operator/skills/kubernetes-operator/SKILL.md` | FIRES | **DECLINE** | — | Kubernetes operator/CRD authoring is niche; kubernetes-engineer covers workloads |
| 98 | `llm-cost-optimizer` | `engineering/llm-cost-optimizer/skills/llm-cost-optimizer/SKILL.md` | FIRES | **EXISTS** | foundry-economics/agents/ai-cost-controller; skills/ai-spend-report | Prices only from pricing.json; cache break-even |
| 99 | `llm-wiki` | `engineering/llm-wiki/skills/llm-wiki/SKILL.md` | FIRES | **DECLINE** | — | Personal knowledge vault; Foundry memory is project-scoped by design |
| 100 | `memory-engineering` | `engineering/memory-engineering/skills/memory-engineering/SKILL.md` | FIRES | **EXISTS** | foundry-ai/agents/agent-architect | State object and memory design for the user's agents |
| 101 | `minimalist` | `engineering/minimalist/SKILL.md` | SILENT | **GAP** | REQ-K410E-012 | Overbuild as a measured diff property, not a style instruction |
| 102 | `mobile-release` | `engineering/mobile-release/skills/mobile-release/SKILL.md` | not measured | **PLANNED** | M54 Store release | Store release with hotfix lane and kill switch |
| 103 | `prompt-governance` | `engineering/prompt-governance/skills/prompt-governance/SKILL.md` | FIRES | **EXISTS** | foundry-ai/skills/harden-prompt; agents/prompt-engineer | Prompt versioning with eval diff before ship |
| 104 | `readme-polish` | `engineering/readme-polish/SKILL.md` | not measured | **EXISTS** | foundry-research/skills/write-readme | First-success gate; Foundry rejects badge walls |
| 105 | `security-guidance` | `engineering/security-guidance/skills/security-guidance/SKILL.md` | FIRES | **GAP** | REQ-K410E-019 | Write-time insecure-pattern warning hook |
| 106 | `skill-retro` | `engineering/skill-retro/skills/skill-retro/SKILL.md` | FIRES | **GAP** | REQ-K410E-009 | Evidence-backed asset retro from local session history |
| 107 | `skillopt-sleep` | `engineering/skillopt-sleep/skills/skillopt-sleep/SKILL.md` | FIRES | **DECLINE** | — | Automatic self-modification from logged sessions: §9 declines automatic instincts (privacy and injection); REQ-K410E-009 keeps the evidence half |
| 108 | `agent-designer` | `engineering/skills/agent-designer/SKILL.md` | FLAKY | **EXISTS** | foundry-ai/agents/agent-architect; skills/design-agent-tools | Topology choice and safety envelope |
| 109 | `agent-regression-evals` | `engineering/skills/agent-regression-evals/SKILL.md` | not measured | **EXISTS** | foundry-ai/skills/build-eval-suite | Duplicate copy of row 57 |
| 110 | `agent-run-forensics` | `engineering/skills/agent-run-forensics/SKILL.md` | not measured | **GAP** | REQ-K410E-011 | Duplicate copy of row 58 |
| 111 | `agent-workflow-designer` | `engineering/skills/agent-workflow-designer/SKILL.md` | FLAKY | **EXISTS** | foundry-ai/agents/agent-architect | As 108 |
| 112 | `api-design-reviewer` | `engineering/skills/api-design-reviewer/SKILL.md` | FLAKY | **EXISTS** | foundry-dev/skills/design-api-contract, evolve-schema | Breaking-change classification, CI gates |
| 113 | `api-test-suite-builder` | `engineering/skills/api-test-suite-builder/SKILL.md` | FLAKY | **EXISTS** | foundry-quality/agents/contract-tester; skills/test-plan | Contract tests with stated limits |
| 114 | `browser-automation` | `engineering/skills/browser-automation/SKILL.md` | FLAKY | **DECLINE** | — | General scraping/form automation: terms-of-service and legal exposure; out of mission |
| 115 | `changelog-generator` | `engineering/skills/changelog-generator/SKILL.md` | FLAKY | **EXISTS** | foundry-oss/agents/release-communicator; skills/version-bump; foundry-ops/skills/release | SemVer from the real diff |
| 116 | `chaos-engineering` | `engineering/skills/chaos-engineering/SKILL.md` | not measured | **GAP** | REQ-K410E-021 | Duplicate copy of row 77 |
| 117 | `ci-cd-pipeline-builder` | `engineering/skills/ci-cd-pipeline-builder/SKILL.md` | FLAKY | **EXISTS** | foundry-ops/skills/scaffold-pipeline; agents/pipeline-engineer | SHA-pinned actions |
| 118 | `cloud-finops` | `engineering/skills/cloud-finops/SKILL.md` | not measured | **EXISTS** | foundry-economics/agents/finops-analyst | Duplicate copy of row 79 |
| 119 | `codebase-onboarding` | `engineering/skills/codebase-onboarding/SKILL.md` | SILENT | **DECLINE** | — | Duplicate of ECC codebase-onboarding; owned by the ECC parity analysis; foundry-core context-broker covers task-scoped orientation |
| 120 | `coding-agent-rollout` | `engineering/skills/coding-agent-rollout/SKILL.md` | not measured | **EXISTS** | foundry-core/skills/audit-agent-surface | Duplicate copy of row 81 |
| 121 | `commit-craft` | `engineering/skills/commit-craft/SKILL.md` | not measured | **EXISTS** | foundry-dev/skills/secret-hygiene | Duplicate copy of row 83 |
| 122 | `database-designer` | `engineering/skills/database-designer/SKILL.md` | FLAKY | **EXISTS** | foundry-dev/agents/database-architect | Schema design, keys, indexes |
| 123 | `database-schema-designer` | `engineering/skills/database-schema-designer/SKILL.md` | FLAKY | **EXISTS** | foundry-dev/agents/database-architect; skills/write-migration | ERD/DDL and migration plan |
| 124 | `dependency-auditor` | `engineering/skills/dependency-auditor/SKILL.md` | FLAKY | **EXISTS** | foundry-dev/agents/supply-chain-guardian; foundry-legal/skills/licence-audit | Reachability triage, licence compatibility |
| 125 | `engineering-advanced-skills` | `engineering/skills/engineering-advanced-skills/SKILL.md` | COMMAND_ONLY | **DECLINE** | — | Router meta-skill (as 27) |
| 126 | `env-secrets-manager` | `engineering/skills/env-secrets-manager/SKILL.md` | FLAKY | **EXISTS** | foundry-dev/skills/secret-hygiene | Rotation order, history scan, prevention gates |
| 127 | `feature-flags-architect` | `engineering/skills/feature-flags-architect/SKILL.md` | not measured | **GAP** | REQ-K410E-020 | Duplicate copy of row 88 |
| 128 | `focused-fix` | `engineering/skills/focused-fix/SKILL.md` | FLAKY | **EXISTS** | foundry-core/agents/context-broker; hooks/guard-write.mjs (read-before-write) | Map before change is enforced by the read-before-write gate |
| 129 | `full-page-screenshot` | `engineering/skills/full-page-screenshot/SKILL.md` | FLAKY | **DECLINE** | — | Screenshot tooling; a harness/browser capability, not a Foundry check |
| 130 | `game-universe-studio` | `engineering/skills/game-universe-studio/SKILL.md` | not measured | **DECLINE** | — | Game prototyping and asset generation; out of mission |
| 131 | `git-worktree-manager` | `engineering/skills/git-worktree-manager/SKILL.md` | FLAKY | **DECLINE** | — | Worktree isolation is native (isolation: worktree, WorktreeCreate); port and env allocation is application-specific |
| 132 | `i18n-localization` | `engineering/skills/i18n-localization/SKILL.md` | not measured | **GAP** | REQ-K410E-022 | Duplicate copy of row 95 |
| 133 | `interview-system-designer` | `engineering/skills/interview-system-designer/SKILL.md` | FIRES | **DECLINE** | — | Hiring-loop design is an HR workflow outside the engineering slice; M28 covers job ads, onboarding/offboarding and AI-screening flags only. Business-slice document carries the analysis |
| 134 | `kubernetes-operator` | `engineering/skills/kubernetes-operator/SKILL.md` | not measured | **DECLINE** | — | Duplicate copy of row 97 |
| 135 | `mcp-oauth-triage` | `engineering/skills/mcp-oauth-triage/SKILL.md` | FIRES | **EXISTS** | foundry-dev/agents/identity-engineer | OAuth 2.1, refresh rotation and reuse detection; M17 covers connector gating |
| 136 | `mcp-server-builder` | `engineering/skills/mcp-server-builder/SKILL.md` | FIRES | **EXISTS** | foundry-ai/skills/design-agent-tools | Tool contracts and side-effect classes; Foundry-authored platform servers are declined in §9 |
| 137 | `migration-architect` | `engineering/skills/migration-architect/SKILL.md` | FLAKY | **EXISTS** | foundry-dev/skills/write-migration; agents/migration-engineer | Expand/contract, lock avoidance |
| 138 | `mobile-release` | `engineering/skills/mobile-release/SKILL.md` | not measured | **PLANNED** | M54 Store release | Duplicate copy of row 102 |
| 139 | `monorepo-navigator` | `engineering/skills/monorepo-navigator/SKILL.md` | FLAKY | **DECLINE** | — | Monorepo tool set-up is low value for Foundry's owners; affected-only CI is a pipeline-engineer concern |
| 140 | `observability-designer` | `engineering/skills/observability-designer/SKILL.md` | FLAKY | **EXISTS** | foundry-quality/agents/observability-engineer | OTel, RED/USE, actionable alerts |
| 141 | `performance-profiler` | `engineering/skills/performance-profiler/SKILL.md` | FLAKY | **EXISTS** | foundry-quality/agents/performance-engineer; foundry-dev/agents/frontend-performance-engineer | Measure before optimising |
| 142 | `pr-review-expert` | `engineering/skills/pr-review-expert/SKILL.md` | FLAKY | **GAP** | REQ-K410E-012 | As 24 |
| 143 | `rag-architect` | `engineering/skills/rag-architect/SKILL.md` | FLAKY | **EXISTS** | foundry-ai/agents/rag-engineer; skills/build-rag-pipeline | Retrieval metrics before prompts |
| 144 | `runbook-generator` | `engineering/skills/runbook-generator/SKILL.md` | FLAKY | **EXISTS** | foundry-core/agents/runbook-author; skills/runbook | Runbooks from commands actually run |
| 145 | `secrets-vault-manager` | `engineering/skills/secrets-vault-manager/SKILL.md` | FLAKY | **EXISTS** | foundry-dev/skills/secret-hygiene | Secret-manager migration and short-lived identity |
| 146 | `self-eval` | `engineering/skills/self-eval/SKILL.md` | SILENT | **DECLINE** | — | Self-grading without an external signal is a strong negative in Foundry's evidence review (§4.1); stop-verify demands a command instead |
| 147 | `ship-gate` | `engineering/skills/ship-gate/SKILL.md` | FLAKY | **GAP** | REQ-K410E-027 | Release-readiness verdict aggregated from check-result.v1 (lib/checks.mjs exists since M11); foundry-ops release has no preflight verdict |
| 148 | `skill-security-auditor` | `engineering/skills/skill-security-auditor/SKILL.md` | FLAKY | **GAP** | REQ-K410E-007 | Pre-install audit of third-party skills and plugins |
| 149 | `sample-text-processor` | `engineering/skills/skill-tester/assets/sample-skill/SKILL.md` | not measured | **DECLINE** | — | Test fixture for skill-tester, not a capability |
| 150 | `skill-tester` | `engineering/skills/skill-tester/SKILL.md` | FLAKY | **GAP** | REQ-K410E-006 | Bundled-script smoke and output-contract tests; structure checks exist in scripts/validate-assets.mjs |
| 151 | `slo-architect` | `engineering/skills/slo-architect/SKILL.md` | not measured | **EXISTS** | foundry-quality/skills/define-slo; agents/sre-planner | Multi-window burn-rate alerts |
| 152 | `spec-driven-workflow` | `engineering/skills/spec-driven-workflow/SKILL.md` | FLAKY | **EXISTS** | foundry-pmo/skills/write-requirements | Spec-first with Given/When/Then and traceability |
| 153 | `sql-database-assistant` | `engineering/skills/sql-database-assistant/SKILL.md` | FLAKY | **EXISTS** | foundry-dev/skills/optimise-query | EXPLAIN-driven loop |
| 154 | `tc-tracker` | `engineering/skills/tc-tracker/SKILL.md` | FIRES | **EXISTS** | foundry-core/skills/handoff | Change records across sessions via handoff.v2 and the blackboard |
| 155 | `tech-debt-tracker` | `engineering/skills/tech-debt-tracker/SKILL.md` | FLAKY | **GAP** | REQ-K410E-023 | Debt register from code signals |
| 156 | `slo-architect` | `engineering/slo-architect/skills/slo-architect/SKILL.md` | FLAKY | **EXISTS** | foundry-quality/skills/define-slo | Duplicate copy of row 151 |
| 157 | `spinning-up-deep-rl` | `engineering/spinning-up-deep-rl/skills/spinning-up-deep-rl/SKILL.md` | FLAKY | **DECLINE** | — | Deep RL study guide; out of mission |
| 158 | `statistical-analyst` | `engineering/statistical-analyst/skills/statistical-analyst/SKILL.md` | FIRES | **EXISTS** | foundry-data/agents/data-analyst | Effect size and CI, not bare p-values |
| 159 | `strict-api` | `engineering/strict-api/SKILL.md` | FIRES | **GAP** | REQ-K410E-013 | External symbol verification against the installed version |
| 160 | `terraform-patterns` | `engineering/terraform-patterns/skills/terraform-patterns/SKILL.md` | FLAKY | **EXISTS** | foundry-ops/agents/iac-engineer; skills/provision-environment | Remote state, drift, policy-as-code |
| 161 | `universal-scraping-architect` | `engineering/universal-scraping-architect/skills/universal-scraping-architect/SKILL.md` | FLAKY | **DECLINE** | — | As 114 |
| 162 | `workflow-builder` | `engineering/workflow-builder/skills/workflow-builder/SKILL.md` | FLAKY | **DECLINE** | — | Authoring a Workflow-tool script is covered by the harness's own workflow-authoring reference skill; Foundry ships three validated workflows (foundry-core/workflows) and validate-assets checks them |
| 163 | `write-a-skill` | `engineering/write-a-skill/skills/write-a-skill/SKILL.md` | FIRES | **GAP** | REQ-K410E-008 | Authoring skill for Foundry assets, trigger cases first; overlaps superpowers writing-skills, ECC skill-create |
| 164 | `zero-hallucination-coder` | `engineering/zero-hallucination-coder/skills/zero-hallucination-coder/SKILL.md` | FIRES | **GAP** | REQ-K410E-013 | As 159, plus map-before-act which the lateral protocol already gives |

### A.2 Root agents (35)

| # | Item | Path | Verdict | Foundry reference / REQ | Reason |
|---|---|---|---|---|---|
| 1 | `cs-growth-strategist` | `business-growth/cs-growth-strategist.md` | **DECLINE** | — | Business-growth orchestrator persona; outside the engineering slice; M24 plans pipeline-export lint only. The business-slice document carries the analysis |
| 2 | `cs-ceo-advisor` | `c-level/cs-ceo-advisor.md` | **EXISTS** | foundry-business/agents/decision-steward | Strategic decisions driven to a measured outcome; persona framing not adopted (§4.1) |
| 3 | `cs-cto-advisor` | `c-level/cs-cto-advisor.md` | **EXISTS** | foundry-dev/agents/solution-architect; foundry-research/agents/tech-scout | Technology strategy as ADRs with fitness functions; CTO persona not adopted |
| 4 | `CLAUDE.md` | `CLAUDE.md` | **DECLINE** | — | Not an agent (directory instructions file) |
| 5 | `cs-engineering-lead` | `engineering-team/cs-engineering-lead.md` | **EXISTS** | foundry-core/agents/foundry-orchestrator | Coordination of specialists in waves with contracts between them |
| 6 | `cs-workspace-admin` | `engineering-team/cs-workspace-admin.md` | **DECLINE** | — | Google Workspace administration; no Foundry owner (as skill row 2) |
| 7 | `cs-backend-engineer` | `engineering/cs-backend-engineer.md` | **EXISTS** | foundry-pmo/agents/requirements-analyst (NFR numbers first); foundry-dev/agents/solution-architect | The forcing-question idea (QPS, ratio, tenancy, RPO/RTO, SLO as numbers before a pattern) is Foundry's NFR rule; the deterministic profile picker is not adopted (stack profiles are M45–M50) |
| 8 | `cs-frontend-engineer` | `engineering/cs-frontend-engineer.md` | **EXISTS** | foundry-dev/agents/frontend-performance-engineer, accessibility-engineer, angular-engineer | LCP/bundle budgets and WCAG targets as numbers; React profile is M45 |
| 9 | `cs-fullstack-engineer` | `engineering/cs-fullstack-engineer.md` | **EXISTS** | foundry-core/agents/foundry-orchestrator | Fork into specialists after the grill; same pattern as feature-delivery playbook |
| 10 | `cs-karpathy-reviewer` | `engineering/cs-karpathy-reviewer.md` | **GAP** | REQ-K410E-012 | Diff-discipline review as a measured check |
| 11 | `cs-senior-engineer` | `engineering/cs-senior-engineer.md` | **DECLINE** | — | Umbrella senior-engineer persona (§4.1 personas); its parts map to specialists listed in the skills appendix |
| 12 | `cs-wiki-ingestor` | `engineering/cs-wiki-ingestor.md` | **DECLINE** | — | LLM wiki ingestion; personal knowledge vault out of mission (skill row 99) |
| 13 | `cs-wiki-librarian` | `engineering/cs-wiki-librarian.md` | **DECLINE** | — | As row 12 |
| 14 | `cs-wiki-linter` | `engineering/cs-wiki-linter.md` | **DECLINE** | — | As row 12; Foundry's memory linting is memory-curator |
| 15 | `cs-financial-analyst` | `finance/cs-financial-analyst.md` | **EXISTS** | foundry-economics/agents/business-case-analyst, cost-engineer | Cross-reference business slice; NPV/IRR, scenarios, sensitivity |
| 16 | `cs-aeo` | `marketing/cs-aeo.md` | **DECLINE** | — | Answer-engine optimisation is a marketing workflow, not in M25's lint scope (campaign links, built pages, consent basis); business-slice document carries the analysis |
| 17 | `cs-content-creator` | `marketing/cs-content-creator.md` | **DECLINE** | — | Content production; as row 16 |
| 18 | `cs-demand-gen-specialist` | `marketing/cs-demand-gen-specialist.md` | **DECLINE** | — | Demand generation; as row 16 |
| 19 | `cs-webinar-marketer` | `marketing/cs-webinar-marketer.md` | **DECLINE** | — | Webinar marketing; as row 16 |
| 20 | `Content Strategist` | `personas/content-strategist.md` | **DECLINE** | — | Persona agent; personas discarded by Foundry's evidence review (§4.1) |
| 21 | `DevOps Engineer` | `personas/devops-engineer.md` | **DECLINE** | — | Persona agent; foundry-ops specialists cover the work |
| 22 | `Finance Lead` | `personas/finance-lead.md` | **DECLINE** | — | Persona agent; foundry-economics covers the work |
| 23 | `Growth Marketer` | `personas/growth-marketer.md` | **DECLINE** | — | Persona agent; foundry-growth covers the work |
| 24 | `Product Manager` | `personas/product-manager.md` | **DECLINE** | — | Persona agent; foundry-pmo covers the work |
| 25 | `README.md` | `personas/README.md` | **DECLINE** | — | Not an agent (README) |
| 26 | `Solo Founder` | `personas/solo-founder.md` | **DECLINE** | — | Persona agent; foundry-growth and foundry-business cover the work |
| 27 | `Startup CTO` | `personas/startup-cto.md` | **DECLINE** | — | Persona agent; foundry-dev solution-architect and tech-scout cover the work |
| 28 | `Agent Name` | `personas/TEMPLATE.md` | **DECLINE** | — | Not an agent (template); the authoring contract is REQ-K410E-008 |
| 29 | `cs-agile-product-owner` | `product/cs-agile-product-owner.md` | **EXISTS** | foundry-pmo/agents/backlog-manager; skills/groom-backlog, run-sprint | SPIDR splitting, DoR, sprint mechanics |
| 30 | `cs-product-analyst` | `product/cs-product-analyst.md` | **DECLINE** | — | Product analytics persona; experiment reading is foundry-data data-analyst (effect size, CI); business-slice document carries the analysis |
| 31 | `cs-product-manager` | `product/cs-product-manager.md` | **EXISTS** | foundry-pmo/agents/requirements-analyst, roadmap-planner | PRD as requirement.v1; roadmap as plan.v1 |
| 32 | `cs-product-strategist` | `product/cs-product-strategist.md` | **PLANNED** | M32 Strategy and OKRs (business slice) | Cross-reference |
| 33 | `cs-ux-researcher` | `product/cs-ux-researcher.md` | **EXISTS** | foundry-dev/agents/ux-architect; skills/ux-review | Task-based usability review; persona generation is not adopted |
| 34 | `cs-project-manager` | `project-management/cs-project-manager.md` | **EXISTS** | foundry-pmo/agents/delivery-reporter, scrum-facilitator, tracker-operator; skills/jira-setup | Jira/Confluence via tracker-operator |
| 35 | `cs-quality-regulatory` | `ra-qm-team/cs-quality-regulatory.md` | **DECLINE** | — | ISO 13485/MDR/FDA are sector standards declined in §9 (medical-device row); GDPR is foundry-legal privacy-review (EXISTS); business-slice document carries the analysis |

### A.3 Root commands (39)

| # | Item | Path | Verdict | Foundry reference / REQ | Reason |
|---|---|---|---|---|---|
| 1 | `a11y-audit` | `a11y-audit.md` | **EXISTS** | foundry-dev/skills/audit-accessibility | As skill row 1 |
| 2 | `changelog` | `changelog.md` | **EXISTS** | foundry-oss/skills/version-bump; foundry-ops/skills/release | Conventional-commit changelog and SemVer from the real diff |
| 3 | `chaos-experiment` | `chaos-experiment.md` | **GAP** | REQ-K410E-021 | Chaos experiment wizard |
| 4 | `code-to-prd` | `code-to-prd.md` | **GAP** | REQ-K410E-026 | Behaviour inventory from existing code, never presented as stakeholder intent |
| 5 | `competitive-matrix` | `competitive-matrix.md` | **DECLINE** | — | Competitive matrices are a marketing/strategy artefact outside the engineering slice; business-slice document carries the analysis |
| 6 | `cs-aeo` | `cs-aeo.md` | **DECLINE** | — | As agent row 16 |
| 7 | `cs-backend-review` | `cs-backend-review.md` | **EXISTS** | foundry-pmo/skills/write-requirements; foundry-dev/agents/solution-architect | As agent row 7 |
| 8 | `cs-engineer-grill` | `cs-engineer-grill.md` | **DECLINE** | — | Up to 21 serial forcing questions across three roles: duplicate of 7/9/10 and a known abandonment risk; write-requirements asks only what blocks acceptance |
| 9 | `cs-frontend-review` | `cs-frontend-review.md` | **EXISTS** | foundry-dev/agents/frontend-performance-engineer | As agent row 8 |
| 10 | `cs-fullstack-review` | `cs-fullstack-review.md` | **EXISTS** | foundry-core/agents/foundry-orchestrator | As agent row 9 |
| 11 | `cs-webinar` | `cs-webinar.md` | **DECLINE** | — | As agent row 19 |
| 12 | `financial-health` | `financial-health.md` | **EXISTS** | foundry-economics/skills/budget-tracking, business-plan | Cross-reference business slice |
| 13 | `flag-cleanup` | `flag-cleanup.md` | **GAP** | REQ-K410E-020 | Quarterly flag clean-up becomes a stale-flag check with owner and expiry |
| 14 | `focused-fix` | `focused-fix.md` | **EXISTS** | foundry-core/agents/context-broker; hooks/guard-write.mjs | As skill row 128 |
| 15 | `google-workspace` | `google-workspace.md` | **DECLINE** | — | As skill row 2 |
| 16 | `karpathy-check` | `karpathy-check.md` | **GAP** | REQ-K410E-012 | As skill row 96 |
| 17 | `okr` | `okr.md` | **PLANNED** | M32 Strategy and OKRs (business slice) | Cross-reference |
| 18 | `operator-audit` | `operator-audit.md` | **DECLINE** | — | As skill row 97 |
| 19 | `persona` | `persona.md` | **DECLINE** | — | Persona generation; Foundry does user research through ux-review and research-domain evidence, not synthetic personas |
| 20 | `pipeline` | `pipeline.md` | **EXISTS** | foundry-ops/skills/scaffold-pipeline | Stack detection then pipeline |
| 21 | `plugin-audit` | `plugin-audit.md` | **GAP** | REQ-K410E-006 | Author-side audit pipeline over one asset (structure, scripts, security phase, cross-platform); the security phase is REQ-K410E-007 |
| 22 | `prd` | `prd.md` | **EXISTS** | foundry-pmo/skills/write-requirements | Gated PRD that refuses to draft on unknowns is the requirements-analyst rejection list |
| 23 | `project-health` | `project-health.md` | **EXISTS** | foundry-pmo/skills/risk-review, status-report | Cross-reference business slice |
| 24 | `retro` | `retro.md` | **EXISTS** | foundry-pmo/skills/run-retrospective | Commitment to one change |
| 25 | `rice` | `rice.md` | **EXISTS** | foundry-pmo/skills/groom-backlog (step 7, density = value/effort) | Ordering by value density with a stated proxy; RICE is one value proxy |
| 26 | `saas-health` | `saas-health.md` | **EXISTS** | foundry-economics/agents/business-case-analyst | Unit economics (CAC, LTV, payback); benchmark tables are not adopted (unverified figures) |
| 27 | `seo-auditor` | `seo-auditor.md` | **PLANNED** | M25 Marketing (business slice) | Cross-reference (SEO lint on built HTML) |
| 28 | `slo-design` | `slo-design.md` | **EXISTS** | foundry-quality/skills/define-slo | As skill row 151 |
| 29 | `sprint-health` | `sprint-health.md` | **EXISTS** | foundry-pmo/skills/run-sprint; agents/flow-analyst | Velocity is replaced by throughput and Monte Carlo |
| 30 | `sprint-plan` | `sprint-plan.md` | **EXISTS** | foundry-pmo/skills/run-sprint; groom-backlog | Capacity and DoR gate before commitment |
| 31 | `tc` | `tc.md` | **EXISTS** | foundry-core/skills/handoff | As skill row 154 |
| 32 | `tdd` | `tdd.md` | **GAP** | REQ-K410E-010 | Red-green proof; TDD discipline cross-referenced to superpowers parity |
| 33 | `tech-debt` | `tech-debt.md` | **GAP** | REQ-K410E-023 | As skill row 155 |
| 34 | `user-story` | `user-story.md` | **EXISTS** | foundry-pmo/skills/write-requirements; groom-backlog | User stories with Given/When/Then |
| 35 | `wiki-ingest` | `wiki-ingest.md` | **DECLINE** | — | As skill row 99 |
| 36 | `wiki-init` | `wiki-init.md` | **DECLINE** | — | As skill row 99 |
| 37 | `wiki-lint` | `wiki-lint.md` | **DECLINE** | — | As skill row 99 |
| 38 | `wiki-log` | `wiki-log.md` | **DECLINE** | — | As skill row 99 |
| 39 | `wiki-query` | `wiki-query.md` | **DECLINE** | — | As skill row 99 |

