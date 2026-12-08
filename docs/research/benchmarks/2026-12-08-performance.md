# Foundry runtime performance benchmarks — 2026-12-08

Status: **in progress** (sections are filled as each run completes; raw numbers live in
`evals/perf/results/*.json`).

## Scope and method

Deterministic, free benchmarks of Foundry's own runtime: no model calls, no network. Every run
uses a throwaway project created with `foundry init` under a scratch directory; the main
checkout's `.foundry/` is never touched. Scripts are Node standard library only and live in
`evals/perf/`:

| Script | Measures |
|---|---|
| `evals/perf/bench-hooks.mjs` | every hook registration in `plugins/*/hooks/hooks.json`, cold and warm, plus per-tool-call chains |
| `evals/perf/bench-cli.mjs` | `foundry` subcommand wall time; memory scaling at 19/200/2,000 facts; `gates report` vs metrics log size |
| `evals/perf/bench-mcp.mjs` | MCP server start-up, first call and steady-state per-call latency; `memory_search` scaling |
| `evals/perf/check-token-surface.mjs` | the `foundry tokens` plugin-surface figure against an independent character count |

Reproduce: `FOUNDRY_BENCH_SCRATCH=<dir> node evals/perf/<script>.mjs` (flags in each file header).

## Machine

| Field | Value |
|---|---|
| Machine | MacBook Pro, Apple M6, 12 cores, 16 GiB |
| OS | macOS 27.2.1 (Darwin 27.2.0, arm64) |
| Node | v26.13.1 |
| Build measured | `9059b0f` on `bench/perf-2026-12-08` (= `phase1/integration` + this harness) |
| Load | 1-min load average 1.26–1.94 during the hook run (other desktop work present) |

Single machine, single run per section: every figure here is `confidence: medium` for this
machine and `low` for any other OS (see G7). Percentiles are nearest-rank over raw samples, never
averaged across runs.

## 1. Per-hook latency

Workload: each of the 37 cases below, spawned as Claude Code spawns a command hook (`node
<script>`, JSON payload on stdin, `CLAUDE_PLUGIN_ROOT` and `CLAUDE_PROJECT_DIR` set, cwd at the
project). Closed model, one spawn at a time, cases round-robin, N = 200 warm runs per case after
one cold run. Project: fresh `foundry init`, 19 facts, read ledger reset each round. All 23
registrations in the four `hooks.json` files are covered (the script fails otherwise), and every
case's decision was identical on all 201 runs (0 mismatches). "Cold" is the first spawn in the run;
the OS page cache could not be purged. The floor is `node empty.mjs` measured the same way: it is
Node start-up, which Foundry cannot remove except by not spawning.

### Per hook (N = 200 warm runs each, plus 1 cold; ms, spawn to exit)

| case | plugin | event | outcome | payload B | cold | p50 | p95 | p99 | max | p50 − floor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| floor:empty-node | — | floor | exit0:silent | 78 | 18.04 | 17.65 | 19.12 | 20.44 | 21.78 | 0.00 |
| session-start | foundry-core | SessionStart | exit0:context | 164 | 28.91 | 28.29 | 30.01 | 32.26 | 34.69 | 10.64 |
| prompt-context:relevant | foundry-core | UserPromptSubmit | exit0:context | 215 | 23.34 | 23.2 | 24.68 | 25.68 | 28.83 | 5.55 |
| prompt-context:irrelevant | foundry-core | UserPromptSubmit | exit0:silent | 213 | 25.37 | 24.02 | 26.04 | 26.91 | 29.14 | 6.37 |
| guard-bash:allow-small | foundry-core | PreToolUse | exit0:silent | 200 | 23.7 | 23.51 | 25.24 | 27.12 | 27.86 | 5.86 |
| guard-bash:allow-95KB | foundry-core | PreToolUse | exit0:silent | 105078 | 35.28 | 34.89 | 37 | 38.84 | 46.02 | 17.24 |
| guard-bash:block-rm-rf | foundry-core | PreToolUse | deny(exit2) | 204 | 24.1 | 24.45 | 26.24 | 27.26 | 28.52 | 6.80 |
| guard-bash:block-force-push | foundry-core | PreToolUse | deny(exit2) | 218 | 24.57 | 24.04 | 25.38 | 27.09 | 29.24 | 6.39 |
| guard-bash:pwsh-allow | foundry-core | PreToolUse | exit0:silent | 213 | 23.67 | 24.17 | 25.66 | 26.29 | 29.25 | 6.52 |
| guard-bash:skill-shell | foundry-core | PreSkillShellCommand | exit0:silent | 210 | 23.22 | 23.41 | 25.35 | 26.89 | 42.14 | 5.76 |
| guard-bash:skill-pwsh | foundry-core | PreSkillShellCommand | exit0:silent | 218 | 24.5 | 24.01 | 25.82 | 26.84 | 30.43 | 6.36 |
| guard-write:allow-new-small | foundry-core | PreToolUse | exit0:silent | 306 | 21.85 | 22.69 | 24.6 | 26.06 | 26.62 | 5.04 |
| guard-write:allow-new-1MB | foundry-core | PreToolUse | exit0:silent | 1066285 | 26.68 | 25.07 | 26.84 | 28.69 | 29.26 | 7.42 |
| guard-write:block-secret | foundry-core | PreToolUse | deny(exit2) | 325 | 22.02 | 22.8 | 24.64 | 25.83 | 26.25 | 5.15 |
| guard-write:escalate-unread-existing | foundry-core | PreToolUse | exit0:ask | 311 | 23.25 | 23.34 | 25 | 25.92 | 48.09 | 5.69 |
| connector-gate:read | foundry-core | PreToolUse | exit0:silent | 201 | 21.99 | 22.45 | 24.11 | 25.1 | 26.05 | 4.80 |
| connector-gate:outward | foundry-core | PreToolUse | exit0:ask | 209 | 23.1 | 23.26 | 24.87 | 26.87 | 28.17 | 5.61 |
| validate-contract:blackboard | foundry-core | PostToolUse | exit0:context | 357 | 22.28 | 22.28 | 24.07 | 25.75 | 26.67 | 4.63 |
| validate-contract:other | foundry-core | PostToolUse | exit0:silent | 333 | 21.79 | 21.29 | 22.83 | 23.82 | 24.05 | 3.64 |
| track-read:read | foundry-core | PostToolUse | exit0:silent | 338 | 21.92 | 21.76 | 23.49 | 24.86 | 28.83 | 4.11 |
| track-read:write | foundry-core | PostToolUse | exit0:silent | 334 | 23.09 | 21.97 | 23.71 | 25.09 | 28.57 | 4.32 |
| lateral-inject | foundry-core | SubagentStart | exit0:silent | 192 | 22.31 | 21.5 | 23.54 | 24.8 | 58.29 | 3.85 |
| subagent-firewall | foundry-core | SubagentStop | exit0:silent | 235 | 21.68 | 21.99 | 23.79 | 26.58 | 27.4 | 4.34 |
| strike-check | foundry-core | SubagentStop | exit0:silent | 235 | 21.32 | 21.45 | 23.51 | 25.55 | 30.98 | 3.80 |
| stop-verify:transcript-50-lines | foundry-core | Stop | exit0:silent | 299 | 23.02 | 21.83 | 23.26 | 24.8 | 24.86 | 4.18 |
| stop-verify:transcript-20MB | foundry-core | Stop | exit0:silent | 298 | 26.04 | 26.12 | 27.88 | 28.1 | 32.23 | 8.47 |
| precompact-persist | foundry-core | PreCompact | exit0:text | 160 | 23.75 | 23.62 | 25.19 | 25.99 | 27.13 | 5.97 |
| session-end | foundry-core | SessionEnd | exit0:silent | 160 | 23.42 | 22.29 | 24.35 | 25.66 | 26.83 | 4.64 |
| model-switch | foundry-core | PostModelSwitch | exit0:silent | 148 | 22.02 | 21.58 | 23.12 | 25.74 | 26.66 | 3.93 |
| action-ledger:bash | foundry-business | PostToolUse | exit0:silent | 260 | 19.38 | 19.1 | 20.75 | 22.3 | 22.88 | 1.45 |
| action-ledger:outward-bash | foundry-business | PostToolUse | exit0:silent | 275 | 20.98 | 20.03 | 21.81 | 23.09 | 23.96 | 2.38 |
| action-ledger:mcp | foundry-business | PostToolUse | exit0:silent | 271 | 19.33 | 19.91 | 21.47 | 22.75 | 23.41 | 2.26 |
| action-ledger:failure | foundry-business | PostToolUseFailure | exit0:silent | 284 | 18.63 | 18.98 | 20.55 | 22 | 39.38 | 1.33 |
| action-ledger:failure-mcp | foundry-business | PostToolUseFailure | exit0:silent | 277 | 21.33 | 18.92 | 20.89 | 21.53 | 32.34 | 1.27 |
| action-ledger:skill-shell | foundry-business | PreSkillShellCommand | exit0:silent | 210 | 18.6 | 18.92 | 20.53 | 21.09 | 22.36 | 1.27 |
| guard-claims:plain | foundry-growth | PreToolUse | exit0:silent | 336 | 18.7 | 19.26 | 20.84 | 21.74 | 21.92 | 1.61 |
| guard-claims:claims | foundry-growth | PreToolUse | exit0:ask | 377 | 20.3 | 20.49 | 21.93 | 22.64 | 23.99 | 2.84 |

Decision mismatches across runs: 0. 1-min load average during the run: 1.26–1.94. Metrics log at end: 220497 bytes. Wall time 227.837 s.

### Per tool call (N = 100; ms)

| tool call | hooks (per event) | sequential p50 | p95 | p99 | concurrent-per-event p50 | p95 | p99 | max |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bash call, core (showcase set) | guard-bash:allow-small | 23.58 | 25.24 | 25.59 | 23.58 | 25.16 | 25.9 | 26.04 |
| Bash call, core + business | guard-bash:allow-small → action-ledger:bash | 42.48 | 44.47 | 45.95 | 42.49 | 45.35 | 46.32 | 48.26 |
| Write call, core (showcase set) | guard-write:allow-new-small → validate-contract:other + track-read:write | 67.83 | 73.68 | 84.19 | 46.71 | 51.47 | 55.84 | 90.54 |
| Write call, core + business + growth | guard-write:allow-new-small + guard-claims:plain → validate-contract:other + track-read:write + action-ledger:bash | 107.19 | 113.13 | 117.83 | 48.15 | 52.36 | 53.38 | 55.78 |
| Read call, core | track-read:read | 22.2 | 23.83 | 24.92 | 22.16 | 23.92 | 24.52 | 27.33 |
| MCP call, core + business | connector-gate:read → action-ledger:mcp | 42.51 | 46.67 | 47.95 | 42.74 | 45.72 | 48.14 | 49.16 |
| User prompt, core | prompt-context:relevant | 23.88 | 26.59 | 27.57 | 23.94 | 26.82 | 27.43 | 27.5 |


**Reading.** Every hook is between 19 and 35 ms p50 on this machine, and the highest p95 is
37.0 ms (`guard-bash` on a 95 KB command). No hook is near the 100 ms p95 line M66 sets for
Windows. Of each hook's time, 17.65 ms (p50) is the Node start-up floor. Foundry's own work is
1–7 ms p50 per hook, with two exceptions:
- `guard-bash` on a 95 KB, 2,000-line command adds 17.2 ms over the floor, compared with 5.9 ms for
  `ls -la`. The cost grows with command size.
- `session-start` adds 10.6 ms. That includes three `git` subprocesses, which fail at once here
  because the project is not a repository. See §1b.

Cold and warm differ by under 2 ms for every case because the page cache stays warm. The real
cold start, the first hook after boot or after a plugin update, was not measured.

**Chains.** Claude Code runs the hooks matched for one event in parallel, while PreToolUse and
PostToolUse fire at different points in the call. The concurrent-per-event column is what the user
waits for, and it adds across events:
- The showcase set (core) adds 23.6 ms p50 to a Bash call and 46.7 ms p50 (51.5 p95) to a Write call.
- With business and growth also enabled, a Write call costs 48.2 ms p50. If the hooks ran
  serially, it would cost 107 ms.

## 3. CLI wall time, and 5. scaling

Workload: each command was spawned 30 times, one at a time, after one cold run. The project was a
fresh `foundry init` seeded with 19 facts, matching this repository's own memory size on
2026-12-08. The timing runs from spawn to exit.

Four rows exited 2 (could-not-measure) in a bare project: `gates report` (no metrics log),
`models audit` (no agents directory), `packs list` and `packs check` (no enabled plugin). Those
rows time the discovery path only. §3b times them again with real inputs.

### CLI (N = 30; ms)

| command | exit | cold | p50 | p95 | p99 | max |
| --- | --- | --- | --- | --- | --- | --- |
| `node (empty script, floor)` | 0 | 19.14 | 17.16 | 18.98 | 19.18 | 19.18 |
| `foundry --help` | 0 | 24.11 | 24.88 | 26.47 | 26.54 | 26.54 |
| `foundry doctor` | 0 | 101.16 | 80.48 | 83.97 | 85.46 | 85.46 |
| `foundry tokens` | 0 | 32.52 | 27.23 | 29.38 | 30.34 | 30.34 |
| `foundry gates report` | 2 | 24.42 | 24.88 | 25.55 | 26.16 | 26.16 |
| `foundry memory index` | 0 | 29.95 | 30.09 | 32.03 | 32.54 | 32.54 |
| `foundry memory search database` | 0 | 26.77 | 26.14 | 27.4 | 27.4 | 27.4 |
| `foundry models audit` | 2 | 27.18 | 25.89 | 27.11 | 28.44 | 28.44 |
| `foundry packs list` | 2 | 25.15 | 25.09 | 26.2 | 26.49 | 26.49 |
| `foundry packs check jurisdiction/global-baseline` | 2 | 26.01 | 25.45 | 26.95 | 27.24 | 27.24 |
| `foundry runbooks` | 0 | 25.71 | 24.6 | 27.19 | 27.85 | 27.85 |

### Memory scaling (ms)

| facts | seed s | writeFact last-50 p50 | p95 | memory index p50 | p95 | INDEX.md B | search 1% p50 | p95 | search none p50 | prompt-context hit p50 | p95 | prompt-context none p50 | p95 | tokens p50 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 19 | 0.01 | 0.49 | 0.77 | 29.57 | 31.17 | 2030 | 25.99 | 27.96 | 25.98 | 23.48 | 25.8 | 24.11 | 25.15 | 26.99 |
| 200 | 0.61 | 5.07 | 5.71 | 33.66 | 35.58 | 16289 | 29.95 | 31.24 | 30.01 | 26.71 | 28.27 | 28.17 | 32.19 | 30.26 |
| 2000 | 57.62 | 56.63 | 60.91 | 111.01 | 120.55 | 16226 | 56.82 | 58.8 | 56.58 | 53.36 | 55.75 | 54.03 | 55.05 | 55.73 |

### `foundry gates report` vs metrics log size (ms)

| log | lines | exit | p50 | p95 | p99 | max |
| --- | --- | --- | --- | --- | --- | --- |
| empty | 0 | 0 | 25.17 | 26.09 | 28.34 | 28.34 |
| 100KB | 1202 | 0 | 26.14 | 27.64 | 27.98 | 27.98 |
| 1MB | 12301 | 0 | 30.38 | 33.17 | 36.33 | 36.33 |
| 5MB | 61501 | 0 | 48.19 | 49.96 | 53.16 | 53.16 |
| 5MB+rolled 5MB | 123002 | 0 | 68.2 | 69.96 | 70.09 | 70.09 |


**Reading.**

- **Every CLI command runs in 25–31 ms p50, except `doctor` at 80 ms p50 (84 ms p95).** Its work
  above the Node floor is about 63 ms.
- **`writeFact`, the library call behind `memory_write`, is O(n) in the number of facts.** One call
  costs 0.49 ms at 19 facts, 5.07 ms at 200 and 56.6 ms at 2,000. That is about 28 µs per existing
  fact, so building a memory one fact at a time is O(n²): seeding 2,000 facts took 57.6 s.
- **The `prompt-context` hook runs on every user prompt and is also O(n).** It reads and parses
  every fact file each time (`searchFacts` → `activeFacts`). It costs 23.5 ms p50 at 19 facts,
  26.7 ms at 200 and 53.4 ms at 2,000, which is about +15 µs per fact. A linear extrapolation,
  not measured, puts it near 100 ms p50 at about 5,000 facts.
- **`memory search` follows the same curve:** 26 → 30 → 57 ms. It costs the same whether the
  query matches 1% of the facts or none, which confirms that the scan, not the ranking, dominates.
- **`memory index` costs 111 ms p50 at 2,000 facts.** `INDEX.md` stays at about 16 KB from 200
  facts upward because the token budget truncates it.
- **`gates report` is linear in log size: about 4 ms per MB plus a 25 ms floor.** The log rolls at
  5 MB and the report reads two generations, so the worst case is bounded. At 10 MB (123,002
  events) it costs 68 ms p50.

### 3b. Commands that need real inputs (N = 30; ms)

`evals/perf/bench-cli-extra.mjs` runs `models audit` with `--agents` pointed at every plugin's
`agents/` directory (13 directories, 81 agents). It runs `packs` against the `pack.v2` fixtures in
`foundry-core/test/fixtures/packs`, because no shipped pack declares `checks[]` today
(`grep -rl '"checks"' plugins` matches only fixtures and the schema).

| command | exit | p50 | p95 | p99 | max | first output |
| --- | --- | --- | --- | --- | --- | --- |
| `foundry models audit --agents x13` | 0 | 36.35 | 38.55 | 47.53 | 47.53 | Model audit: 81 agent(s); registry checked 2026-11-30, expires 2027-02-28 / scal |
| `foundry packs list (fixtures)` | 0 | 27.8 | 31.08 | 33.57 | 33.57 | jurisdiction/fx-na pack.v2 1 controls fx-legal / standard/fx-std pack.v2 2 contr |
| `foundry packs check standard/fx-std (fixtures)` | 1 | 49.74 | 52.7 | 53.86 | 53.86 | [ / { |
| `foundry packs check tax/it (fixtures)` | 2 | 28.51 | 31.34 | 34.2 | 34.2 | [ / { |

`packs check standard/fx-std` exits 1 because the fixture's checks find gaps, so that run did the
real work: 49.7 ms p50. `tax/it` exits 2 by fixture design.

### 1b. `session-start` in a real git repository (N = 50; ms)

`evals/perf/bench-session-git.mjs` ran the hook in a throwaway `git clone --no-hardlinks` of this
repository (974 tracked files, 32 MB `.git`). Clean tree: p50 43.48, p95 47.86, p99 197.56 (a
single outlier), max 197.56. With 2,000 untracked files: p50 43.45, p95 44.93, max 45.77. Compared
with the non-repository case in §1 (28.3 ms p50), the three `git` subprocesses
(`rev-parse`, `status --porcelain`, `log -1`) add about 15 ms. Run alone, one
`git status --porcelain` took 33 ms. SessionStart fires once per session, on resume, on clear and
on compact, so this is not a per-tool-call cost.

## 4. MCP server

Workload: `node plugins/foundry-core/mcp/server.mjs` with newline-delimited JSON-RPC over stdio,
framed as `test/mcp.test.mjs` frames it, and `FOUNDRY_PROJECT_DIR` pointing at a throwaway
project with 19 facts and one runbook. Start-up was measured over 30 fresh processes. The first
call on each fresh server is reported apart from steady state. Steady state is one warm server
with sequential calls (one in flight, closed model) after a discarded warm-up call. Each reply
was checked: errors count JSON-RPC errors and `isError: true`. The scaling rows reuse the 19-,
200- and 2,000-fact projects from §5.


| measure | N | errors | p50 | p95 | p99 | max |
| --- | --- | --- | --- | --- | --- | --- |
| start-up (spawn → initialize reply) | 30 | 0 | 21.59 | 23.23 | 33.95 | 33.95 |
| first memory_search on a fresh server | 30 | — | 1.61 | 1.84 | 2 | 2 |
| memory_search (warm) | 500 | 0 | 0.31 | 0.35 | 0.49 | 0.65 |
| runbook_get (warm) | 500 | 0 | 0.05 | 0.06 | 0.08 | 0.15 |
| runbook_list (warm) | 500 | 0 | 0.06 | 0.08 | 0.11 | 0.16 |
| contract_validate (warm) | 500 | 0 | 0.04 | 0.06 | 0.09 | 0.13 |
| blackboard_write (warm) | 500 | 0 | 0.17 | 0.34 | 1.39 | 2.09 |
| token_report (warm) | 100 | 0 | 0.92 | 1.25 | 1.34 | 1.54 |
| memory_search @ 19 facts, 1% hit | 200 | 0 | 0.32 | 0.42 | 0.5 | 0.75 |
| memory_search @ 19 facts, no hit | 200 | 0 | 0.55 | 0.61 | 0.83 | 0.89 |
| memory_search @ 200 facts, 1% hit | 200 | 0 | 2.33 | 2.6 | 2.97 | 3.06 |
| memory_search @ 200 facts, no hit | 200 | 0 | 4.44 | 5.03 | 5.42 | 7.47 |
| memory_search @ 2000 facts, 1% hit | 200 | 0 | 25 | 28.46 | 30.12 | 31.76 |
| memory_search @ 2000 facts, no hit | 200 | 0 | 46.06 | 50.74 | 54.17 | 56.98 |


**Reading.**

- **Start-up costs 21.6 ms p50, close to the Node floor.** Once the server is warm, every tool
  answers in under 1 ms p50 at 19 facts.
- **`memory_search` is O(n) in facts on every call.** Nothing is cached between calls: each call
  re-reads and re-parses every fact file through `searchFacts` → `activeFacts`. A matching query
  costs 0.32 ms at 19 facts, 2.33 ms at 200 and 25.0 ms at 2,000.
- **Defect D2: a query that matches nothing costs about twice as much** (46.1 ms at 2,000
  facts). `mcp/server.mjs:164` calls `activeFacts(ROOT)` a second time only to print the count
  in the "no match" message. That repeated scan is about 46% of the no-hit time, from
  (46.06 − 25.00) / 46.06.

Source for the chain model in §2: the Claude Code hooks reference
(code.claude.com/docs/en/hooks, read 2026-12-08) says "When an event fires, its matching hooks run
in parallel."

## 7. Context cost: is the `foundry tokens` surface estimate right?

`evals/perf/check-token-surface.mjs` parsed the YAML frontmatter of all 165 agent and skill files
(81 agents and 84 skills across 13 plugins) with its own parser, including block scalars and
multi-line continuations. It compared each full `description` with what
`foundry tokens` reads (`/^description:\s*(.+)$/m`, `bin/foundry.mjs:442`). It also ran
`foundry tokens` in a throwaway project with `HOME` set to that project, so no settings file
enabled a plugin and the CLI printed its "upper bound" mode.

| Figure | Value |
|---|---|
| Description characters, my own parse (all plugins) | 82,392 |
| Description characters, Foundry's regex | 82,392 (0 files undercounted) |
| Σ ceil(chars / 4), computed independently | 20,663 |
| `foundry tokens` "plugin surface (upper bound)" | ~20,663 tokens, exit 0 |
| Largest plugins by description characters | foundry-dev 15,933 · foundry-pmo 10,566 · foundry-growth 9,935 |

**Verdict.** The character count is exact today because every description is a single line. The
figure is still an estimate of the wrong quantity, for three reasons:

1. **Characters ÷ 4 is unverified.** No tokenizer and no model call were used, so this benchmark
   cannot confirm the token count. Only `foundry usage ingest` of measured usage can (M88).
2. **The regex silently undercounts a folded description.** A `description: >` block scalar would
   be counted as 1 character. Nothing in `validate-assets.mjs` forbids block scalars: it checks only
   presence, a 40-character minimum and the when-to-use clause (lines 329–391). This is defect D4,
   latent today.
3. **What the harness loads is not what the files contain.** The listing also carries the
   `plugin:name` prefix of each entry, which the estimate omits. The harness may also drop
   descriptions. In the session that ran this benchmark, the injected skill listing showed
   descriptions for `foundry-core`, `foundry-dev` and `foundry-research` skills, but **names only**
   for the `foundry-quality`, `foundry-ops`, `foundry-pmo`, `foundry-economics`,
   `foundry-legal`, `foundry-oss`, `foundry-ai`, `foundry-data` and `foundry-growth` skills. So
   the real eager cost of the full set is **lower** than 20,663, and those skills are routed by
   name alone. That is a routing-quality cost that no Foundry figure shows. This was observed once,
   on Claude Code's own listing. The truncation rule was not read from documentation.
