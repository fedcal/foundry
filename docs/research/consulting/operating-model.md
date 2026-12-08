# The firm itself: how a large consulting company is organised, and Foundry's operating model for a personal project

## 1. Header

| Field | Value |
|---|---|
| Slice | Not a service line: the **firm as an operating model**. How departments are organised, how an engagement runs from first contact to closure, who reviews whom, how work is priced and tracked, and how all of that becomes Foundry requirements |
| Brief | `.foundry/scratch/2026-12-08/CONSULTING-BRIEF.md` (shared brief for the consulting research), plus the slice instructions of the dispatch |
| Requirement prefix | `REQ-CONS-ORG-NNN` |
| Foundry baseline | worktree branch `research/consulting-orgmodel`, based on `0c23f71` (2026-12-08); `ROADMAP.md` of the same commit |
| Date | 2026-12-08 |
| Author role | `requirements-analyst` (foundry-pmo) |
| Status | proposed, not decided. Nothing in this document is a commitment to a date or a version |

Sections 2 to 4 (sources, the firm model, the inventory) are filled from sources retrieved on
2026-12-08 and are committed after this skeleton. Sections 5 onward describe Foundry.

## 5. Foundry baseline: what was read before proposing anything

Everything in this section was read in the worktree on 2026-12-08. Paths are relative to the
repository root. A statement about behaviour cites the file that implements it.

### 5.1 The tally

`node scripts/validate-assets.mjs` ends with "All assets conform to AUTHORING.md." and reports the
lateral protocol clean over 81 agents. Per plugin, counted with `ls plugins/<p>/agents | wc -l` and
`ls plugins/<p>/skills | wc -l`:

| Plugin | Agents | Skills | Task catalogue (`node scripts/task-coverage.mjs`) |
|---|---|---|---|
| `foundry-core` | 4 | 8 | no catalogue |
| `foundry-dev` | 19 | 17 | no catalogue |
| `foundry-quality` | 6 | 5 | no catalogue |
| `foundry-ops` | 6 | 5 | no catalogue |
| `foundry-pmo` | 10 | 12 | no catalogue |
| `foundry-economics` | 5 | 5 | no catalogue |
| `foundry-legal` | 5 | 4 | no catalogue |
| `foundry-oss` | 4 | 5 | no catalogue |
| `foundry-ai` | 4 | 4 | no catalogue |
| `foundry-data` | 4 | 4 | no catalogue |
| `foundry-growth` | 6 | 6 | no catalogue |
| `foundry-research` | 5 | 5 | no catalogue |
| `foundry-business` | 3 | 4 | 2 of 7 tasks covered (29%) |
| **Total** | **81** | **84** | 1 of 13 plugins has a catalogue |

All thirteen manifests read version `0.2.10`.

### 5.2 The cross-department machinery that already exists

| # | Mechanism | Where | What it does today | What it does not do |
|---|---|---|---|---|
| B1 | `handoff.v2` (and `handoff.v1`, still valid) | `plugins/foundry-core/schemas/handoff.v2.schema.json` | One agent hands work to another. Seven required fields (`schema`, `producedBy`, `to`, `wave`, `status`, `artifacts`, `summary`). Five states: `complete`, `partial`, `awaiting-reply`, `blocked`, `in-progress`. `cc`, `unit`, `inReplyTo`, `reviewBy`, `requestedAction`, `expectedOutput`, `assumptions` are optional, each with the measured fill rate from 128 real handoffs in its description | It has no notion of the piece of work the handoff belongs to beyond `wave`. `to` is a free string: nothing checks that the addressee exists |
| B2 | Blackboard | `.foundry/blackboard/<wave>/<agent>.json`, written through the MCP tool `blackboard_write` (`plugins/foundry-core/mcp/server.mjs`) | Validates before writing; one file per (wave, agent); names pass through `sanitize()`, which keeps letters, digits, `.`, `_` and `-` | Gitignored and per worktree (stated in `agents/foundry-orchestrator.md`). A wave directory is not linked to a request, a budget or an owner |
| B3 | Orchestrator and playbooks | `plugins/foundry-core/agents/foundry-orchestrator.md`, `playbooks/feature-delivery.yaml`, `playbooks/audit.yaml`, `skills/orchestrate/`, `workflows/*.js` | Plans in `plan.v1`, dispatches a wave in one message, validates every artifact with `contract_validate`, stops with a `blocked` handoff on four named conditions | Playbook gate keys such as `requirements_have_acceptance_criteria: true` and `no_critical_or_high_findings_open: true` are read by the orchestrator as text. `grep -rn` over `plugins/` and `scripts/` finds those keys only in the playbooks and in `skills/orchestrate/references/playbook-format.md`: no code evaluates them |
| B4 | Lateral protocol, "scan wide, strike narrow" | `references/lateral-strike.md`, `hooks/lateral-inject.mjs`, `hooks/strike-check.mjs`, `schemas/strike.v1.schema.json`, `scripts/sync-lateral-card.mjs` | Off by default (`lateral.enabled`, decision D3). One source file, propagated mechanically to every agent, checked for drift in CI | It is a working method inside one agent run. It does not route work between departments |
| B5 | Governed memory | `plugins/foundry-core/skills/memory/`, `agents/memory-curator.md`, `fact.v1`, `.foundry/memory/INDEX.md` | Facts with type, scope, confidence, source, optional `expires`; correction candidates reported at session start (`hooks/session-start.mjs`) | Nothing ties a fact to the piece of work that produced it, and nothing asks for capture when work ends |
| B6 | Runbooks | `.foundry/runbooks/*.md`, `agents/runbook-author.md`, MCP `runbook_list` / `runbook_get` | Four runbooks in this repository; `prompt-context.mjs` matches prompts against their triggers | Same as B5: capture is voluntary |
| B7 | Action ledger | `plugins/foundry-business/hooks/action-ledger.mjs` → `.foundry/audit/actions.jsonl` | Machine-written row for each outward or irreversible action, actor taken from the hook input (`fact-0013`). Records only, never gates | Rows carry no reference to the piece of work that caused them |
| B8 | Approvals | `.foundry/approvals.json`, read by `plugins/foundry-core/hooks/connector-gate.mjs` and `lib/outward-tools.mjs` | Under `scale: enterprise`, a Tier 2 connector call needs an attestation naming a preparer and a different approver. The file is a protected switchboard path (`lib/switchboard-write.mjs`) | It attests one tool call class. It is "a record, not authentication" (ROADMAP M17 progress note). It does not cover decisions that are not connector calls |
| B9 | Scale profiles | `profiles/scales.json`, `plugins/foundry-core/lib/scales.mjs`, `foundry profile <ctx> --scale solo\|sme\|enterprise` | Eight dimensions. One is `enforced` today (`tier2Actions`); seven are `resolved` for consumer milestones not yet built. Unset resolves to `solo` | No dimension describes which coordination steps a scale runs or skips |
| B10 | Review-due sweep | `plugins/foundry-business/scripts/review-due.mjs` | Scans the blackboard, `docs/adr`, memory facts and pending ledger rows for promised dates that have passed; exit 0, 1 or 2; lists undated parked items separately | It groups by source file, not by piece of work, and it is run by hand or by the `review-decisions` skill |
| B11 | Fleet lint | `plugins/foundry-business/scripts/fleet-lint.mjs`, skill `audit-agent-fleet` | Measures roster drift, dormancy markers, discarded frontmatter keys, uniform tool grants | It lints role text. It does not read how often a role was dispatched |
| B12 | Usage and budgets | `plugins/foundry-core/lib/usage.mjs`, `lib/token-budgets.mjs`, `foundry usage ingest <file> [--wave n] [--workflow n]`, `foundry tokens`, MCP `token_report`, `foundry-economics:ai-spend-report` | `usage` and `model_switch` events in `.foundry/metrics/events.jsonl`; figures labelled `estimated` or `measured`; `tokenBudgets` per wave or workflow in `warn` mode only (`stop` is rejected as unenforceable) | Budgets and reports are keyed by wave or workflow. Nothing aggregates a request that spans several waves |
| B13 | Subagent return metric | `plugins/foundry-core/hooks/subagent-firewall.mjs` | Writes `{kind: "subagent_return", agent, tokens}` for every subagent stop | No turn count, cap or stop reason (ROADMAP M101). No reader computes per-role usage from it |
| B14 | Model registry and classes | `plugins/foundry-core/data/models.json`, `data/agent-classes.json`, `foundry models audit` | Each agent mapped to one of four work classes; declared model and effort audited against it | Staffing a piece of work does not consult it |
| B15 | Connector gate and outward tool classes | `plugins/foundry-core/hooks/connector-gate.mjs`, `data/outward-tools.json` | `ask` (a denial in headless mode, `fact-0021`) on every outward `mcp__` tool call; unknown names are treated as outward | — |
| B16 | Check runner and `check-result.v1` | `plugins/foundry-core/lib/checks.mjs`, `schemas/check-result.v1.schema.json`, `foundry packs check <ref>` | A check exits 0 (clean), 1 (failed) or 2 (could not measure) and leaves a `check-result.v1` | — |
| B17 | Role-fleet design | `plugins/foundry-business/agents/fleet-architect.md`, skill `design-role-fleet` | Derives roles from work that exists; gives each a write perimeter, an escalation target and, when dormant, a falsifiable wake-up trigger | Applies to a user's own fleet. Foundry's own 81 agents carry no usage signal |
| B18 | Decision review | `plugins/foundry-business/agents/decision-steward.md`, skill `review-decisions` | A decision carries what must become true, the command that measures it and a review date; the sweep finds the overdue ones | It records decisions already taken. It is not a queue of decisions waiting for the human |

### 5.3 What the roadmap already plans in this area

| Milestone | Planned mechanism | Relation to this document |
|---|---|---|
| M15 | `signal.v1` (a question for another domain's owner, at most 3 per run, dispositioned at wave end) and `change-impact.v1` (a manifest of the department artefacts a deliberate change must touch), with `data/change-links.json` from the ROADMAP §6 matrix | Not on this branch: `plugins/foundry-core/schemas/` holds neither schema. The operating model consumes both and adds nothing to them |
| M16, M17 | Scale profiles and connector tiers | Landed (B8, B9, B15) |
| M34 | `engagement.v1`: the machine-readable Rules of Engagement for offensive security work, with a fail-closed gate | **The name is taken.** A consulting engagement record needs a different contract id (§6.2, question Q1) |
| M66 | `foundry-office`: a record-only event stream with two renderers, one room per plugin; revision 2e adds panels for gates, tokens, memory and handoff state, and "the user is told when an agent needs them" (REQ-ECCP-020 to -026) | The engagement dashboard is specified as a panel over the same stream plus a command-line view that works with the plugin disabled (§6.7) |
| M69 | Measured token accounting and budgets | Landed in part (B12). Per-request aggregation is added here |
| M72, M73 | Integrated management system records in `.foundry/ims/` and the flow register | Internal audit, management review and nonconformity records already have a planned home. This document does not create a second one |
| M100, M101 | Gate telemetry; stop reasons, checkpoints, salvage, `loop.v1` | Durable-output rate per wave is the delivery-risk measure reused in §6.8 |
| M103 | Catalogue quality gates, including measured department routing (REQ-K410B-001, `routes.json`) | Department selection in §6.3 reads the same index and does not duplicate it |
| M106 | Organisation profile and metric registry (REQ-K410B-002, -006) | The client profile of a mandate is the organisation profile; no second profile is specified |
| M32 | Isolated multi-role deliberation, pre-mortem, decision cooling-off (REQ-K410B-003 to -005) | The human decision process in §6.6 queues decisions; how a decision is deliberated stays with M32 |

**Decision in force that this document does not override.** D24 (2026-12-05) holds Phase 2 breadth
behind the Track V gate; D26 (2026-12-08) starts only the P0 parity work now. The shared brief
records a decision of 2026-12-08 that "construction starts now for all service lines". The two
are not reconciled anywhere in the tree; this is question Q2.

### 5.4 Three facts from the project's own history that shape the design

| Fact | Measured | Consequence used below |
|---|---|---|
| `fact-0016` | An 18-field mandatory message format left 99 of 105 in-scope messages non-conformant (94.3%); the fields needed most (reply-to, cc, review date) were filled in 11, 18 and 7 of 128 | No requirement below adds a required prose field to a message. Every deadline and every linkage is checked by a sweep or a gate over records the machine already has |
| `fact-0013` | Agents asked to write their own trace produced 168 rows in three days and then nothing; 0 of 1,146 commits carried the required role line | Everything that can be observed (who worked, what was produced, what it cost, who reviewed) is computed from hook events, blackboard files and the ledger. It is never typed into a record by an agent |
| `fact-0019` | 121 role files, 47 dormant, a protocol change that needed 121 edits and got 0, a validator with 621 violations on its only run | A capability becomes a check, a contract or a hook before it becomes an agent. Two new agents are proposed in this document, each with a usage signal and a dormancy rule; every other role is reused |
