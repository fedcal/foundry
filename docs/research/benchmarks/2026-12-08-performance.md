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
