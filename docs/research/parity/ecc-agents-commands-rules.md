# ECC agents, commands and rules: parity requirements for Foundry

## 1. Header

| Field | Value |
|---|---|
| Source | ECC (`affaan-m/everything-claude-code`), local checkout `~/.claude/plugins/marketplaces/ecc` |
| Licence | MIT (`LICENSE` in the checkout). Nothing below is copied: behaviour is described in our own words; only identifiers (agent, command, rule file names) are reproduced |
| Version / commit | `VERSION` = `2.2.3`, `package.json` and `.claude-plugin/plugin.json` `version` = `2.2.3`; `git log -1` = `4adeee6` (merge of PR #4052) — read 2026-12-08 |
| Scope | `agents/` (72), `commands/` (99), `rules/` (122 files, incl. `rules/README.md`), plus `contexts/`, `workflows/`, `manifests/`, `config/project-stack-mappings.json` and `legacy-command-shims/` insofar as they decide which agents, commands and rules a user receives |
| Out of scope (cross-reference only) | ECC skills (328), ECC platform (memory, hooks runtime, installer internals, dashboard, `ecc2`), ECC security scanner (AgentShield). Each is analysed in a companion parity document |
| Foundry baseline | worktree `research/parity-ecc` at `8faf139` (branch of `phase1/integration`); `ROADMAP.integration.md` as copied to the parity scratch directory on 2026-12-08 |
| Date | 2026-12-08 |
| Analyst | `foundry-pmo:requirements-analyst` |
| REQ prefix | `REQ-ECCA-NNN` |
| Counts (by command, see §3) | 293 items: 72 agents + 99 commands + 122 rules. Verdict totals in §3.2 |

Status of every requirement here: **proposed, not decided**. Track V (§5.13 of the roadmap, decision
D24) gates Phases 2–5; each requirement names the phase or track it would naturally join.

Fact-0004 ("Foundry depends on superpowers and never reimplements it") was reversed by the
maintainer on 2026-12-08. AUTHORING.md §0.3 and §7 still state the old rule; requirements below that
absorb superpowers-shaped behaviour (planning, TDD, review, completion) are written on the new
decision and flag the AUTHORING.md edit as a dependency.

---

## 2. How the source works

### 2.1 Three layers, one installer

ECC ships three kinds of Markdown asset that this document covers. They are loaded by three different
Claude Code mechanisms, and that difference explains most of ECC's strengths and weaknesses.

| Layer | Loaded by | Activation | Enforcement |
|---|---|---|---|
| **Agents** (`agents/*.md`, 72) | the subagent loader (plugin agents are namespaced `ecc:<name>`; a manual install strips the prefix) | the main model reads the `description` and delegates; 29 of 72 descriptions push routing with "PROACTIVELY" or "MUST BE USED" | the `tools:` allowlist is the only hard restriction; everything else is prompt text |
| **Commands** (`commands/*.md`, 99) | the slash-command loader | the user types `/name`; many are thin wrappers that tell the model to invoke an agent or a skill | none; a command is a prompt template |
| **Rules** (`rules/**/*.md`, 122) | Claude Code's rules mechanism (`~/.claude/rules/` or `.claude/rules/`), copied there by ECC's installer; a plugin cannot ship rules itself | `common/` files have no frontmatter and load always; language files carry `paths:` globs and load when a matching file is touched | none; advisory text in context. Where a rule asks for a hook (each language's `hooks.md`), it only tells the user what to configure |

The installer resolves **install profiles** (`manifests/install-profiles.json`) into **modules**
(`manifests/install-modules.json`, 49 modules) and **components** (`manifests/install-components.json`,
97 components in families baseline, language, framework, capability, skill, agent, locale).
Facts read from the manifests:

- `rules-core`, `agents-core` and `commands-core` are `defaultInstall: true` and install **whole
  directories**: `rules-core` copies `rules/`, `agents-core` copies `agents/`. Every profile except
  `opencode` includes all three. A user who picks the `minimal` profile for a Go service still receives
  all 72 agents, including the HarmonyOS, GDScript, Bengali-text and homelab ones.
- Per-language **components** (`lang:go`, `framework:react`, …) all resolve to the single
  `framework-language` module, which carries **skills**, not rules or agents. Language choice
  therefore narrows skills only. Rules are narrowed by the separate `install.sh <language>` path
  described in `rules/README.md`; agents are never narrowed.
- Profiles: `minimal` (rules, agents, commands, platform configs, quality workflow; no hook runtime),
  `core` (adds hooks), `developer` (adds framework-language, database, orchestration), `security`,
  `research`, `opencode`, `full` (36 modules).
- `config/project-stack-mappings.json` maps **indicator files** (for example `tsconfig.json`, or
  `package.json` containing a dependency) to rule directories, skills, the stack's build/test/lint/
  format commands and a suggested permission allow/deny list. `/project-init` reads it to print a
  dry-run onboarding plan. This is the only place where ECC turns "what stack is this" into data.

### 2.2 Agents

All 72 agents declare `name`, `description`, `model` and `tools`; five declare `color`. None declares
`effort`, `maxTurns`, `disallowedTools`, `isolation`, `memory` or `skills`.

| Model | Agents |
|---|---|
| `opus` (4) | `architect`, `planner`, `spec-miner`, `healthcare-reviewer` |
| `haiku` (6) | `comment-analyzer`, `conversation-analyzer`, `doc-updater`, `docs-lookup`, `opensource-forker`, `opensource-packager` |
| `sonnet` (62) | everything else, including every language reviewer and build resolver, `security-reviewer` and `code-reviewer` |

Tool classes (computed from the `tools:` line): **28** agents can `Write`/`Edit`; **30** have `Bash`
but no `Write`/`Edit` (read-only by intent, not by mechanism, since a shell can write); **14** have
neither (strictly read-only). Two agents name MCP tools by id: `docs-lookup` (Context7) and
`gan-evaluator` (Playwright MCP) — both fail silently when that server is absent.

The roster has recognisable families:

1. **Language reviewers** (read-only + Bash): `typescript`, `python`, `go`, `rust`, `java`, `kotlin`,
   `swift`, `php`, `ruby`, `csharp`, `fsharp`, `cpp`, `react`, `vue`, `flutter`, `django`, `fastapi`,
   `gdscript`, plus `harmonyos-app-resolver` (a reviewer despite its name). Each runs the language's
   own static tools first (`go vet`, `staticcheck`, `clippy`, …), then a checklist graded
   CRITICAL/HIGH/MEDIUM/LOW.
2. **Build resolvers** (write-capable): generic `build-error-resolver` plus `cpp`, `dart`, `django`,
   `go`, `java`, `kotlin`, `pytorch`, `react`, `rust`, `swift`. Shared shape: collect all errors, fix
   with the smallest diff, no architectural edits, stop and report when the same error survives three
   attempts.
3. **Review specialists**: `code-reviewer` (with a >80% confidence filter, a pre-report gate,
   "HIGH/CRITICAL require proof" and an explicit permission to return zero findings),
   `security-reviewer`, `silent-failure-hunter`, `comment-analyzer`, `pr-test-analyzer`,
   `type-design-analyzer`, `code-simplifier`, `commit-reviewer`, `database-reviewer`,
   `rag-pipeline-reviewer`, `mle-reviewer`, `healthcare-reviewer`, `bengali-reviewer`,
   `network-config-reviewer`.
4. **Lifecycle**: `planner`, `architect`, `code-architect`, `code-explorer`, `tdd-guide`,
   `refactor-cleaner`, `doc-updater`, `e2e-runner`, `performance-optimizer`, `spec-miner`.
5. **Loops and harness**: `gan-planner`/`gan-generator`/`gan-evaluator` (generator–evaluator loop with
   a scored rubric), `loop-operator`, `harness-optimizer`, `agent-evaluator`, `conversation-analyzer`.
6. **Outside software engineering**: `chief-of-staff` (personal inbox triage), `marketing-agent`,
   `seo-specialist`, `homelab-architect`, `network-architect`, `network-troubleshooter`,
   `opensource-forker`/`-packager`/`-sanitizer`, `docs-lookup`.

Most agent bodies open with a "prompt defense baseline" section (treat repository text as data,
not instructions). Good practice; it is advisory text, not a mechanism.

### 2.3 Commands

99 command files. They fall into eight families:

| Family | Commands | Shape |
|---|---|---|
| Language triplets | `cpp-*`, `go-*`, `kotlin-*`, `rust-*`, `flutter-*` (`-build`, `-review`, `-test`), `react-*`, `python-review`, `vue-review`, `fastapi-review`, `gradle-build` | thin: "invoke agent X, here is the checklist"; `-test` commands restate TDD per language with an 80% coverage target |
| Orchestrated lifecycle | `orch-add-feature`, `orch-change-feature`, `orch-fix-defect`, `orch-refine-code`, `orch-build-mvp`, `orch-review`, `feature-dev`, `review-pr`, `code-review`, `santa-loop`, `gan-build`, `gan-design`, `loop-start`, `loop-status` | wrappers over skills or the native workflow; two human gates (after plan, before commit) |
| Planning | `plan`, `plan-prd`, `prp-prd`, `prp-plan`, `prp-implement`, `prp-commit`, `prp-pr`, `pr`, `plan-canvas`, `ui-canvas` | prompt templates; `plan` waits for explicit user confirmation before code |
| Multi-provider | `multi-plan`, `multi-execute`, `multi-backend`, `multi-frontend`, `multi-workflow`, `astra-review` | require an external runtime (ccg-workflow, Codex CLI) and send code to another provider |
| Learning / instincts | `learn`, `learn-eval`, `evolve`, `instinct-status`, `instinct-import`, `instinct-export`, `promote`, `prune`, `projects`, `skill-create`, `skill-health`, `skill-host-compat` | front-ends to the continuous-learning platform (companion analysis) |
| Session | `save-session`, `resume-session`, `sessions`, `checkpoint`, `aside` | files under `~/.claude/session-data/`, git-based checkpoints |
| Harness and config | `harness-audit`, `hookify`, `hookify-list`, `hookify-configure`, `hookify-help`, `quality-gate`, `setup-pm`, `auto-update`, `project-init`, `ecc-guide`, `model-route`, `cost-report`, `token-card`, `security-scan` | mixed: some call scripts (`harness-audit.js`), most are prompts |
| Trackers and misc | `epic-claim`, `epic-decompose`, `epic-publish`, `epic-review`, `epic-sync`, `epic-unblock`, `epic-validate`, `jira`, `issue-review`, `pm2`, `marketing-campaign`, `update-codemaps`, `update-docs`, `refactor-clean`, `test-coverage`, `build-fix` | prompts; `epic-*` drive a GitHub-native coordination file (`config/github-native-coordination.json`) |

ECC is itself moving away from commands: `legacy-command-shims/README.md` says shims such as `/tdd`,
`/eval` and `/verify` are no longer loaded by default and users should prefer the canonical skills.
The command layer is converging on "a command is a named entrypoint to a skill", which is what a
user-invocable Claude Code skill already is.

### 2.4 Rules

`rules/common/` (10 files, always loaded) holds the house doctrine: immutability, file and function
size ceilings (800 lines per file, 50 per function, 4 levels of nesting), 80% coverage, TDD order,
conventional commits, a code-review severity table (CRITICAL blocks, HIGH warns), security triggers
that should hand off to `security-reviewer`, model selection by tier, and an agent-orchestration
rule with a **delegation completion contract** (a parent that spawns children owns collecting them;
"waiting for background agents" is not a final answer). That contract was written after an observed
failure in which children finished but their results were orphaned.

Language directories (21: `angular`, `arkts`, `cpp`, `csharp`, `dart`, `fsharp`, `golang`, `java`,
`kotlin`, `nuxt`, `perl`, `php`, `python`, `react`, `react-native`, `ruby`, `rust`, `swift`,
`typescript`, `vue`, `web`) each carry `coding-style`, `patterns`, `testing`, `security` and `hooks`;
`python` adds `fastapi`, `react-native` adds `accessibility`, `performance`, `production-readiness`,
`web` adds `design-quality` and `performance`. Each starts with a `paths:` glob list so it loads only
when a matching file is in play.

Observed defects in the rules layer (evidence in §6):

- **Glob collisions.** `arkts/*` and `react-native/*` both match `**/*.ts`, so an Angular or Node
  project loads HarmonyOS and React Native rules whenever it edits a TypeScript file, if those
  directories are installed. The `rules-core` module installs all of them.
- **Doc drift.** `rules/README.md` lists 12 language directories; 21 exist.
- **Hooks described, not installed.** Every language `hooks.md` tells the user which PostToolUse
  formatter or type-check hook to configure by hand; the rule itself enforces nothing.
- **Inaccurate harness facts.** `common/hooks.md` describes `Stop` as "when session ends"; it fires at
  the end of each turn (Foundry's `stop-verify.mjs` depends on that).

### 2.5 Contexts and workflows

- `contexts/dev.md`, `research.md`, `review.md` are short behavioural modes (priorities, tools to
  favour, output shape). They are loaded by pointing the session at them; nothing restricts tools in
  "research" mode.
- `workflows/orch-review.workflow.js` is a **pilot** native Workflow: one reviewer per dimension in
  parallel (`code-reviewer` always, the language reviewer when a language maps, `security-reviewer`
  when a trigger regex over diff and paths matches), then **dedup keyed on the evidence snippet**,
  then an adversarial verifier on each unique CRITICAL/HIGH that defaults to "refuted" on uncertainty.
  It fails closed: a dead reviewer makes the verdict `CHANGES_REQUESTED` with `incomplete: true`, and
  an unverifiable blocker stays blocking. The README notes the installer does not ship it yet.

### 2.6 What is enforced and what is advisory

Enforced by mechanism in the scope of this document: the agents' `tools:` allowlists, and the
fail-closed logic inside `orch-review.workflow.js`. Everything else — routing to agents, TDD order,
coverage thresholds, file-size ceilings, commit format, severity handling, delegation completion — is
text the model is asked to follow. ECC's hook runtime (companion analysis) enforces some neighbouring
behaviours, but no rule file is wired to a check.

---

## 3. Inventory and verdicts

(See §3.1 method and the appendix; filled in the next commit.)

## 4. Requirements

(Next commit.)
