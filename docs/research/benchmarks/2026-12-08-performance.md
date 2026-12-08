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

Filled from `machine` in the result files.
