---
title: foundry-ai
description: LLM systems and retrieval-augmented generation — designing agents, building RAG pipelines, measuring quality with evaluation suites, and hardening prompts for production.
sidebar:
  order: 2.1
last_reviewed: "2026-12-08"
---

`foundry-ai` brings discipline to LLM systems: retrieval pipelines measured on a labelled query set
before any prompt is touched, agent topologies designed for failure modes before a single tool is
exposed, evaluation suites that measure rather than opine, and prompts versioned and tested like
source code.

It does **not** teach prompt writing by example. Foundry is opinionated about measurement and
gates, not about which instruction style wins on a leaderboard; every recommendation is grounded
in the system under test, not in public benchmarks on different data.

## Enable it

<!-- gen:enable:start -->
Install and enable it with the three lines below. The plugin ships `defaultEnabled: false`, so nothing loads until `/plugin enable` runs, and it depends on `foundry-core`, which the install pulls in. Restart Claude Code or run `/reload-plugins` afterwards.

```text
/plugin marketplace add fedcal/foundry
/plugin install foundry-ai@foundry
/plugin enable foundry-ai@foundry
```
<!-- gen:enable:end -->

## When to install it

- A RAG system returns wrong or missing answers, and you need to split retrieval from generation
  to find out which half is broken.
- You are designing an LLM agent and want the topology, budgets, tools and termination conditions
  engineered before the model sees a prompt.
- A prompt change is about to ship and you need proof it is an improvement, not an anecdote.
- You need to turn a production incident into a permanent regression test.

## When not to use it

- It does not generate predictions or fine-tune a model. It measures and validates.
- The corpus is small enough to fit in the context window. Put it in the prompt; retrieval is a
  cost you pay only when you must.
- You have no production traffic and no labelled data yet. Build the smallest honest eval suite
  with `build-eval-suite` first; Foundry makes it repeatable from that point forward.

## Agents

<!-- gen:agents:start -->
| Agent | Model | Effort | Max turns | Tools | Notes |
|---|---|---|---|---|---|
| `agent-architect` | `opus` | `high` | 40 | all tools | memory: project |
| `llm-evaluator` | `opus` | `high` | 40 | all tools | memory: project |
| `prompt-engineer` | `sonnet` | `medium` | 30 | all tools | memory: project |
| `rag-engineer` | `sonnet` | `medium` | 40 | all tools | memory: project |

| Agent | Use it when | Writes |
|---|---|---|
| `agent-architect` | Use before building an agent, when an agent loops, stalls, burns budget or corrupts state, or when someone proposes adding a second agent to fix the first. | `adr.v1` → `.foundry/blackboard/<wave>/agent-architect.json` |
| `llm-evaluator` | Use before claiming a model, prompt or pipeline change is an improvement, when quality is discussed anecdotally, when a judge score is about to be trusted, or when a release needs a quality gate. | `finding.v1` → `.foundry/blackboard/<wave>/llm-evaluator.json` |
| `prompt-engineer` | Use when writing or changing a production prompt, when output parsing fails intermittently, when a prompt is embedded as a string literal in application code, or before A/B testing a prompt change. | `review.v1` → `.foundry/blackboard/<wave>/prompt-engineer.json` |
| `rag-engineer` | Use when answers are wrong or missing from a RAG system, when designing an index, when choosing or changing an embedding model, or when someone proposes fixing retrieval quality by editing the prompt. | `review.v1` → `.foundry/blackboard/<wave>/rag-engineer.json` |
<!-- gen:agents:end -->

## Skills

<!-- gen:skills:start -->
| Skill | Invocation | Example |
|---|---|---|
| `build-eval-suite` | `/foundry-ai:build-eval-suite [suite-name] [--from-traces path]` | `/foundry-ai:build-eval-suite support-bot --from-traces .foundry/traces/support-2026-11.jsonl` |
| `build-rag-pipeline` | `/foundry-ai:build-rag-pipeline [corpus-path] [--diagnose]` | `/foundry-ai:build-rag-pipeline docs/handbook --diagnose` |
| `design-agent-tools` | `/foundry-ai:design-agent-tools [agent-or-module-path]` | `/foundry-ai:design-agent-tools src/agents/billing` |
| `harden-prompt` | `/foundry-ai:harden-prompt [prompt-path-or-name]` | `/foundry-ai:harden-prompt prompts/summarise-ticket.md` |

| Skill | Use it when | Input → output |
|---|---|---|
| `build-eval-suite` | Use before claiming a prompt, model or pipeline change is an improvement, when quality is argued anecdotally, before a first release of an AI feature, or when a judge score is about to be trusted as a gate. Produces evals/<suite>/ and a CI job. | requirement.v1 -> plan.v1 + evals/<suite>/ |
| `build-rag-pipeline` | Use when starting a RAG feature, when a RAG system returns wrong or empty answers, before changing an embedding model or chunker, or when someone proposes fixing retrieval by editing the prompt. Produces docs/rag/<index>.md, a versioned query set and a CI retrieval gate. | requirement.v1 -> plan.v1 + docs/rag/<index>.md |
| `design-agent-tools` | Use before giving an agent its first tool, when an agent loops, retries, misuses arguments or takes an action nobody authorised, or when adding a write capability to an existing agent. | requirement.v1 -> plan.v1 + docs/agents/<agent>-tools.md |
| `harden-prompt` | Use before changing a live prompt, when output parsing fails intermittently, when a prompt lives inline in application code, or when a model upgrade is planned. | requirement.v1 -> review.v1 + prompts/<name>/v<N>.md |

| Skill | Model | Effort | Invoked by | Tools | Declared agent | Forks |
|---|---|---|---|---|---|---|
| `build-eval-suite` | `opus` | `high` | you or Claude | Allowed tools: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` |  | no |
| `build-rag-pipeline` | `sonnet` | `medium` | you or Claude | Allowed tools: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` |  | no |
| `design-agent-tools` | `sonnet` | `medium` | you or Claude | Allowed tools: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` |  | no |
| `harden-prompt` | `sonnet` | `medium` | you or Claude | all tools |  | no |

Claude Code reads `agent` together with `context: fork`. Where the Forks column says no, the skill only names the agent in its own text.
<!-- gen:skills:end -->

## Hooks

<!-- gen:hooks:start -->
This plugin registers no hooks.
<!-- gen:hooks:end -->

## What else it ships

`references/` directories bundled in each skill provide concrete recipes: chunking strategies per
document family (contracts, API docs, support tickets, tables, transcripts), rubric templates for
groundedness and instruction adherence, judge-bias controls (position, verbosity, self-preference),
prompt anatomy with worked before/after examples, and injection test cases.

## Limits

- Retrieval metrics are only as good as the labelled query set. A set of 20 hand-written queries
  on a 10-GB corpus is guessing. Foundry enforces a minimum and requires real user queries or a
  domain-expert authored set.
- Evaluation suites catch regressions, not blind spots in your original design. An eval that
  scores only on items you invented measures your imagination, not your system's real risk.
- Prompts are one of five places an LLM system can fail: retrieval quality, tool design, state
  management, the model itself, and the prompt. A 1% prompt change will not fix a 50% retrieval
  failure, and this agent will tell you so.
- Performance budgets and latency analysis belong in `foundry-quality:performance-engineer`, not
  here. Foundry-ai is opinionated about quality, not cost.
