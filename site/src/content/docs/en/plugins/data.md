---
title: foundry-data
description: Data science and classical machine learning — exploratory analysis that reaches a verdict, baselines before models, evaluation beyond accuracy, and notebooks turned into production systems.
sidebar:
  order: 2.2
last_reviewed: "2026-09-03"
---

`foundry-data` covers the work that happens before and after a model is trained: profiling a
dataset until you can say whether it can answer the question at all, refusing to train a complex
model before a trivial baseline exists, evaluating beyond the single headline metric, and turning
a notebook into something that keeps working when nobody is watching it.

It detects the stack instead of assuming it. Data mining is as often hand-rolled Java — decision
trees, regression trees, pattern miners — as it is a pandas notebook, and every agent runs an
ecosystem check before it chooses tools or vocabulary. R and SQL-only pipelines are recognised
too.

## Enable it

<!-- gen:enable:start -->
Install and enable it with the three lines below. The plugin ships `defaultEnabled: false`, so nothing loads until `/plugin enable` runs, and it depends on `foundry-core`, which the install pulls in. Restart Claude Code or run `/reload-plugins` afterwards.

```text
/plugin marketplace add fedcal/foundry
/plugin install foundry-data@foundry
/plugin enable foundry-data@foundry
```
<!-- gen:enable:end -->

## When to install it

- A dataset arrives with no documentation and someone wants a model built on it this week.
- A notebook reports an accuracy nobody can reproduce, or one so high it should be suspicious.
- Only accuracy has been reported, on an imbalanced problem, with no baseline comparison and no
  per-subgroup breakdown.
- A model is about to move from someone's laptop to a scheduled job or a service endpoint, and
  nothing versions the data it was trained on.

## When not to use it

- It does not build LLM or retrieval systems. Those are `foundry-ai`: RAG pipelines, agent
  topologies, prompt hardening and judge-based evaluation.
- It does not build the data platform underneath. Warehouse modelling, ingestion and query
  performance belong to `foundry-dev`.
- The question is a business metric someone can compute with a SQL query. A model is not the
  answer to every question, and these agents will say so.

## Agents

<!-- gen:agents:start -->
| Agent | Model | Effort | Max turns | Tools | Notes |
|---|---|---|---|---|---|
| `data-analyst` | `sonnet` | `medium` | 40 | all tools | memory: project |
| `ml-engineer` | `sonnet` | `medium` | 40 | all tools | memory: project |
| `mlops-engineer` | `sonnet` | `medium` | 40 | all tools | memory: project |
| `model-evaluator` | `sonnet` | `medium` | 40 | all tools | memory: project |

| Agent | Use it when | Writes |
|---|---|---|
| `data-analyst` | Use before any feature engineering or model is proposed, when a dataset is new or has changed, when a stakeholder asks "what does the data show", or when a result is about to be reported as significant. | `review.v1` → `.foundry/blackboard/<wave>/data-analyst.json` |
| `ml-engineer` | Use when a model is about to be trained, when a notebook trains a model with no baseline or no held-out set, or when a reported accuracy cannot be reproduced. | `review.v1` → `.foundry/blackboard/<wave>/ml-engineer.json` |
| `mlops-engineer` | Use when a notebook or a one-off training script is about to become a service, when nobody can say which model version is currently serving, when a production model has no monitoring, or when a bad deployment has no way back. | `review.v1` → `.foundry/blackboard/<wave>/mlops-engineer.json` |
| `model-evaluator` | Use before a model is approved for deployment, when only accuracy has been reported, when a model's error rate might differ by subgroup, or when a live model's inputs may have shifted since training. | `review.v1` → `.foundry/blackboard/<wave>/model-evaluator.json` |
<!-- gen:agents:end -->

## Skills

<!-- gen:skills:start -->
| Skill | Invocation | Example |
|---|---|---|
| `evaluate-model` | `/foundry-data:evaluate-model [model-card] [--subgroup column]` | `/foundry-data:evaluate-model models/churn-v3.md --subgroup region` |
| `explore-dataset` | `/foundry-data:explore-dataset [dataset-path] [--question "..."]` | `/foundry-data:explore-dataset data/orders.csv --question "does the refund rate differ by channel?"` |
| `productionise-notebook` | `/foundry-data:productionise-notebook [notebook-or-script-path] [--target batch\|service\|scheduled\|jar]` | `/foundry-data:productionise-notebook notebooks/churn.ipynb --target batch` |
| `train-model` | `/foundry-data:train-model [dataset-profile] [--task classification\|regression\|forecasting\|ranking]` | `/foundry-data:train-model data/orders.profile.md --task classification` |

| Skill | Use it when | Input → output |
|---|---|---|
| `evaluate-model` | Use before a model is approved for production, before a stakeholder repeats an accuracy or R² number in a meeting, when a metric was picked before the problem was understood, or when subgroup or fairness performance has never been checked. Produces docs/models/<model>.evaluation.md. | plan.v1 (from train-model) -> review.v1 + docs/models/<model>.evaluation.md |
| `explore-dataset` | Use when starting a new analysis or ML project, when someone hands over a dataset with no documentation, before any modelling pipeline is built on top of it, or when a model's suspiciously high accuracy needs an explanation. Produces docs/data/<dataset>.profile.md and a leakage checklist. | requirement.v1 -> plan.v1 + docs/data/<dataset>.profile.md |
| `productionise-notebook` | Use when a notebook produces a result someone wants to rely on repeatedly, before a model or analysis moves from "someone's laptop" to a shared or scheduled environment, when a notebook cannot be re-run top-to-bottom and reproduce its own output, or when there is no plan for noticing when a shipped model goes stale. Produces src/<module>/, tests, a pinned environment manifest, and a monitoring checklist. | docs/models/<model>.card.md -> src/<module>/ + .foundry/runbooks/<model>-monitoring.md |
| `train-model` | Use when a dataset has already been explored and judged sufficient, before writing "the model achieves X%" anywhere, when someone proposes adding model complexity without a baseline comparison, or when a Java data-mining pipeline (regression trees, pattern mining) needs the same rigour as a Python one. Produces docs/models/<model>.card.md and a versioned training run. | plan.v1 (from explore-dataset) -> plan.v1 + docs/models/<model>.card.md |

| Skill | Model | Effort | Invoked by | Tools | Declared agent | Forks |
|---|---|---|---|---|---|---|
| `evaluate-model` | `sonnet` | `medium` | you or Claude | Allowed tools: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit`, `mcp:blackboard_read` | `foundry-data:model-evaluator` | yes |
| `explore-dataset` | `sonnet` | `medium` | you or Claude | Allowed tools: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` | `foundry-data:data-analyst` | yes |
| `productionise-notebook` | `sonnet` | `medium` | you or Claude | Allowed tools: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` | `foundry-data:mlops-engineer` | no |
| `train-model` | `sonnet` | `medium` | you or Claude | Allowed tools: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` | `foundry-data:ml-engineer` | no |

Claude Code reads `agent` together with `context: fork`. Where the Forks column says no, the skill only names the agent in its own text.
<!-- gen:skills:end -->

## Hooks

<!-- gen:hooks:start -->
This plugin registers no hooks.
<!-- gen:hooks:end -->

## What else it ships

Each skill bundles `references/` with concrete recipes: ecosystem marker files and a
pandas/Weka/Smile/R tool-equivalence table, a catalogue of twelve leakage patterns with symptom,
check and fix, missing-value and outlier recipes by column family, validation strategies for the
three split cases, baseline recipes per task type (with the `ZeroR` and `Dummy*` equivalents
named), metric families with a "when it misleads" table, calibration and subgroup procedures, an
error-analysis playbook, a notebook-to-modules checklist, reproducibility and packaging per
ecosystem (pip, Maven, Gradle, renv), and minimum monitoring checks.

## Limits

- Baselines and splits are enforceable; domain knowledge is not. These agents can prove a feature
  leaks the target statistically, but they cannot tell you that a column is unavailable at
  prediction time in your business process. That input is yours.
- Fairness measurement requires subgroup labels. Where a protected attribute is not recorded —
  often for good legal reasons — the evaluation says the breakdown is impossible rather than
  reporting a number it cannot compute.
- Drift detection compares distributions; it does not explain them. A flagged shift is a prompt
  to investigate, not a conclusion.
- No library version, dataset or public benchmark is asserted anywhere in this plugin. Every
  recipe instructs runtime detection from lockfiles, `dependency:tree` or marker files, because a
  version written into an asset is stale the week after it ships.
