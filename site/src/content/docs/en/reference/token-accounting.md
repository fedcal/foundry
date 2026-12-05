---
title: Token accounting and budgets
description: How Foundry records measured token usage, labels every figure estimated or measured, reports the cache-read ratio, and warns when a wave exceeds its token budget.
sidebar:
  order: 10
last_reviewed: "2026-11-30"
---

Foundry used to print one kind of number: an estimate at about four characters per token. Since M69
every figure is labelled `[estimated]` or `[measured]`, and `foundry usage ingest` is how a measured
number gets in. Money is not computed here: it stays in `foundry-economics` and `pricing.json`.

## What counts as measured, and from where

| Source | Status on 2026-11-30 | Gives you |
|---|---|---|
| OpenTelemetry metrics `claude_code.token.usage`, written to a file | Documented by Claude Code (monitoring-usage page, read 2026-11-30) and read out of the 2.1.332 binary | input, output, `cacheRead`, `cacheCreation`, per model, agent, skill and plugin |
| Session transcripts under `~/.claude/projects` | **Observed, not documented.** Checked on one machine on 2026-11-30: assistant lines carry `message.usage` with `input_tokens`, `output_tokens`, `cache_read_input_tokens` and `cache_creation_input_tokens`, and one reply spans several lines that repeat the same usage | per session and model, no agent name |
| `/cost` and `/usage` | Interactive only | not machine-readable here |

The transcript shape can change in any release. Prefer the OpenTelemetry source; use transcripts as a
fallback. When both cover a session, Foundry counts the OpenTelemetry rows and ignores that
session's transcript rows, so nothing is counted twice.

## Collecting OpenTelemetry metrics to a file

Foundry reads files only and has no network listener. You need a collector that writes OTLP/JSON to
disk. The Claude Code variables below are documented; the collector `file` exporter is described in
the OpenTelemetry Collector documentation. **This repository's tests run on fixtures of the OTLP/JSON
shape, not on an export from a live collector**, so check your first export before relying on it.

```bash
export CLAUDE_CODE_ENABLE_TELEMETRY=1
export OTEL_METRICS_EXPORTER=otlp
export OTEL_EXPORTER_OTLP_PROTOCOL=http/json
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
# Counters must arrive as deltas. Cumulative output would be summed again at every interval.
export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta
```

```yaml
# collector.yaml: receive OTLP over HTTP, write one JSON request per line
receivers:
  otlp:
    protocols:
      http: {}
exporters:
  file:
    path: ./otel-metrics.jsonl
service:
  pipelines:
    metrics:
      receivers: [otlp]
      exporters: [file]
```

The console exporter prints a language-specific dump, not OTLP/JSON, and is not parsed.

Names redacted before Claude Code 2.1.273 produce no agent, skill or plugin attribution, and
`plugin_model_*` requests are counted only from 2.1.324, so totals step up at that release.

## Ingesting

```bash
foundry usage ingest otel-metrics.jsonl --wave audit-2026-12
foundry usage ingest ~/.claude/projects/<project>/<session>.jsonl
foundry tokens
```

The format is detected from the content. `--wave` and `--workflow` label the rows so a budget can
find them. Ingesting the same content twice writes nothing the second time.

**Counts, never content.** Each row is a `usage` event in `.foundry/metrics/events.jsonl` built from
an allowlist: `session`, `agent`, `skill`, `plugin`, `model`, `source`, `wave`, `workflow`, `input`,
`output`, `cacheRead`, `cacheCreation` and `batch`. Name fields must look like identifiers, so a
sentence in a name field is dropped. The readers never open message text, tool input or tool output.
A test plants prompt text in both fixtures and fails if any of it reaches the file.

## Labels and the cache-read ratio

`foundry tokens` and the MCP `token_report` mark every figure `estimated` or `measured`
(`"basis": "estimated"` in `token_report`). With nothing ingested, all figures are estimates and the
output says so.

The cache-read ratio is cache-read tokens divided by all input tokens (`input + cacheRead +
cacheCreation`). When a source exposes no cache counts it prints `could-not-measure`, never `0`.

## Cost

```bash
node plugins/foundry-economics/skills/ai-spend-report/scripts/aggregate-events.mjs
```

The report adds a measured-usage table: usage times the matching `pricing.json` entry. A model with
no price, or a zero placeholder, shows `<<UNPRICED>>`, never zero. A `pricing.json` whose `asOf` is
older than 90 days is flagged as stale. Cache-write and cache-read use `cacheWritePerMTok` and
`cacheReadPerMTok`; if either is missing and tokens of that kind exist, the model is unpriced.

## Token budgets

```json
{ "tokenBudgets": { "audit-2026-12": { "tokens": 2000000, "scope": "wave" } } }
```

`scope` is `wave` (default) or `workflow`. At `SessionEnd`, Foundry compares the measured total of
rows labelled with that name; with none, it estimates from the artifacts under
`.foundry/blackboard/<name>/`. Over budget, it prints one line to stderr and records
`budgetWarnings` on the existing `session_end` event, stating `measured` or `estimated`. No third
event kind exists.

**Budgets only warn.** No hook is verified to stop a running wave or workflow in interactive and
headless mode. `"mode": "stop"` is therefore rejected by configuration validation with a message
(`foundry doctor` shows it) and the entry is not applied. It is never accepted and then ignored.

## Model switches

`PostModelSwitch` writes one `model_switch` event with `session`, `from`, `to` and the switch source
when Claude Code reports one of `command`, `picker`, `sdk`, `auto` or `resume`. Whether a switch
invalidates the prompt cache is not established, so Foundry prints no cache warning.
