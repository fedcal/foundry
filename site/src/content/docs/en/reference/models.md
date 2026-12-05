---
title: Models and routing
description: The model registry, the routing rules for each alias, the effort levels each model accepts, and the audit that checks every agent against them.
sidebar:
  order: 9
last_reviewed: "2026-11-30"
---

Foundry declares a `model:` and an `effort:` on every agent. The facts behind those two words live
in one data file, `plugins/foundry-core/data/models.json`, read from the vendor pages on
**2026-11-30** (Claude Code 2.1.332). It holds no price: prices live only in `pricing.json`, owned by
`foundry-economics`. Where a source did not settle a fact, the file says `[UNVERIFIED]`.

## Aliases (Claude Code 2.1.332, Anthropic API)

| Alias | Resolves to | Since | Note |
|---|---|---|---|
| `opus` | `claude-opus-5-5` | 2.1.280 | the same on all providers |
| `sonnet` | `claude-sonnet-5-5` | 2.1.284 | Bedrock `bedrock-runtime` resolves to Sonnet 4.5, Bedrock Mantle to Sonnet 5 |
| `haiku` | `claude-haiku-5-5` | 2.1.293 | Haiku 4.5 on Bedrock, Google Cloud, Microsoft Foundry: **no effort** |
| `fable` | `claude-fable-5-2` | 2.1.321 | 30-day data retention required; forced tool use returns 400 |

Source: <https://code.claude.com/docs/en/model-config> and the Claude Code changelog, read 2026-11-30.

## Routing rules

The four rows of `AUTHORING.md` §2 are unchanged in substance: `haiku`/`low`, `sonnet`/`medium`,
`opus`/`high`, and `opus`/`xhigh` for adversarial verification. New rules, a correctable maintainer
decision:

- `fable` is assigned to **no** agent by default. Declare it per agent with a one-line justification.
- `inherit` is never allowed for adversarial verification.
- A pinned `claude-…` id needs a registry entry; a retired one fails the audit.
- `CLAUDE_CODE_SUBAGENT_MODEL` does **not** override an agent's own `model:`. Only
  `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` does. The order is: the Agent tool's `model` parameter, the
  agent's `model:`, `CLAUDE_CODE_SUBAGENT_MODEL`, the caller's model.
- `effort: max` is valid in agent frontmatter; the `effortLevel` setting accepts only `low`,
  `medium`, `high` and `xhigh`.

## The audit

```bash
node plugins/foundry-core/bin/foundry.mjs models audit [--json] [--agents <dir>]
```

Exit `0` clean, `1` findings, `2` could-not-measure (a missing, invalid or expired registry, an agent
with no entry in `agent-classes.json`, or no agents found). A deviation from the class is clean only
when the agent body carries its one-line justification; each is listed by name. Borderline
classifications are listed, never changed without an `llm-evaluator` eval.

## Scale overrides (M16)

`profiles/scales.json` may give each scale a `models` block that maps a work class to
`{ model, effort, why }`, for example to lower cost under `solo`. None ships: lowering a class needs an
`llm-evaluator` eval first. Two rules hold whatever the block says:

1. **No entry may name the adversarial-verification class**, even with the values it already has.
   `foundry models audit` exits `1` on such an entry (`--scales <file>` audits another file), and
   `foundry doctor` fails and does not show it as in effect.
2. **Every override in effect is shown by `foundry doctor`** with the scale profile that set it, next
   to the adversarial class's model and effort.

Overrides are declarative: no agent file or setting is rewritten. The session-start line does not
show them yet.

## Caching and tokens

Minimum cacheable prompt lengths differ by model (512 tokens for the 5.x generation up to 4,096 for
older ones), cache-read multipliers differ, and Claude 4.7 and later models use a tokenizer that
produces about 30% more tokens for the same text. Count against the model you will use.
