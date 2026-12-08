# ECC platform machinery — parity requirements for Foundry

> Status: research deliverable. Every requirement is **proposed, not decided**: Track V gates the
> ordering (decision D24). Author: `requirements-analyst` (foundry-pmo). Date: 2026-12-08.
> Requirement prefix: `REQ-ECCP`.

## 1. Header

| Field | Value |
|---|---|
| Source | Everything Claude Code ("ECC"), npm package `ecc-universal` |
| Version | 2.2.3 (`package.json`), read 2026-12-08 |
| Commit | `4adeee6` (merge of PR #4052), from `git log --oneline -1` in the local clone |
| Licence | MIT (per the shared brief). No source text is reproduced here |
| Local path read | `~/.claude/plugins/marketplaces/ecc` |
| Scope of this file | platform machinery: hooks, memory and continuous learning, installer and profiles, dashboard and control pane, multi-harness adapters, `ecc2/` (Rust), `src/llm/`, token and context controls, evals, tests and CI |
| Out of scope (other agents) | the ECC agent, command, rule and skill catalogues (`ecc-*.tsv`); the security guide and the AgentShield scanner. The security guide was read only for cross-reference |
| Rule on copying | behaviour is described in Foundry's own words; only identifiers (hook ids, file names, env var names) are quoted |
| Method | four read-only fact-finding passes over ECC (memory and learning; dashboards and `ecc2`; installer, harnesses and `src/llm`; hooks, GateGuard, context, evals, coordination, tests), each citing file paths, plus a direct read of the hook graph and a scripted classification of every file under `scripts/`. Foundry was read from this worktree (branch `research/parity-ecc-platform`, based on `phase1/integration`) |

### 1.1 Counts (taken by command)

| Inventory | Items | How counted |
|---|---|---|
| Hook graph entries in `hooks/hooks.json` | 28 entries on 8 events | `node` over `hooks.json` and `hooks.metadata.json` |
| Hook units including dispatcher sub-hooks | 50 (28 entries + 6 pre-Bash + 4 post-Bash + 8 sync PostToolUse + 4 async PostToolUse sub-hooks, of which `post:skill:track` appears twice on two events) | `grep "id: '"` over `bash-hook-dispatcher.js` and `posttooluse-dispatcher.js` |
| Unregistered hook scripts and per-harness hook files | 3 + 4 | `find scripts/hooks`, `find hooks` |
| Files under `scripts/` | **416**, every one assigned to exactly one group | `find scripts -type f \| wc -l`; classifier `classify.mjs` (scratch) reports 416 assigned, 0 unassigned |
| Script inventory rows (groups and sub-groups) | 31 | `rows.mjs` (scratch), totals 416 |
| Other components (`ecc2`, `src/llm`, schemas, manifests, MCP configs, integrations, tests, root files, memory-persistence) | 22 rows | `find` per directory |
| **Inventory rows with a verdict** | **57 hook rows + 31 script rows + 22 component rows = 110** | Appendix A |
| Requirements written | 36 (`REQ-ECCP-001` … `036`) | §4 |

Verdict totals over the 110 rows: **EXISTS 22 · PLANNED 4 · GAP 52 · DECLINE 32** (tallied by
`grep` over Appendix A; per section: hooks 9/3/28/17, scripts 8/0/16/7, components 5/1/8/8).

## 2. How the source works

### 2.1 Architecture in one paragraph

ECC is a content catalogue (agents, commands, rules, skills — not covered here) sitting on a large
Node.js platform layer: a hook runtime registered through a Claude Code plugin `hooks.json`; an
installer that writes ECC content into 19 harness targets and records every operation in an
install-state file; a set of local diagnostics (`doctor`, `repair`, `harness-audit`,
`config-health`, `skills-health`); four separate memory mechanisms; three local web surfaces
(capabilities dashboard, control pane, plan/UI canvas) plus a Tk desktop window and a terminal
statusline; an experimental context-profile system that chooses which skills are exposed; an eval
capsule library; and worktree/tmux/GitHub coordination scripts. Beside it sit a Rust alpha control
plane (`ecc2/`) and a standalone Python provider library (`src/llm/`) that nothing else imports.
All of it is driven from one CLI, `scripts/ecc.js`, with 26 subcommands (`setup`, `install`,
`plan`, `catalog`, `consult`, `profile`, `control-pane`, `memory`, `doctor`, `repair`,
`auto-update`, `status`, `sessions`, `work-items`, `session-inspect`, `loop-status`, `uninstall`
and others).

### 2.2 The hook runtime

**Events used** (28 entries): `PreToolUse` 10, `Stop` 8, `UserPromptSubmit` 2, `SessionStart` 2,
`PostToolUse` 2 (two dispatchers), `PostToolUseFailure` 2, `PreCompact` 1, `SessionEnd` 1.
ECC does **not** use `SubagentStart`, `SubagentStop`, `PreSkillShellCommand` or `PostModelSwitch`,
all four of which Foundry uses.

**Activation and switches.** Every entry is a one-line Node bootstrap that resolves the plugin
root and calls either a dispatcher or `run-with-flags.js <id> <script> <profiles>`. A hook runs only
if (1) hooks are enabled (`ECC_HOOKS_ENABLED`, falling back to the plugin option and then a
`setup.json`), (2) its id is not in `ECC_DISABLED_HOOKS`, and (3) the current profile
(`ECC_HOOK_PROFILE` = `minimal` | `standard` | `strict`, default `standard`) is in the hook's
allowed list (default `standard,strict`). Eight entries run in every profile, sixteen in
`standard`/`strict`; inside the Bash dispatcher three reminders run only in `strict`.

**Stable ids without breaking the loader.** Claude Code rejects unknown keys in `hooks.json`, so
ids and descriptions live in a sidecar (`hooks.metadata.json`) aligned by event and position, each
with a 12-hex fingerprint of the matcher and commands. CI fails when the two drift apart or when a
fingerprint appears at a different position (reordering). Foundry solves the same problem with
`hooks/integrity.json` (sha256 per hook script and per `hooks.json` entry, M07).

**Consolidation.** Six Bash checks run in one process (`pre:bash:dispatcher`), and eight
synchronous plus four asynchronous `PostToolUse` checks run in two processes, each preserving
per-hook switches — a deliberate latency measure.

**Input bounds.** stdin is capped at 1 MiB (`ECC_HOOK_INPUT_MAX_BYTES` can only lower it) and has
an idle deadline (3000 ms default) so a caller that never closes stdin cannot hang a hook. A
streaming scanner recovers the tool name from a truncated payload. Truncated input is a block for
the Bash dispatcher, GateGuard, config protection and MCP health; everything else fails open. A
watchdog kills orphaned hooks (parent death polled every 2 s, 330 s hard deadline).

**Three ways to block**: exit 2; a `PreToolUse` deny decision; a `Stop`/`PostToolUse` block
decision. Denial text names the bypass environment variables only when the user opts in
(`ECC_SHOW_RECOVERY_HINTS`).

**Enforced vs advisory** (full per-hook table in Appendix A.1):

| Class | Hooks |
|---|---|
| Blocking | `block-no-verify` (all profiles; also `core.hooksPath` overrides and command-supplied git aliases), GateGuard on Edit/Write/NotebookEdit and on Bash/PowerShell, config protection (existing linter/formatter configs), MCP health (unhealthy server during back-off), commit quality (strict only), Hookify rules with `action: block`, plan-canvas pending feedback (blocks Stop), session-evaluation nudge (opt-in, once per session) |
| Advisory (adds context or stderr) | tmux and push reminders, doc-file warning, suggest-compact, context monitor, context gate (inert unless `ECC_CONTEXT_GATE_MODE=enforce`), design-quality check, console-log warnings, PR-created note, Hookify `warn` rules |
| Mutating | `auto-tmux-dev` rewrites dev-server commands into a detached tmux session; `stop:format-typecheck` runs Biome/Prettier over files edited in the turn; `post:quality-gate` can fix with `ECC_QUALITY_GATE_FIX` |
| Record-only | observation capture, activity tracker, metrics bridge, command logs, cost tracker, skill-run tracker, session files, governance capture (stderr only, opt-in), session-end marker |

**GateGuard** (the fact-forcing gate). It denies the **first** edit of each file and the first
destructive shell command, and asks for concrete facts chosen by the target's class (importers and
public API for code, loader and behaviour change for instruction files, reader and effect for
config, the quoted user instruction always). The agent answers by doing the investigation; a
completed search in the same turn that names the file, a comment- or whitespace-only edit, or a
sibling of a new file already gated then passes. Sensitive targets (secrets, auth, payments,
migrations, CI) are always gated. State lives per session; metrics are opt-in and carry only codes.
ECC ships an evaluation corpus (21 fixture files), a replay evaluator reporting denials, redundant
denials and must-deny bypasses with SARIF output, and a latency harness with bootstrap intervals.
Its own published comparison (measured on a branch, synthetic corpus) and an effectiveness trial
(25/48 vs 18/48 tasks, p = 0.21, about 37% more turns and 40% more cost) are honest about their
limits. **No false-block rate on benign work is published.** Foundry's nearest equivalent is the
read-before-write gate (M08), which escalates instead of denying and asks nothing.

**Hookify** (user rules as data). Untracked `.claude/hookify.*.local.md` files declare an event
(`bash`, `file`, `prompt`, `stop`, `all`), a regex or AND-combined conditions, and `warn` or
`block`. Files tracked by git are ignored unless `ECC_HOOKIFY_ALLOW_TRACKED=1`, because opening a
repository must not activate repository-authored instructions; even then the messages are labelled
untrusted. Symlinked, oversized, malformed or catastrophic-regex rules are skipped with a
diagnostic; each regex has a 25 ms timeout (a timeout on a block rule fails closed); the whole
evaluation has a 1 s budget; Stop rules respect `stop_hook_active` to avoid loops.

**Other harness hook files.** Codex and Qoder get one `SessionStart` bootstrap each; Antigravity
gets one pre-tool guard (config protection) that denies when no trusted runtime can be bound;
Hermes/OpenClaw get two Python hooks.

### 2.3 Token and context controls

- **suggest-compact** fires after 50 tool calls then every 25, and on a token signal (160k on a 200k
  window, 250k on a 1M window, repeating every 60k); silent while the context gate is active.
- **Context monitor** injects one note per tier: ≤ 35% and ≤ 25% context remaining (read from the
  statusline's observation, ignored if older than 60 s), cost above $5/$10/$50 (from a hard-coded
  rate table multiplied by transcript usage), more than 20 files modified, and five identical calls
  in a row (loop warning).
- **Context gate**, opt-in: at ≥ 90% it orders a clean stopping point, a checkpoint file and a resume
  command; at ≥ 96% an immediate checkpoint. Prompt guidance only; never blocks a tool.
- **SessionStart cap**: 8000 characters by default, `0` or `off` disables injection.
- **Context profiles** (`lean@1`, `full@1`) decide which skills are loaded up front and which are
  "routed" through a local retrieval index (BM25F-style fields fused with hashed character n-grams,
  no model, no network). The lean profile enforces an 8,000-token budget at build time. CI holds the
  router to top-3 ≥ 0.88, top-1 ≥ 0.80 and zero wrong loads on a prompt corpus. Token figures are
  bytes ÷ 4 over discovery metadata only, and the design document states that real usage is
  unobserved.
- **Statusline** (Claude Code `statusLine` command): model, current task, cost, tokens, elapsed
  time and a coloured context bar; an extended mode adds rate-limit and cache-hit figures and the
  hook profile with its disabled-hook count.

### 2.4 Observability surfaces (dashboard, control pane, canvases, `ecc2`)

| Surface | Shows | Source | Serving and safety | Actions |
|---|---|---|---|---|
| `dashboard-web.js` | capability catalogue tabs (agents, skills, commands, rules, MCPs with env values masked, hooks) and an Activity tab (last 200 tool calls with input summary and session prefix) | repository files; last 256 KB of `~/.claude/metrics/tool-usage.jsonl` | port 3456, loopback-only bind enforced, Host allowlist and Origin check, no token, no CSP | read-only; Activity polls every 3 s |
| `ecc_dashboard.py` | the same catalogue in a Tk window | repository files | no network | opens files and a terminal |
| `control-pane.js` | sessions (state, harness, worktree branch, updated), totals (sessions, running, unread, tokens), work items (ready/running/blocked/done, owner kind, "need owner"), knowledge search, connectors; an "agent airspace" proximity canvas; a control-plane projection with events and lanes | `ecc2.db` and `state.db` (two SQLite files); `git diff` per worktree for proximity | port 8765, loopback by default but `--host` is not checked for loopback; Host/Origin guard; no token; no CSP | **mutating by default**: runs `cargo run -- graph …`, claims and moves work items (`--read-only` turns it off) |
| `plan-canvas.js` / `ui-canvas.js` | plan or HTML mockup review with annotations, verdicts and agent presence (thinking, typing, waiting); editable mockups | JSON in `~/.claude/plan-canvas/` | port 4517, loopback; strict CSP on the app page; sandboxed artifacts; **loads Mermaid from a public CDN**; idle exit after 30 min | human feedback is delivered to the agent; a Stop hook blocks the agent's stop to hand it queued feedback |
| statusline | see §2.3 | statusline input, a per-session bridge file | terminal | none |
| `ecc2` (Rust alpha, binary `ecc-tui`) | terminal panes: sessions, output, metrics, a board with lanes (Inbox, In progress, Review, Blocked, Done, Stopped) and status details (queued, scoping, actively editing, awaiting review, needs heartbeat, blocked by failure), timeline, context graph, worktree diff, conflict protocol | `ecc2.db` (21 tables) | a `remote serve` endpoint on 127.0.0.1 with a bearer token — the only token-protected surface | starts, stops, resumes, delegates sessions; merges worktrees; risk-scores tool calls into allow/review/confirm/block; desktop and webhook alerts with quiet hours; budget defaults of $10 and 500k tokens with alerts at 50/75/90% |

"Per agent" in ECC means per ECC session: hook data is keyed by Claude session id and never broken
down per subagent. **Agent proximity** models collision risk between parallel agents from three
signals (same lines edited, import relationships, folder closeness) and sends advisory or
steer/hold messages above 0.35 and 0.70; its "shadow trail" audit log is not wired into anything.

### 2.5 Evals, coordination, tests and CI

- **Eval harness library**: an append-only, sha256-linked journal ("capsule") with five lineages,
  verification that names the exact tampered entry, byte-stable projections, offline receipts with
  a detached-signature interface, content-addressed replay fixtures (a missing fixture is an error;
  high side-effect classes are refused in replay), side-effect classes SE0–SE4 with a default-deny
  payload allowlist and secret canaries. **Live gate execution is disabled**: it always throws
  "isolation required" because no OS containment exists — an honest refusal. `gan-harness.sh` is a
  planner → generator → evaluator loop through `claude -p` (up to 15 iterations, pass at a weighted
  score ≥ 7.0). There is no `evals/` dataset directory.
- **Coordination**: plan-driven worktree + tmux orchestration (dry-run by default, rollback on
  failure); a worktree lifecycle classifier (dirty, predicted conflict via `git merge-tree`,
  merge-ready, merged, stale after 7 days) whose cleanup never removes dirty or unmerged work;
  GitHub issue claiming/decomposition with state in a marked JSON block; SQLite work items; a Codex
  worker runner; a release approval gate over decision registers.
- **Tests**: 646 files under `tests/` (576 test files: 542 JS, 34 Python) run by a custom runner
  that executes each file in its own process, checks every planned file ran and counts match, and
  writes a JSON report. CI runs on Ubuntu, Windows and macOS with npm, pnpm, yarn and bun lanes,
  coverage at 80% (c8 and pytest-cov), packed-install lifecycle tests on all three OSes, and 27
  `scripts/ci/` validators (hooks schema keys, invisible/bidi Unicode, no personal absolute paths,
  workflow security, supply-chain IOC scan, issue and PR burst guards, and asset validators).

### 2.6 Memory, sessions and continuous learning

ECC has **four separate memory mechanisms** that do not share storage, schema or retrieval. That is
the single most important architectural fact for Foundry, which has one.

| Mechanism | Storage | Written by | Read by | Enforced or trusted |
|---|---|---|---|---|
| **Observations** (continuous-learning v2) | `~/.local/share/ecc-homunculus/projects/<id>/observations.jsonl` (XDG-aware; overridable) | async `PreToolUse` and `PostToolUse` capture under `standard`/`strict`; every tool call's input (pre) or output (post), each cut to 5000 characters | the background observer | regex secret scrubbing ("defence in depth, not a guarantee"); 10 MB rotation; 30-day deletion of archives |
| **Instincts** | Markdown/YAML files under `projects/<id>/instincts/personal/`, `inherited/`, and a global `personal/` | a background `claude --print` loop (Haiku by default) that reads the last 500 observation lines and writes instinct files itself; **off by default** | `SessionStart` injects up to 6 instincts with confidence ≥ 0.7, ranked by confidence + project-scope + stack-match boosts | confidence is whatever the model writes; the documented reinforcement and decay rules exist only in prose, no code changes confidence |
| **Session files** | `~/.claude/session-data/YYYY-MM-DD-<id>-session.tmp` | `Stop` (async): a mechanical summary — last 10 user messages (200 chars each), up to 20 tools, up to 30 edited files; an LLM summary (Haiku via `claude -p`) when context is below 20% or every 50 messages; `PreCompact` rewrites the summary block | `SessionStart` on `startup`: the matching prior summary for the same worktree or repo from the last 7 days, wrapped as "historical reference only", total injection capped at 8000 characters | no secret redaction was found for session files; retention 30 days |
| **Memory vault** | one Markdown file per memory (`ecc.memory.v1`) under `<repo>/.ecc/memory/{project,team}/` and `~/.ecc/memory/` | explicit CLI (`ecc memory save`) or MCP tool `memory_save`; create-only, secret-pattern refusal | explicit CLI or MCP `memory_search`/`memory_read`; lexical scoring; nothing injects vault memories automatically | trust field has one value, `unreviewed`; MCP server opt-in; user scope behind a flag |

**Instinct lifecycle as implemented** (as opposed to as documented):

1. Capture → observations (needs `bash` and Python; skipped in subagent sessions and non-interactive
   entrypoints; a `disabled` file or `ECC_SKIP_OBSERVE=1` turns it off).
2. Analysis → the observer loop, gated by a 5-minute interval, at least 20 observations, a 60-second
   cooldown, a 120-second timeout, active hours 08:00–23:00, a 30-minute idle exit and a per-project
   300-second throttle. On native Windows it is skipped unless explicitly allowed.
3. Confidence → the prompt asks for 0.5 / 0.7 / 0.85 by sighting count (3–5, 6–10, 11+). Nothing in
   code reinforces, contradicts or decays a value afterwards.
4. Promotion → the same instinct id in ≥ 2 projects with average confidence ≥ 0.8 is promoted to the
   global store after a `[y/N]` prompt (or `--force`).
5. Export/import → multi-document YAML; import rejects non-https URLs, private or loopback addresses,
   files over 2 MB and system paths, keeps the highest-confidence copy per id, replaces an existing
   instinct only on strictly higher confidence, and lands files in `inherited/`. **There is no
   signature, author or trust check, and bodies are imported verbatim.**
6. Evolution → `/evolve` clusters instincts by trigger-keyword overlap (≥ 0.5 of the smaller set and
   ≥ 2 shared keywords). Clusters of ≥ 2 become skill candidates, `workflow` instincts with
   confidence ≥ 0.7 become command candidates, clusters of ≥ 3 with mean confidence ≥ 0.75 become
   agent candidates. With `--generate` it writes them **without an approval step** into an
   `evolved/` directory (not into `~/.claude`, so nothing activates automatically).
7. Prune → deletes files older than 30 days from `pending/` directories that nothing writes to.

**Skill health.** A `PostToolUse`/`PostToolUseFailure` hook on the `Skill` tool appends one record
per skill run (id, version, outcome) to `~/.claude/state/skill-runs.jsonl` (mode 0600, at most 5000
records). `skills-health` computes 7- and 30-day success rates and labels a skill `healthy`,
`declining` (7-day rate at least 0.1 below 30-day) or `unmeasured` — an honest label Foundry should
copy. Versioning, provenance and amendment-proposal libraries exist but have no production caller.

**Episodic recall.** ECC has **no content search over past conversations.** The session adapters read
ECC's own `.tmp` summaries by id, alias or path; `loop-status` scans raw transcripts only for loop
health. Transcript search is delegated to third-party MCP servers listed but not enabled.

### 2.7 Installer, profiles, doctor and repair

- **Selection model.** 49 modules (each with kind, paths, targets, dependencies, a light/medium/heavy
  cost and a stability label), 97 user-facing components in 7 families, and 7 install profiles
  (`minimal`, `opencode`, `core`, `developer`, `security`, `research`, `full`). Unsupported modules
  for a target are reported as skipped, not failed.
- **Plan before apply.** `--dry-run` (or `ecc plan`) prints the full resolved plan — target, root,
  selected/skipped modules and every file operation — with `--json` output. `consult` turns a free-text
  request into recommendations with a deterministic keyword scorer (no LLM).
- **Hook consent.** A plan that would install the hook runtime is refused unless `--enable-hooks` is
  passed; the refusal lists six capability groups the hooks exercise (automatic source writes, command
  rewriting, transcript-derived LLM egress, MCP network activity, automatic permission gates, session
  and cost records). The decision is stored in install-state.
- **Install-state** (`ecc.install.v1`): request, resolution, source version and commit, and one record
  per operation with a content digest and an ownership flag. An existing file not recorded as managed
  is skipped, never claimed. Writes refuse symlinks and paths outside the trusted root.
- **Reconciliation.** Files a module no longer ships are deleted only if their digest is unchanged.
- **settings.json merging** by stable hook id, with drift refusal, snapshot-compare-write, atomic
  rename and a lock file with stale-lock recovery.
- **Uninstall / repair** act only on recorded operations; modified files are kept.
- **Auto-update** runs `git pull --ff-only` on the source clone after a package-name check, then replays
  the recorded request. **No signature, tag or commit pinning.**
- **Side effect:** setup and the Claude targets write `includeCoAuthoredBy: false` into the user's
  `settings.json` unless an attribution preference already exists — a silent change to a user setting
  unrelated to the install.
- **Doctor** reports 10 error kinds and 9 warning kinds about install-state, drift and unsafe paths;
  exit 1 on any warning. **harness-audit** scores a repository or consumer project in 12 categories
  (0–10 each) from deterministic file checks. **config-health** (Python, read-only, exit 0 always)
  checks that hook-referenced scripts and CLAUDE.md-referenced rule files exist and flags rules that
  did not fire in the last 5 sessions ("guard staleness"). **mcp-inventory** normalises MCP servers
  across Claude, Codex and OpenCode configs, redacting secret-like values, and lists servers configured
  in two or more harnesses.

### 2.8 Multi-harness adapters

19 install targets (Claude home/project, Cursor, Antigravity home/project, Codex, Copilot, Gemini,
OpenCode, CodeBuddy, JoyCode, Qwen, Zed, Hermes, OpenClaw, Kimi, AdaL, Grok, Mistral Vibe), plus
plugin manifests for five harnesses. Content is transformed per harness (rule frontmatter rewritten,
agent frontmatter reduced, tool names remapped). A **capability matrix** in code states, per harness,
the delivery channel and whether hooks are configured: only Claude, Codex, Antigravity, Grok, Cursor
and CodeBuddy get any hook delivery; ten harnesses get none. An **adapter compliance record** (18
hand-maintained records with state `Native`, `Instruction-backed`, `Adapter-backed` or
`Reference-only`, verification commands, risk notes, an owner and a last-verified date) is checked in
CI against a generated table. The agent IR (`ecc.agent-ir.v1`) converts only Claude → Pi today.
**What degrades:** hooks (event-model specific), agent tool lists and models (absent on Copilot), MCP.
One inconsistency was found: Python hooks are copied to Hermes and OpenClaw although the matrix says
hooks are not configured there.

### 2.9 `src/llm` and `ecc2`

- `src/llm` is a standalone Python 3.11 provider-abstraction library (Claude, OpenAI, Ollama and four
  others, a tool registry, a prompt builder, an interactive selector). **Nothing in ECC's installer,
  hooks or scripts imports it**; only its own Python tests use it.
- `ecc2/` is a Rust alpha (17 source files, 21 dependencies): a terminal dashboard over a SQLite
  session store, session start/stop/resume, a background daemon, worktree-aware sessions, and
  observability and risk-scoring primitives. Its README calls it alpha and "not the finished product".

### 2.10 ECC hooks against Foundry hooks and gates

| Concern | ECC | Foundry today (`plugins/foundry-core/hooks/hooks.json`, `site/.../concepts/gates.md`) |
|---|---|---|
| Events | 8 events, 28 entries, 50 hook units | 12 events in `foundry-core` (17 entries) plus `foundry-business` (action ledger, 5 entries) and `foundry-growth` (claims guard, 1 entry); uses `SubagentStart`, `SubagentStop`, `PreSkillShellCommand`, `PostModelSwitch`, which ECC does not |
| Switch model | global on/off, three named profiles, per-id disable by env var | `enforcement` = `gate` / `warn` / `off` in `.foundry/config.json`, per-feature keys (`verifyOnStop`, `secretScan`, `readBeforeWrite`, `handoffSummaryTokenBudget`, `lateral.*`), and per-gate overrides in `.foundry/overrides.json` that require a reason and an expiry and are recorded as `gate_override_used` |
| Silence before opt-in | hooks run as soon as the plugin is enabled; the installer asks for hook consent | every gate is silent before `foundry init` (no `.foundry/`), so initialising is the consent |
| Failure on bad input | fail-open except named safety hooks (truncation blocks) | gates fail **closed** on crash (`failClosedOnCrash`) and on unreadable input (`failClosed`, recorded as `unreadable-input`); record-only hooks fail open; no stdin idle deadline |
| Destructive shell | GateGuard asks for facts once per destructive command | eight named rules with override ids (`rm-recursive-force`, `git-push-force`, `git-reset-hard-remote`, `git-clean-force`, `db-drop`, `chmod-777`, `curl-pipe-shell`, `history-rewrite`), also on `PreSkillShellCommand` and PowerShell |
| Bypass of project checks | blocks `--no-verify` and `core.hooksPath` | **not gated** (REQ-ECCP-003) |
| First write to a file | GateGuard denies with questions | read-before-write escalates the first write to an unread existing file |
| Config files | blocks edits to existing linter/formatter configs | protected paths escalate (CI workflows, lockfiles, migrations, lint/formatter/coverage configs) |
| Secrets | regex redaction in logs; commit-quality scan (strict) | ten detectors hard-deny the write, even at `warn` |
| Completion claims | none | `stop-verify.mjs` denies "done/passing" with no successful test/build/lint run in the turn |
| Subagent returns | none | `subagent-firewall.mjs` denies returns over 3 × the handoff budget |
| Contracts | none | `validate-contract.mjs` reports blackboard violations; `blackboard_write` refuses them |
| User-authored rules | Hookify runtime | none (REQ-ECCP-002) |
| Integrity of hooks | sidecar fingerprints in CI | `integrity.json` sha256 per hook and entry, checked by `validate-assets` and reported by `doctor` |
| Telemetry | several JSONL logs under `~/.claude/metrics/` and two SQLite stores, some with tool input | one project-local `.foundry/metrics/events.jsonl` with allowlisted fields; `foundry gates report` builds its output from an allowlist |

The short version: ECC has **more hooks and more switches**; Foundry has **fewer, stronger gates
with an explicit override trail**. The requirements below take ECC's switch ergonomics, input
bounds, user rules and measurement tooling, and leave its mutating and recording hooks behind.

## 3. Inventory summary

Every item, with exactly one verdict, is in **Appendix A** (110 rows). By domain:

| Domain | Rows | EXISTS | PLANNED | GAP | DECLINE | Main requirements |
|---|---|---|---|---|---|---|
| Hooks (A.1) | 57 | 9 | 3 | 28 | 17 | 002, 003, 005, 006, 007, 009, 015, 025, 027, 028, 030 |
| Scripts (A.2, 416 files) | 31 | 8 | 0 | 16 | 7 | 001, 004, 005, 009, 014–018, 020–024, 028–036 |
| Other components (A.3) | 22 | 5 | 1 | 8 | 8 | 009, 012, 016, 028, 030, 033, 034 |
| **Total** | **110** | **22** | **4** | **52** | **32** | 36 requirements |

File counts per script group, by command (`classify.mjs` then `rows.mjs` in the scratch directory):
gateguard 19 (16 + 3), hooks runtime 66, install 54, doctor/repair 3, harness-audit 13 (2 + 2 + 1 + 8),
config-health 11, catalog 2, dashboard-web 21, control-pane 22 (16 + 6), instincts/learning/memory 24
(4 + 8 + 1 + 11), context-token 20, adapters 55 (21 + 34), eval-harness 13, coordination 22
(9 + 12 + 1), canvases 17, CI validators 27 (3 + 24), release/community 7, external bridges 11,
shared library 9. Sum: 416.

"52 GAP rows" does not mean 52 requirements: rows that share a user problem share a requirement
(the brief's rule), which is why 52 GAP rows map to 36 requirements.

## Appendix A — Inventory with one verdict per row

Verdict vocabulary (shared brief): **EXISTS** (cite path) · **PLANNED** (cite milestone) · **GAP**
(cite REQ) · **DECLINE** (reason). Foundry paths are relative to the repository root.

### A.1 Hooks (57 rows: 50 registered hook units, 3 unregistered hook scripts, 4 per-harness hook files)

Columns: event · hook id · what it does · class (B = blocks, A = advisory, M = mutates, R = record-only) · profiles · verdict.

| # | Event | Hook id | What it does | Class | Profiles | Verdict |
|---|---|---|---|---|---|---|
| H01 | PreToolUse | `pre:bash:dispatcher` | runs the six Bash sub-hooks in one process; truncated input or dispatcher error blocks | B (container) | all | EXISTS — `plugins/foundry-core/hooks/guard-bash.mjs` is already one process per Bash call |
| H02 | PreToolUse | `pre:bash:block-no-verify` | blocks `--no-verify`, `-c core.hooksPath=` and command-supplied git aliases, including in `\| sh` pipelines | B | all | GAP — REQ-ECCP-003 |
| H03 | PreToolUse | `pre:bash:auto-tmux-dev` | rewrites dev-server commands to run in a detached tmux session (or `start` on Windows) | M | standard, strict | DECLINE — silently rewrites the user's command; environment-specific |
| H04 | PreToolUse | `pre:bash:tmux-reminder` | suggests tmux for long-running commands | A | strict | DECLINE — terminal-multiplexer preference, not a rule |
| H05 | PreToolUse | `pre:bash:git-push-reminder` | reminds to review before `git push` | A | strict | DECLINE — advisory noise; force-push is already gated (`git-push-force` in `guard-bash.mjs`) |
| H06 | PreToolUse | `pre:bash:commit-quality` | on `git commit`, lints staged files; blocks on `debugger`, possible secrets or linter failure | B | strict | DECLINE — duplicates the project's own pre-commit; REQ-ECCP-003 keeps those from being bypassed, `guard-write` catches secrets at write time |
| H07 | PreToolUse | `pre:bash:gateguard-fact-force` | denies destructive commands until rollback and affected files are stated; gates the first routine command per session | B | standard, strict | EXISTS — destructive rules in `plugins/foundry-core/hooks/guard-bash.mjs` (gate quality measured by REQ-ECCP-033) |
| H08 | PreToolUse | `pre:powershell:gateguard-fact-force` | the same for PowerShell | B | standard, strict | EXISTS — `guard-bash.mjs` on `PowerShell` with `lib/pwsh-scan.mjs` (M05) |
| H09 | PreToolUse | `pre:write:doc-file-warning` | warns on ad-hoc `.md`/`.txt` files outside structured directories | A | standard, strict | GAP — REQ-ECCP-002 (expressible as a user rule, not a default) |
| H10 | PreToolUse | `pre:edit-write:suggest-compact` | suggests `/compact` by tool count and token signal | A | standard, strict | GAP — REQ-ECCP-027 |
| H11 | PreToolUse | `pre:observe:continuous-learning` | async capture of every tool call's input into observations | R | standard, strict | GAP — REQ-ECCP-007 (learning from Foundry's own events; tool input never recorded) |
| H12 | PreToolUse | `pre:governance-capture` | opt-in detection of secrets, sensitive paths and approval-worthy operations, printed to stderr | R | standard, strict | EXISTS — gate events in `.foundry/metrics/events.jsonl` and `plugins/foundry-business/hooks/action-ledger.mjs` |
| H13 | PreToolUse | `pre:config-protection` | blocks edits to existing linter/formatter configs | B | standard, strict | EXISTS — default `protectedPaths` in `plugins/foundry-core/lib/foundry.mjs` (M08) |
| H14 | PreToolUse | `pre:mcp-health-check` | probes an MCP server and blocks calls during back-off when unhealthy | B | standard, strict | GAP — REQ-ECCP-006 |
| H15 | PreToolUse | `pre:edit-write:gateguard-fact-force` | denies the first edit of each file until investigation facts are given | B | standard, strict | EXISTS — read-before-write in `plugins/foundry-core/hooks/guard-write.mjs` + `track-read.mjs` (M08; escalates instead of denying) |
| H16 | PreToolUse | `pre:hookify-runtime` | evaluates user rule files before tools | B/A | all | GAP — REQ-ECCP-002 |
| H17 | UserPromptSubmit | `prompt:hookify-runtime` | evaluates user prompt rules | B/A | all | GAP — REQ-ECCP-002 |
| H18 | UserPromptSubmit | `user-prompt:context-gate` | opt-in checkpoint-and-restart protocol at ≥ 90% context | A | standard, strict | GAP — REQ-ECCP-027 |
| H19 | PreCompact | `pre:compact` | writes an LLM summary into the session file | R | standard, strict | GAP — REQ-ECCP-009 (mechanical, no model call) |
| H20 | SessionStart | `session:start` | injects prior session summary, instincts, learned skills, package manager; 8000-char cap | A | all | GAP — REQ-ECCP-009 |
| H21 | SessionStart | `session-start:plan-canvas-sessions` | lists open plan-canvas reviews | A | standard, strict | DECLINE — plan canvas declined (row S15) |
| H22 | PostToolUse | `post:dispatcher:sync` | runs eight synchronous post-tool sub-hooks in one process | container | per sub-hook | GAP — REQ-ECCP-005 (consolidation as a latency remedy) |
| H23 | PostToolUse | `post:dispatcher:async` | runs four background post-tool sub-hooks in one process | container | per sub-hook | GAP — REQ-ECCP-005 |
| H24 | PostToolUse | `post:hookify-runtime` | user rules after a tool ran | A/B | all | GAP — REQ-ECCP-002 |
| H25 | PostToolUse | `post:edit:design-quality-check` | warns when UI edits look like generic templates | A | standard, strict | DECLINE — taste heuristic; `foundry-dev:ux-review` and `ux-architect` exist |
| H26 | PostToolUse | `post:edit:accumulator` | remembers edited JS/TS files for the Stop formatter | R | standard, strict | DECLINE — only feeds H44 |
| H27 | PostToolUse | `post:edit:console-warn` | reports `console.log` lines | A | standard, strict | DECLINE — language lint belongs to the project's linter |
| H28 | PostToolUse | `post:governance-capture` | as H12 after the tool | R | standard, strict | EXISTS — `plugins/foundry-business/hooks/action-ledger.mjs` |
| H29 | PostToolUse | `post:session-activity-tracker` | one row per tool call with command text, truncated parameters, paths and diff previews | R | standard, strict | DECLINE — records tool input; contradicts Foundry's allowlist rule (weakness E5) |
| H30 | PostToolUse | `post:ecc-metrics-bridge` | per-session temp file with cost, tokens, files modified, last tools, context remaining | R | all | PLANNED — M69 (`usage` events, `foundry tokens`) |
| H31 | PostToolUse | `post:ecc-context-monitor` | context, cost, scope and loop warnings | A | standard, strict | GAP — REQ-ECCP-027 |
| H32 | PostToolUse | `post:bash:dispatcher` | runs the four post-Bash sub-hooks | container | all | DECLINE — container; its children are verdicted H33–H36 |
| H33 | PostToolUse | `post:bash:command-log-audit` | appends redacted commands to a log | R | per dispatcher | EXISTS — `plugins/foundry-business/hooks/action-ledger.mjs` (allowlisted) |
| H34 | PostToolUse | `post:bash:command-log-cost` | appends commands to a cost log | R | per dispatcher | PLANNED — M69 |
| H35 | PostToolUse | `post:bash:pr-created` | prints the PR URL and a review command | A | standard, strict | DECLINE — low value |
| H36 | PostToolUse | `post:bash:build-complete` | prints a build-complete message | A | standard, strict | DECLINE — low value |
| H37 | PostToolUse | `post:quality-gate` | per-file formatter/linter check, optional fix | A/M | standard, strict | DECLINE — project tooling; `stop-verify.mjs` already requires evidence before claims |
| H38 | PostToolUse | `post:observe:continuous-learning` | async capture of tool output into observations | R | standard, strict | GAP — REQ-ECCP-007 |
| H39 | PostToolUse | `post:skill:track` | records a Skill run and its outcome | R | standard, strict | GAP — REQ-ECCP-015 |
| H40 | PostToolUseFailure | `post:mcp-health-check` | marks a failing MCP server unhealthy, optional reconnect | R | standard, strict | GAP — REQ-ECCP-006 |
| H41 | PostToolUseFailure | `post:skill:track` | records a failed Skill run | R | standard, strict | GAP — REQ-ECCP-015 |
| H42 | Stop | `stop:hookify-runtime` | user completion rules can warn or request another turn | A/B | all | GAP — REQ-ECCP-002 |
| H43 | Stop | `stop:plan-canvas-pending` | blocks the stop to deliver browser feedback | B | all | DECLINE — plan canvas declined |
| H44 | Stop | `stop:format-typecheck` | batch-formats and typechecks files edited in the turn | M | standard, strict | DECLINE — silently rewrites source at turn end; project tooling |
| H45 | Stop | `stop:check-console-log` | warns about `console.log` in modified files | A | standard, strict | DECLINE — language lint |
| H46 | Stop | `stop:session-end` | writes or updates the session summary file | R | all | GAP — REQ-ECCP-009 |
| H47 | Stop | `stop:evaluate-session` | opt-in, once per session, asks the agent to extract patterns | B (opt-in) | all | GAP — REQ-ECCP-007 |
| H48 | Stop | `stop:cost-tracker` | appends cumulative token and cost rows per session | R | all | PLANNED — M69 (usage ingest) and `foundry-economics:ai-spend-report` |
| H49 | Stop | `stop:desktop-notify` | desktop notification with the first line of the reply | A | standard, strict | GAP — REQ-ECCP-025 |
| H50 | SessionEnd | `session:end:marker` | lifecycle marker; stops the observer when no leases remain | R | all | EXISTS — `plugins/foundry-core/hooks/session-end.mjs` |
| H51 | (unregistered) | `insaits-security-monitor` | opt-in third-party security monitor, blocks on critical findings | B | manual | DECLINE — owned by the security parity analysis; third-party service |
| H52 | (unregistered) | `context-prompt-suggestions` | suggests up to 3 skills per prompt from the routing index | A | opt-in | GAP — REQ-ECCP-028 |
| H53 | (unregistered) | `context-routing-index` | builds the skill routing index at session start | R | opt-in | GAP — REQ-ECCP-028 |
| H54 | Codex | `hooks/codex-hooks.json` (1 entry) | SessionStart bootstrap | A | — | GAP — REQ-ECCP-030 (after Track V) |
| H55 | Qoder | `hooks/qoder-hooks.json` (1 entry) | SessionStart bootstrap | A | — | GAP — REQ-ECCP-030 |
| H56 | Antigravity | `hooks/antigravity-hooks.json` (1 entry) | pre-tool config protection; denies when no trusted runtime binds | B | — | GAP — REQ-ECCP-030 |
| H57 | Hermes/OpenClaw | `hooks/hermes/` (2 Python hooks) | config protection (blocks) and console-log warning | B/A | — | GAP — REQ-ECCP-030 |

### A.2 Scripts (31 rows covering all 416 files under `scripts/`)

Groups follow the brief's list (install, doctor, harness-audit, config-health, gateguard,
dashboard-web, control-pane, catalog, eval-harness, instincts/learning, coordination, adapters)
plus the groups needed to place every file. Membership is by ordered path rules in the scratch
classifier; counts are its output.

| # | Group (files) | Representative files | What it is | Verdict |
|---|---|---|---|---|
| S01a | gateguard gating (16) | `hooks/gateguard-fact-force.js`, `hooks/gateguard-heredoc.js`, `lib/gateguard-*.js` (10), `lib/shell-split.js`, `lib/shell-substitution.js`, `lib/powershell-destructive-command.js`, `hooks/lib/shell-scan.js` | fact-forcing gate and shell analysis | EXISTS — `guard-bash.mjs`, `guard-write.mjs` read-before-write, `lib/pwsh-scan.mjs`, `lib/shell-pwsh.mjs` |
| S01b | gateguard eval and report (3) | `dev/gateguard-eval.js`, `dev/gateguard-latency.js`, `gateguard-report.js` | replay corpus scoring, latency with confidence intervals, decision report | GAP — REQ-ECCP-033 |
| S02 | hooks runtime (66) | `hooks/*.js` (the hook scripts of A.1), `hooks/run-with-flags.js`, `hooks/hook-input*.js`, `hooks/hook-watchdog.js`, `lib/hook-flags.js`, `lib/hooks-config.js`, `dsh/generate-hooks-config.js` | profiles, switches, sidecar ids, input bounds, dispatchers, watchdog | GAP — REQ-ECCP-001, 004, 005 (individual hooks verdicted in A.1) |
| S03 | install (54) | `ecc.js`, `install-apply.js`, `install-guided.js`, `install-plan.js`, `setup.js`, `uninstall.js`, `auto-update.js`, `lib/install/*` (29), `lib/install-*.js`, `lib/package-manager.js` | plan/dry-run, selective modules, hook consent, ownership-guarded install-state, settings merge with lock | GAP — REQ-ECCP-016 (install record, uninstall and repair already EXIST in M06) |
| S04 | doctor and repair (3) | `doctor.js`, `repair.js`, `list-installed.js` | install-state drift diagnosis and restoration | EXISTS — `foundry doctor`, `foundry repair`, `foundry uninstall` in `plugins/foundry-core/bin/foundry.mjs` (M06, M07) |
| S05a | harness-audit scorer (2) | `harness-audit.js`, `lib/harness-audit-consumer.js` | 12-category 0–10 scores from file-presence checks | DECLINE — composite scores from presence checks are not evidence (weakness E14); the useful checks are absorbed by REQ-ECCP-018 |
| S05b | adapter compliance (2) | `harness-adapter-compliance.js`, `lib/harness-adapter-compliance.js` | per-harness support records checked against a generated table | GAP — REQ-ECCP-029 |
| S05c | skills health (1) | `skills-health.js` | 7/30-day skill success rates, `unmeasured` label | GAP — REQ-ECCP-015 |
| S05d | maintainer operations audits (8) | `platform-audit.js`, `observability-readiness.js`, `discussion-audit.js`, `preview-pack-smoke.js`, `feedback.js`, `lib/github-*.js`, `lib/feedback-links.js` | audits of ECC's own repositories, queues and releases | DECLINE — ECC-internal maintenance; Foundry's equivalents are `foundry-oss:triage-inbox`, `foundry-pmo:status-report` and the `publish-release` runbook |
| S06 | config health and MCP inventory (11) | `config-health.py` + 3 helpers, `mcp-inventory.js`, `lib/mcp-inventory/*` (5), `lib/mcp-config.js` | broken hook/rule references, stale guards, cross-harness MCP list with redaction | GAP — REQ-ECCP-018, 032 |
| S07 | catalog and consult (2) | `catalog.js`, `consult.js` | component discovery; deterministic free-text recommender | GAP — REQ-ECCP-017 |
| S08 | dashboard-web, status and sessions (21) | `dashboard-web.js`, `status.js`, `sessions-cli.js`, `session-inspect.js`, `loop-status.js`, `operator-readiness-dashboard.js`, `lib/state-store/*` (6), `lib/session-adapters/*` (6), `lib/statusline-render.js`, `lib/session-cost-snapshot.js`, `lib/ecc_dashboard_runtime.py` | capability catalogue page, activity feed, SQLite status, session snapshots, stale-loop detection | GAP — REQ-ECCP-020 to 024, 026 (as M66 extensions; the SQLite store itself is declined, E16) |
| S09a | control pane server and actions (16) | `control-pane.js`, `lib/control-pane/*` (13), `lib/loopback-guard.js`, `lib/platform-launch.js` | local web control plane that mutates work items and runs commands | DECLINE — M66 is a read-only viewer outside every gate (decision D5); actions-by-default and an unchecked `--host` are weaknesses E9 |
| S09b | agent proximity (6) | `lib/agent-proximity/*` (5), `proximity-tick.js` | collision risk between parallel agents, advisory messages | GAP — REQ-ECCP-035 |
| S10a | memory vault and MCP (4) | `memory.js`, `memory-mcp.mjs`, `lib/memory-vault.js`, `lib/memory-vault-format.js` | explicit cross-harness memory files with lexical search | EXISTS — `.foundry/memory/facts/`, `memory_write`/`memory_search` in `plugins/foundry-core/mcp/server.mjs` (cross-harness use: REQ-ECCP-031) |
| S10b | session files, aliases, summaries (8) | `lib/session-manager.js`, `lib/session-aliases.js`, `lib/session-bridge.js`, `lib/transcript-context.js`, `lib/llm-summary.js`, `lib/observer-sessions.js` (+ 2 `.d.ts`) | session summary persistence, aliases, LLM summaries | GAP — REQ-ECCP-009, 010 |
| S10c | instinct relevance (1) | `lib/instinct-relevance.js` | ranking of instincts for SessionStart injection | EXISTS — targeted recall in `plugins/foundry-core/hooks/prompt-context.mjs` (≤ 5 facts per prompt) |
| S10d | skill evolution and improvement (11) | `lib/skill-evolution/*` (6), `lib/skill-improvement/*` (4), `skill-create-output.js` | run tracking, health, versioning, provenance, amendment proposals | GAP — REQ-ECCP-014, 015 |
| S11 | context and token profiles (20) | `profile.js`, `lib/context-*.js` (18), `lib/agent-compress.js` | lean/full profiles, routing index, carriers, selection under a byte budget | GAP — REQ-ECCP-028 |
| S12a | install targets (21) | `lib/install-targets/*` (19 adapters + helpers + registry) | per-harness install roots | GAP — REQ-ECCP-030 (after Track V, D24) |
| S12b | converters and capability matrix (34) | `agent-convert.js`, `gemini-adapt-agents.js`, `qwen-adapt-agents.js`, `sync-ecc-to-codex.sh`, `build-opencode*.js`, `build-pi-core.js`, `lib/agent-ir.js`, `lib/agent-tool-map.js`, `lib/harness-capabilities.js`, `codex/*`, `codex-git-hooks/*`, `antigravity/*` | agent IR, tool-name maps, per-harness setup | GAP — REQ-ECCP-029, 030 |
| S13 | eval harness (13) | `eval-harness.js`, `lib/eval-harness/*` (10), `gan-harness.sh`, `dev/generate-skill-triggers.js` | tamper-evident eval journals, receipts, replay; GAN loop | GAP — REQ-ECCP-034 (the GAN loop is DECLINED inside the requirement: `foundry-ai:build-eval-suite` exists) |
| S14a | worktree orchestration (9) | `orchestrate-worktrees.js`, `orchestration-status.js`, `worktree-lifecycle.js`, `orchestrate-codex-worker.sh`, `lib/tmux-worktree-orchestrator.js`, `lib/orchestration-session.js`, `lib/worktree-lifecycle/*` (2), `lib/dev-command.js` | parallel workers in worktrees, lifecycle classification | EXISTS — `plugins/foundry-core/agents/foundry-orchestrator.md`, `skills/orchestrate`, `scripts/fanout.mjs`, playbooks |
| S14b | GitHub and work-item coordination (12) | `github-coordination.js`, `lib/github-coordination/*` (6), `work-items.js`, `coordination-inventory.js` (+ lib), `lib/work-item-verification.js` | issue claiming, decomposition, work items | EXISTS — `foundry-pmo:tracker-operator`, `sync-tracker`, `groom-backlog` |
| S14c | release approval gate (1) | `release-approval-gate.js` | checks release decision registers | EXISTS — `.foundry/runbooks/publish-release.md` |
| S15 | plan and UI canvases (17) | `plan-canvas.js`, `ui-canvas.js`, `lib/plan-canvas/*` (6), `lib/ui-canvas/*` (9) | browser review of plans and editable mockups | DECLINE — a second local web product with a public-CDN script (E10); review happens in the conversation and in PRs |
| S16a | asset hygiene validators (3) | `ci/check-unicode-safety.js`, `ci/validate-no-personal-paths.js`, `ci/check-hooks-schema-keys.js` | invisible Unicode, personal paths, hook schema keys | GAP — REQ-ECCP-036 |
| S16b | other CI validators and guards (24) | `ci/validate-{agents,commands,rules,skills,hooks,install-manifests,…}.js`, `ci/issue-submission-guard.js`, `ci/pr-burst-guard.js`, `ci/scan-supply-chain-iocs.js`, `ci/validate-workflow-security.js` | asset validation, repository guards, supply chain | EXISTS — `scripts/validate-assets.mjs` enforces `AUTHORING.md`; supply-chain and workflow-security items are owned by the security parity analysis |
| S17 | release and community (7) | `release.sh`, `release-video-suite.js`, `discord/*` (4), `codemaps/generate.ts` | ECC's own release, video and Discord tooling | DECLINE — project-internal; Foundry has `foundry-oss:version-bump` and the `publish-release` runbook |
| S18 | external bridges (11) | `ito.js`, `nasiko.js`, `astra-review.js` (+ 4 lib), `claw.js`, `lib/compute-sponsor.js`, `lib/ito-environment.js`, `lib/nasiko-release.js` | bridges to third-party CLIs and services | DECLINE — third-party services outside the mission |
| S19 | shared library (9) | `lib/atomic-write.js`, `lib/path-safety.js`, `lib/utils.js` (+ `.d.ts`), `lib/inspection.js`, `lib/file-tail.js`, `lib/invocation-environment.js`, `lib/windows-bash.js`, `lib/resolve-formatter.js` | implementation utilities | DECLINE — no user-facing capability; Foundry's own stdlib helpers live in `plugins/foundry-core/lib/` |

### A.3 Other components (22 rows)

| # | Component (files) | What it is | Verdict |
|---|---|---|---|
| C01 | `ecc2/` (17 Rust source files, 21 dependencies) | alpha terminal control plane over SQLite with a daemon, session lifecycle, risk scoring, alerts | DECLINE — Rust toolchain and a mutating daemon break the zero-dependency kernel and the read-only office; its useful ideas are REQ-ECCP-021, 025 and 035 |
| C02 | `src/llm/` (24 Python files) | provider-abstraction library used only by its own tests | DECLINE — Foundry runs inside the harness; designing such a library is `foundry-ai:agent-architect` work, not kernel |
| C03 | `integrations/aura/` (7 files) | opt-in third-party trust check that calls a remote service and blocks when unreachable | DECLINE — network dependency; owned by the security parity analysis |
| C04 | `mcp-configs/mcp-servers.json` (1 file, 37 servers) | catalogue of third-party MCP servers with placeholder secrets, copied by hand | PLANNED — M70 connector catalogue |
| C05 | schemas: `hooks`, `hooks-metadata`, `plugin` (3) | hook and plugin shape validation | EXISTS — `plugins/foundry-core/hooks/integrity.json` and `scripts/validate-assets.mjs` |
| C06 | schemas: `install-state`, `install-modules`, `install-profiles`, `install-components`, `ecc-install-config` (5) | install selection and record | EXISTS — `.foundry/install-state.json` (M06) and `profiles/*.json` |
| C07 | schema: `memory` (1) | `ecc.memory.v1` document | EXISTS — `plugins/foundry-core/schemas/fact.v1.schema.json` |
| C08 | schema: `provenance` (1) | provenance of learned or imported skills | GAP — REQ-ECCP-012 |
| C09 | schema: `state-store` (1) | SQLite entity shapes | DECLINE — no database in the kernel (E16) |
| C10 | schemas: `context-carrier`, `context-pack-registry`, `context-profile` (3) | context selection declarations | GAP — REQ-ECCP-028 |
| C11 | schema: `capsule-envelope` (1) | eval journal entry | GAP — REQ-ECCP-034 |
| C12 | schema: `agent` (1) | harness-neutral agent IR | GAP — REQ-ECCP-030 |
| C13 | schema: `package-manager` (1) | package-manager preference | DECLINE — stack detection, not governance |
| C14 | manifests: `install-modules`, `install-profiles`, `install-components` (3) | module catalogue with cost labels | GAP — REQ-ECCP-016 (cost shown in the plan) |
| C15 | manifests: `context-profiles/*` (2), `context-packs/*` (2) | lean/full profiles and trigger packs | GAP — REQ-ECCP-028 |
| C16 | manifests: `install-assets/*` (3) | packaging fragments | DECLINE — ECC packaging detail |
| C17 | manifest: `pi-core.json` (1) | curated Pi package | DECLINE — harness-specific packaging (revisit with REQ-ECCP-030) |
| C18 | `tests/` suites (625 files outside the GateGuard corpus) | per-file-process runner, three-OS CI, coverage 80% | EXISTS — `node --test 'plugins/*/test/*.test.mjs'` and the M04 matrix |
| C19 | `tests/fixtures/gateguard-scenarios/` (21 files) | replay corpus for a gate | GAP — REQ-ECCP-033 |
| C20 | `ecc_dashboard.py` (1) | Tk desktop catalogue window | DECLINE — M66 already ships two renderers (D5); a third adds a Python dependency |
| C21 | `install.sh`, `install.ps1` (2) | shell and PowerShell entry points to the Node installer | EXISTS — `scripts/install.mjs` (Node, cross-platform) |
| C22 | `hooks/memory-persistence/` (2) | lifecycle contract for session persistence hooks | GAP — REQ-ECCP-009 |

