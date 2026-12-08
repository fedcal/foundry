# ECC platform machinery — parity requirements for Foundry

> Status: research deliverable, requirements **proposed, not decided** (Track V gates ordering, D24).
> Author: `requirements-analyst` (foundry-pmo). Date: 2026-12-08. Requirement prefix: `REQ-ECCP`.
> Draft in progress — sections 2, 4–7 follow in later commits.

## 1. Header

| Field | Value |
|---|---|
| Source | Everything Claude Code ("ECC"), package `ecc-universal` |
| Version | 2.2.3 (`package.json`), read 2026-12-08 |
| Commit | `4adeee6` (merge of PR #4052), as reported by `git log --oneline -1` in the local clone |
| Licence | MIT (per the shared brief; the source text is not reproduced here) |
| Local path read | `~/.claude/plugins/marketplaces/ecc` |
| Scope of this file | platform machinery only: hooks, memory and continuous learning, installer and profiles, dashboard and control pane, multi-harness adapters, `ecc2/` (Rust), `src/llm/`, token and context controls, evals, tests and CI |
| Out of scope (other agents) | ECC agents, commands, rules and skills catalogues (`ecc-*.tsv`); the security guide and the AgentShield scanner |
| Rule on copying | behaviour is described in Foundry's own words; only identifiers (hook ids, file names) are quoted |

