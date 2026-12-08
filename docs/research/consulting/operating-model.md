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
## 6. Foundry's operating model for a personal project

This section is the design, written as requirements. It reads §3 (what firms publish) and §4 (the
inventory) for the *what*, and §5 (what Foundry already has) for the *how*. Every requirement
names the inventory rows it answers, so that a row with no requirement is a deliberate gap (§4.3).

### 6.0 Vocabulary

Four terms are used with one meaning each. Each would be written as a `fact.v1` of type `glossary`
through `memory_write` when the first requirement below is accepted; none is written by this
document.

| Term | Meaning here | Why this word |
|---|---|---|
| **client** | The person who makes the request. In a personal project the client, the person who approves and the person who pays for the tokens are the same person | Firms separate the three; §6.9 says what collapses when they are one |
| **mandate** | One piece of work the client has asked Foundry's departments to carry out together: a request, a scope, the departments involved, an optional budget, and a lifecycle from proposed to closed or declined. Firms call this an *engagement*, a *project*, a *case* or a *study* (§3.2) | `engagement.v1` is reserved by ROADMAP §4.6 (M34) for the Rules of Engagement of offensive security work, with a fail-closed gate and a configuration key `engagementGate`. Phase 2's shared rule is that a glossary collision gets a qualified name ("general ledger", "sales pipeline", "support ticket"). The proposed contract id is `mandate.v1` (question Q1) |
| **department** | A Foundry plugin with one recognisable owner, as ROADMAP §3.1 defines it. An agent belongs to the department of its plugin | The directory in §7 lists them |
| **sign-off** | A `review.v1` whose `verdict` is `pass` or `pass-with-comments`, produced by a reviewer that is eligible for that target (§6.5), about a named piece of work | Firms use "review", "approval" and "sign-off" loosely; here it is one artifact with one schema |

Two further words carry their ordinary meaning and are restricted on purpose. A **stage** is a
named step of a mandate; it is also the suffix of a blackboard wave id (REQ-CONS-ORG-007). A
**ceremony** is a coordination step that exists so that people agree (a steering committee, a bid
review); §6.9 states which ones a scale runs.

### 6.1 Story map

The backbone is in the order the client experiences it, not the order Foundry would build it.

```
Backbone :  Ask  →  Agree  →  Staff  →  Deliver  →  Review  →  Decide  →  Accept  →  Learn
```

| Activity | What the client does | Walking skeleton (thinnest slice through every activity) | Below the line (later) |
|---|---|---|---|
| **Ask** | States what they want | A request that involves two or more departments becomes a `mandate.v1` record in state `proposed` (001, 003) | Boundary classification of regulated work (036) |
| **Agree** | Confirms scope, departments and budget, or declines | `foundry mandate accept <id>` is a human action and moves the record to `accepted` (002, 020) | Acceptance check against the directory (004); token budget (025) |
| **Staff** | Sees which departments and roles will work | The mandate lists department ids that resolve in `departments.json` (005) | Computed staffing proposal (006); role usage register (033) |
| **Deliver** | Watches work move between departments | Waves named `<mandateId>.<stage>`; handoffs stay `handoff.v2` with no new field (007, 008) | Addressee resolution (009); reply linkage (011); signals (012) |
| **Review** | Sees who checked what | `foundry mandate check <id>` reports required sign-offs present, missing or blocked (013, 014) | Reviewer independence (015); independent quality review (016); executable playbook gates (017) |
| **Decide** | Answers the questions only a human may answer | `foundry decisions` lists what waits for the client; one line at session start (018, 019) | Waivers with expiry (021) |
| **Accept** | Accepts the result or sends it back | `foundry mandate close <id>` is a human action and refuses while a required sign-off or a client decision is open (027) | Closure snapshot (027); status view (022); office panel (023); cost (024) |
| **Learn** | Finds the lesson next time without asking | Closing prints the memory and runbook candidates and records the disposition of each (028) | Outcome review at a date (029); recurring causes (030); protocol conformance audit (034) |

A release that completed **Deliver** in full and none of the others would be what Foundry is
today (§5.2). The walking skeleton is the twelve requirements marked `must` in §11.1.

### 6.2 The mandate record and its lifecycle

#### REQ-CONS-ORG-001 · A mandate record with eight required fields

- **Kind, priority, owner.** functional · must · the maintainer.
- **Source rows.** OM-11, OM-13, OM-15, OM-26 (§4); baseline B1, B2 (§5.2).
- **User story.** As a client with a request that needs several departments, I want one record
  that says what I asked for and who is working on it, so that I can find the state of my request
  without reading a transcript.
- **User problem.** A wave directory on the blackboard is not linked to a request, an owner or a
  budget (B2). When a request spans four waves and three departments, nothing in the tree says
  they belong together, so nothing can report their state, cost or outstanding reviews as one.
- **Requirement.** Foundry adds a contract `mandate.v1`
  (`plugins/foundry-core/schemas/mandate.v1.schema.json`).
  - **Required, eight fields:** `schema`, `producedBy`, `id` (pattern `^mnd-[0-9]{4,}$`), `title`
    (120 characters or fewer), `request` (the client's request in the client's words, 1,200
    characters or fewer), `status` (`proposed`, `accepted`, `on-hold`, `closed` or `declined`),
    `departments` (one or more department ids), `opened` (a date).
  - **Optional:** `scope` (`in[]`, `out[]`), `deliverables[]` (`id`, `kind`, `path`), `boundary[]`
    (regulated classes, REQ-CONS-ORG-036), `budget` (`tokens`), `expectedResult`, `reviewOn`,
    `plan` (path of a `plan.v1`), `closed`, `outcome`, `reason` (for `declined` and `on-hold`),
    `history[]` (machine-written transitions: `at`, `from`, `to`).
  - **Deliberately not fields:** what the mandate cost, which agents worked, which handoffs are
    open, which sign-offs exist, how long it took. Each of those is computed from records a hook or
    a tool already writes (REQ-CONS-ORG-022, -024). An agent is never asked to type them
    (`fact-0013`).
  - **Storage.** `.foundry/mandates/<id>.json`, tracked by git, like `.foundry/audit/` and the
    planned `.foundry/ims/` (decision D19). It is a record, not a fifth memory tier (`AUTHORING.md`
    §3): nothing injects it into context.
  - **Cross-field rules** live in `plugins/foundry-core/lib/mandate.mjs` `mandateProblems()`,
    because the kernel validator has no conditional keywords (ROADMAP §4.1, spike answer 3):
    `declined` and `on-hold` need `reason`; `closed` needs `closed`; `closed` is never earlier than
    `opened`.
- **Configuration surface.** None. The record's shape is not configurable.
- **Acceptance criteria.**
  1. Given the fixture `plugins/foundry-core/test/fixtures/mandate/valid-minimal.json`, which
     holds exactly the eight required fields, when
     `node plugins/foundry-core/bin/foundry.mjs validate mandate.v1 <file>` runs, then it exits 0.
  2. Given the same fixture with `departments` set to an empty array, when the same command runs,
     then it exits 1 and the output names `departments`.
  3. Given a fixture whose `request` is 1,200 characters, when it is validated, then it exits 0;
     given 1,201 characters, then it exits 1 and names `request`.
  4. Given a fixture with `status: "declined"` and no `reason`, when
     `node --test plugins/foundry-core/test/mandate.test.mjs` runs, then `mandateProblems()` returns
     exactly one problem naming `reason`.
  5. Given the schema file, when the same test counts its `required` array, then the count is 8, and
     the test fails if a later edit raises it (REQ-CONS-ORG-008).
- **Home.** `foundry-core`. **Depends on:** nothing. **Contract added:** `mandate.v1`, with its
  row in ROADMAP §4.11 and its usage evidence (one real mandate carried to closure on an external
  project) in the same patch.

#### REQ-CONS-ORG-002 · Lifecycle transitions through one command, with the human ones gated

- **Kind, priority, owner.** functional · must · the maintainer.
- **Source rows.** OM-11, OM-15, OM-19, OM-24, OM-26; baseline B8.
- **User story.** As a client, I want accepting, pausing, closing and declining a mandate to be
  things only I can do, so that no agent can decide on my behalf that work is agreed or finished.
- **User problem.** In the audited fleet the decision record's "expected result" was written and
  its outcome was not (17 of 272, `plugins/foundry-business/references/evidence.md`). A status that
  an agent may edit freely drifts the same way.
- **Requirement.** `foundry mandate <verb> <id>` is the only writer of `status` and `history[]`.
  - **Verbs and transitions:** `open` (creates `proposed`, assigns the next id); `accept`
    (`proposed` → `accepted`); `hold` (`accepted` → `on-hold`, needs `--reason`); `resume`
    (`on-hold` → `accepted`); `close` (`accepted` or `on-hold` → `closed`); `decline`
    (`proposed` → `declined`, needs `--reason`). Any other transition exits 1 and names the current
    state.
  - **Ids.** `open` assigns `mnd-NNNN` as the highest existing number plus one. An id is never
    reused, including after a decline.
  - **Human verbs.** `accept`, `close` and `decline` are decisions of the client. When an agent
    runs one, `guard-bash` returns `ask`, with a reason that names the mandate, its departments and
    its budget; in headless mode the runtime turns `ask` into a denial (`fact-0021`), and the reason
    says how the client confirms. `open`, `hold` and `resume` are not gated.
  - **Direct edits.** `.foundry/mandates/*.json` joins the default `protectedPaths`, so
    `guard-write` escalates a `Write` or `Edit` of a mandate file exactly as it does for a
    protected path today (the guard works on paths, not on fields). The optional descriptive
    fields are changed through `foundry mandate set <id> <field> <value>`, which refuses `status`
    and `history`.
- **Configuration surface.** `mandate.humanVerbs` (the list of gated verbs; removing one is
  recorded in the action ledger and reported by `foundry doctor`, following decision D1's rule that
  disabling a control is never silent).
- **Acceptance criteria.**
  1. Given a mandate in `proposed`, when `foundry mandate accept mnd-0001` runs from a terminal,
     then the file reads `status: "accepted"` and `history[]` gains one row with `from: "proposed"`.
  2. Given a mandate in `proposed`, when `foundry mandate close mnd-0001` runs, then it exits 1 and
     the output contains `proposed`.
  3. Given a fixture `PreToolUse` payload whose Bash command is
     `node plugins/foundry-core/bin/foundry.mjs mandate accept mnd-0001`, when it is piped into
     `plugins/foundry-core/hooks/guard-bash.mjs`, then the decision is `ask` and the reason contains
     `mnd-0001`.
  4. Given the same payload with the verb `hold`, when it is piped into the hook, then the hook
     returns no decision.
  5. Given mandates `mnd-0001` (declined) and `mnd-0002`, when `foundry mandate open` runs, then
     the new id is `mnd-0003`.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-001.
- **Open point.** What `ask` does under `bypassPermissions` was not measured in the M17 spike
  (ROADMAP M17, spike notes). Question Q3.

#### REQ-CONS-ORG-003 · A request that needs several departments is proposed as a mandate; one that does not is left alone

- **Kind, priority, owner.** functional · must · the maintainer.
- **Source rows.** OM-10, OM-77; baseline B3.
- **User story.** As a client with a one-step request, I want no record, no prompt and no extra
  tokens, so that coordination is paid for only when there is something to coordinate.
- **User problem.** `foundry-orchestrator` already says "orchestration has a real token cost, and
  paying it for a one-step task is a defect". A mandate opened for every prompt would repeat the
  audited fleet's mistake in a new form: a ritual that is skipped within days.
- **Requirement.** A mandate is proposed when at least one **intake condition** holds, and only
  then. The conditions are data (`plugins/foundry-core/data/mandate-intake.json`), each one
  observable:
  1. the plan for the request (`plan.v1`) names agents from two or more departments;
  2. the plan contains a task whose action class is outward or irreversible
     (`plugins/foundry-core/data/outward-tools.json`, the action-ledger classes);
  3. the request touches a regulated class (REQ-CONS-ORG-036);
  4. the client asks for one.

  The `orchestrate` skill evaluates the conditions after it has a plan and before it dispatches
  the first wave, by running `foundry mandate needed <plan.json>` (exit 0: none holds; exit 1: at
  least one holds, each named; exit 2: the plan cannot be read). With exit 0 the skill proceeds
  exactly as today. **The backstop is a sweep, not the skill:** `foundry mandate audit`
  (REQ-CONS-ORG-034) lists plans on the blackboard that meet a condition and belong to no mandate.
- **Configuration surface.** `mandate.intake` (`off`, `suggest` or `require`; default `suggest`):
  with `off` the command is never run; with `suggest` exit 1 prints one line and continues; with
  `require` the skill stops and opens the mandate first. Per-condition switches in the data file.
- **Acceptance criteria.**
  1. Given a fixture `plan.v1` whose tasks name `spring-engineer` only, when
     `foundry mandate needed <plan>` runs, then it exits 0 and prints nothing.
  2. Given a fixture plan naming `spring-engineer` and `privacy-engineer`, when the command runs,
     then it exits 1 and the output names condition 1 and the departments `foundry-dev` and
     `foundry-legal`.
  3. Given a fixture plan whose only task is a deploy by one agent, when the command runs, then it
     exits 1 and names condition 2.
  4. Given an unreadable plan path, when the command runs, then it exits 2.
  5. Given `mandate.intake: "off"`, when the `orchestrate` skill's own test replays a
     two-department plan, then no mandate file is created and no line is printed.
- **Home.** `foundry-core` (command and data), `skills/orchestrate` (one step). **Depends on:**
  REQ-CONS-ORG-001, -005.

#### REQ-CONS-ORG-004 · Acceptance is checked against what Foundry can actually do

- **Kind, priority, owner.** functional · should · the maintainer.
- **Source rows.** OM-11, OM-12, OM-14.
- **User story.** As a client, I want to be told before work starts which parts of my request no
  installed department can do, so that I do not discover the gap at delivery.
- **User problem.** Firms run an acceptance step before committing (§3.2, step 2) that asks
  whether the firm has the competence and capacity and whether anything bars it from the work. The
  Foundry equivalent is concrete: a department may be planned and not built, built and not enabled,
  or the work may be of a kind no coding agent can perform (§9).
- **Requirement.** `foundry mandate check <id> --stage acceptance` reports, for the mandate's
  `departments` and `boundary`:
  - each department whose directory status is `planned` or `proposed`, with its milestone;
  - each department whose plugin is installed but not enabled in this project;
  - each `boundary` class, with the limit that applies to it (§9.1);
  - whether `scope.out` is present when at least one of the three lists above is not empty.

  It writes one `check-result.v1` and exits 0 (every department shipped and enabled, or every gap
  listed in `scope.out`), 1 (a gap not listed in `scope.out`) or 2 (the directory or the mandate
  cannot be read). `foundry mandate accept` runs it and includes its result in the `ask` reason; it
  does not refuse on exit 1, because accepting a reduced scope is the client's decision.
- **Configuration surface.** `mandate.acceptanceCheck` (`off`, `warn`, `gate`; default `warn`;
  with `gate`, `accept` exits 1 when the check exits 1).
- **Acceptance criteria.**
  1. Given a mandate listing `foundry-dev` and `foundry-accounting`, and a directory in which
     `foundry-accounting` is `planned` (M18), when the check runs, then it exits 1 and the output
     contains `foundry-accounting`, `planned` and `M18`.
  2. Given the same mandate with a `scope.out` entry naming `foundry-accounting`, when the check
     runs, then it exits 0.
  3. Given a mandate whose departments are all shipped and enabled, when the check runs, then it
     exits 0 and the `check-result.v1` has `status: "pass"`.
  4. Given a mandate file that does not parse, when the check runs, then it exits 2.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-001, -005, -036.

### 6.3 Departments: the directory and staffing

#### REQ-CONS-ORG-005 · A directory of departments as data

- **Kind, priority, owner.** functional · must · the maintainer.
- **Source rows.** OM-01, OM-02, OM-03, OM-04; baseline B14; ROADMAP §3.2 and §3.3.
- **User story.** As a client, I want one list of the departments that exist, the ones that are
  planned and what each takes in and gives back, so that a mandate can name departments that
  resolve to something real.
- **User problem.** The plugin map lives in prose in ROADMAP §3. `handoff.v2.to` and
  `handoff.v2.unit` are free strings (B1). Nothing can answer "does this department exist here" by
  command.
- **Requirement.** `plugins/foundry-core/data/departments.json` holds one row per department:
  `id` (the plugin name), `owner` (the role label of ROADMAP §3.2 or §3.3), `line` (one of the six
  lines of §7), `status` (`shipped`, `planned` or `proposed`), `milestone` (for `planned`), `source`
  (for `proposed`: the research document that proposes it), `emits[]` and `accepts[]` (contract
  ids), and `checkedOn`. The seed is §7.2 of this document. `foundry departments` prints it,
  marking for the current project which shipped departments are enabled.
- **Configuration surface.** None in the kernel file. A project may add its own departments (its
  own `.claude/agents` fleet) in `.foundry/departments.json`, merged after the kernel rows; a
  project row cannot redefine a kernel id.
- **Acceptance criteria.**
  1. Given the repository tree, when `node --test plugins/foundry-core/test/departments.test.mjs`
     runs, then it fails if a directory under `plugins/` has no row with `status: "shipped"`, or if
     a `shipped` row names a directory that does not exist.
  2. Given a row with `status: "planned"` and no `milestone`, when the test runs, then it fails and
     names the row.
  3. Given a row whose `emits[]` names a contract id with no file in
     `plugins/foundry-core/schemas/` and no row in ROADMAP §4.11, when the test runs, then it fails.
  4. Given a project file that redefines `foundry-dev`, when `foundry departments` runs, then it
     exits 1 and names the collision.
  5. Given the thirteen plugins of this commit, when `foundry departments --json` runs, then the
     count of `shipped` rows is 13.
- **Home.** `foundry-core`. **Depends on:** nothing.

#### REQ-CONS-ORG-006 · A staffing proposal computed from the directory, the routes and the model classes

- **Kind, priority, owner.** functional · should · the maintainer.
- **Source rows.** OM-16, OM-43, OM-04, OM-33.
- **User story.** As a client, I want to see which roles would work on my mandate and why each was
  chosen, before any of them is dispatched.
- **User problem.** A firm staffs from a resourcing function that knows who exists, who is
  available and at what grade (§3.2, step 5). Foundry's equivalent facts are already data: which
  agents are installed, which class each belongs to (`data/agent-classes.json`), which plugin is
  enabled. Today the orchestrator picks from its own context.
- **Requirement.** `foundry mandate staff <id>` prints a proposal and writes nothing:
  - for each department of the mandate, the agents of that department installed in this project,
    each with its work class and declared model;
  - for each required sign-off (REQ-CONS-ORG-013), the reviewing department and the agents in it
    that are eligible (REQ-CONS-ORG-015);
  - departments named by the mandate that are not available here, with the reason;
  - when a `change-impact.v1` manifest exists for the mandate (M15), the departments the manifest
    lists and the mandate does not.

  The `plan.v1` is still written by the orchestrator or the `orchestrate` skill, which may depart
  from the proposal; a departure is visible because `foundry mandate check` compares the agents
  that actually produced artifacts with the directory.
- **Configuration surface.** None beyond the directory and the sign-off matrix.
- **Acceptance criteria.**
  1. Given a mandate naming `foundry-legal` in a project where that plugin is disabled, when the
     command runs, then `foundry-legal` appears under "not available" with the word `disabled`, and
     under no other heading.
  2. Given a mandate whose sign-off matrix requires a security review, when the command runs, then
     the proposal lists `foundry-dev` as reviewing department and names at least one eligible
     agent.
  3. Given a fixture manifest listing `foundry-legal` for a mandate that names only `foundry-dev`,
     when the command runs, then it prints `foundry-legal` under "listed by the change manifest,
     absent from the mandate" and exits 1.
  4. Given a project with M15 not installed, when the command runs, then the manifest section
     reads "could not measure: change-impact.v1 is not available" and the exit code is unaffected.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-005, -013; M15 for criterion 3; M103 when
  the routes index exists.

### 6.4 The cross-department protocol

#### REQ-CONS-ORG-007 · A mandate's waves are found by name

- **Kind, priority, owner.** functional · must · the maintainer.
- **Source rows.** OM-17, OM-19, OM-50; baseline B2.
- **User story.** As a client, I want Foundry to know which blackboard artifacts belong to my
  mandate without any agent having to say so in each message.
- **User problem.** Linking a message to its piece of work by a field the sender must fill is the
  design that failed 94.3% of the time (`fact-0016`).
- **Requirement.** A wave that belongs to a mandate is named `<mandateId>.<stage>`, for example
  `mnd-0007.analysis`. The blackboard's `sanitize()` keeps the dot and the hyphen, so the directory
  is `.foundry/blackboard/mnd-0007.analysis/`. Membership is derived from the prefix by every
  command in this section; no artifact carries a mandate field. A `plan.v1` referenced by a
  mandate's `plan` must use prefixed wave ids, and `foundry mandate check` reports a plan wave
  without the prefix. A wave with no prefix belongs to no mandate and behaves exactly as today.
- **Configuration surface.** None.
- **Acceptance criteria.**
  1. Given artifacts in `.foundry/blackboard/mnd-0007.analysis/` and `mnd-0007.build/`, and one in
     `scratch-wave/`, when `foundry mandate status mnd-0007 --json` runs, then it lists the first
     two waves and not the third.
  2. Given a mandate whose `plan` contains a wave id `analysis` with no prefix, when
     `foundry mandate check mnd-0007` runs, then it exits 1 and names the wave.
  3. Given mandates `mnd-0007` and `mnd-00070`, when status is requested for `mnd-0007`, then no
     wave of `mnd-00070` is listed (the match is on the id followed by a dot).
  4. Given no mandate at all, when the existing test suite
     (`node --test 'plugins/*/test/*.test.mjs'`) runs, then it passes unchanged.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-001.

#### REQ-CONS-ORG-008 · The operating model adds no required field to any message contract

- **Kind, priority, owner.** constraint · must · the maintainer. **Authority:** `fact-0016`
  (convention, confidence high) and the `contracts` skill rule that over-required schemas are
  worked around.
- **Source rows.** OM-55; baseline B1.
- **Requirement.** No requirement of this document changes the `required` list of `handoff.v1`,
  `handoff.v2`, `review.v1`, `plan.v1`, `finding.v1` or `adr.v1`. Whatever the operating model
  needs to know about a message is derived from fields those contracts already require
  (`producedBy`, `to`, `wave`, `status`, `artifacts`), from the file's location and modification
  time, or from hook events. Optional fields may be read when present and are never demanded.
- **Acceptance criteria.**
  1. Given the schema files, when `node --test plugins/foundry-core/test/mandate.test.mjs` runs,
     then it asserts that the `required` array of `handoff.v2` has exactly the seven members listed
     in §5.2 row B1, and fails otherwise.
  2. Given a fixture mandate whose handoffs carry none of `cc`, `unit`, `inReplyTo`, `reviewBy`,
     `requestedAction`, `expectedOutput` and `assumptions`, when `foundry mandate status`,
     `foundry mandate check` and `foundry mandate sweep` run, then none exits 2 and none reports a
     missing field as a failure.
  3. Given a fixture `handoff.v1` artifact (no `to`) inside a mandate's wave, when the three
     commands run, then the artifact is listed with addressee `unknown` and is not an error.
- **Home.** `foundry-core`.

#### REQ-CONS-ORG-009 · Addressees that resolve to nothing are reported

- **Kind, priority, owner.** functional · should · the maintainer.
- **Source rows.** OM-50, OM-51.
- **User story.** As a client, I want to know when work was handed to a role that does not exist
  here, so that it does not wait for a reader that will never come.
- **Requirement.** For every `handoff.v2` in a mandate's waves, each entry of `to` is resolved
  against, in order: an installed agent name; a department id of the directory; the reserved names
  `user` and `orchestrator`. `foundry mandate sweep <id>` lists each unresolved addressee with the
  artifact path. The disposition follows the scale: reported and exit 0 under `solo`, exit 1 under
  `sme` and `enterprise`.
- **Configuration surface.** `mandate.sweep.unresolvedAddressee` (`warn` or `gate`), defaulting
  from the scale as stated.
- **Acceptance criteria.**
  1. Given a handoff addressed to `privacy-engineer` in a project where `foundry-legal` is enabled,
     when the sweep runs, then the addressee is listed as resolved.
  2. Given a handoff addressed to `tax-advisor`, which is neither an agent, a department nor a
     reserved name, when the sweep runs under `scale: sme`, then it exits 1 and prints the artifact
     path and `tax-advisor`.
  3. Given the same handoff under `scale: solo`, when the sweep runs, then it prints the same line
     and exits 0.
  4. Given a handoff addressed to `user`, when the sweep runs, then it is resolved and appears in
     `foundry decisions` (REQ-CONS-ORG-019).
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-005, -007.

#### REQ-CONS-ORG-010 · Parked handoffs age by mandate, and the sweep runs without being asked

- **Kind, priority, owner.** functional · must · the maintainer.
- **Source rows.** OM-18, OM-23, OM-66; baseline B10.
- **User story.** As a client, I want to be told at the start of a session that work in one of my
  mandates has been waiting, so that a parked handoff is a queue and not an archive.
- **User problem.** In the audited fleet 41 of 46 parked threads carried no review date and 1 of
  the 5 dated ones was ever closed. `review-due.mjs` exists (B10) and is run by hand.
- **Requirement.**
  - `foundry mandate sweep [<id>]` reads the same sources as `review-due.mjs` for the blackboard,
    grouped by mandate: handoffs in `awaiting-reply`, `blocked` or `partial`, with the date promised
    (`reviewBy` when present) or, when undated, their age in days from the file's modification
    time.
  - A dated item is overdue when its date is strictly before today (the existing rule). An undated
    item is overdue when its age exceeds `mandate.sweep.undatedDays`.
  - Exit 0 (nothing overdue), 1 (something overdue), 2 (could not measure), with 2 winning over 1,
    as `review-due.mjs` already does.
  - **The driver.** `session-start.mjs` runs the sweep in count mode and prints at most one line,
    `Mandates: <n> parked item(s) overdue in <m> mandate(s) — foundry mandate sweep`, and nothing
    when the count is 0. `foundry doctor` carries the same line.
  - `foundry mandate close` refuses while a parked item of that mandate is open (REQ-CONS-ORG-027).
- **Configuration surface.** `mandate.sweep.undatedDays` (no default is proposed: question Q4;
  until it is set, undated items are listed and never overdue, which is the current behaviour of
  `review-due.mjs`); `mandate.sweep.atSessionStart` (default `true`).
- **Acceptance criteria.**
  1. Given a handoff in `mnd-0007.build` with `status: "awaiting-reply"` and
     `reviewBy: "2026-12-01"`, when `foundry mandate sweep mnd-0007 --on 2026-12-02` runs, then it
     exits 1 and prints one overdue item with 1 day overdue.
  2. Given the same handoff, when the sweep runs with `--on 2026-12-01`, then it exits 0 (a review
     due today is not late).
  3. Given an undated `blocked` handoff 10 days old and `mandate.sweep.undatedDays: 7`, when the
     sweep runs, then it exits 1; with the key unset, then it exits 0 and lists the item as undated.
  4. Given two overdue items in two mandates, when a fixture `SessionStart` payload is piped into
     `session-start.mjs`, then the output contains exactly one line beginning `Mandates:` with
     `2 parked item(s) overdue in 2 mandate(s)`.
  5. Given no `.foundry/blackboard/` directory, when the sweep runs, then it exits 2.
- **Home.** `foundry-core` (the mandate grouping needs no enabled vertical); the scanning rules
  are shared with `plugins/foundry-business/scripts/review-due.mjs` by moving them to a kernel
  library that both import, so that there is one definition of "overdue".
  **Depends on:** REQ-CONS-ORG-007.

#### REQ-CONS-ORG-011 · A reply is recognised from who wrote it, not from a reply-to field

- **Kind, priority, owner.** functional · should · the maintainer.
- **Source rows.** OM-50, OM-20.
- **User problem.** `inReplyTo` was present in 11 of 128 real handoffs (B1). A design that needs
  it to know whether a question was answered will report most answered questions as open.
- **Requirement.** Inside one mandate, a handoff `H` in `awaiting-reply` addressed to `X` is
  **answered** when a later artifact exists in that mandate's waves whose `producedBy` is `X` (or
  an agent of department `X`) and whose modification time is after `H`'s. When `inReplyTo` is
  present on a later artifact, it takes precedence and can mark `H` answered by a different
  producer. The sweep counts an answered handoff as closed. The rule and its limit (a later
  artifact by the same role about something else also closes `H`) are stated in the command's
  help text, and `foundry mandate audit` reports how many closures came from each rule.
- **Acceptance criteria.**
  1. Given `H` (to `appsec-reviewer`, `awaiting-reply`) and a later `review.v1` produced by
     `appsec-reviewer` in the same mandate, when the sweep runs, then `H` is not listed as parked.
  2. Given `H` and a later artifact by `appsec-reviewer` in a **different** mandate, when the sweep
     runs, then `H` is still parked.
  3. Given `H` and an earlier artifact by `appsec-reviewer`, when the sweep runs, then `H` is still
     parked.
  4. Given `H` and a later handoff by `spring-engineer` with `inReplyTo` naming `H`'s path, when
     the sweep runs, then `H` is closed and the audit attributes it to the `inReplyTo` rule.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-007, -010.

#### REQ-CONS-ORG-012 · Signals raised inside a mandate are dispositioned before it closes

- **Kind, priority, owner.** functional · could · the maintainer.
- **Source rows.** OM-51, OM-21.
- **Requirement.** When M15 is installed, every `signal.v1` in a mandate's waves that the
  orchestrator has not dispositioned is listed by `foundry mandate status` and counted by the
  closure check (REQ-CONS-ORG-027). A signal with `urgency: "blocking"` is an open client decision
  when its suggested owner is a department the mandate does not include, because adding a
  department changes the agreed scope (decision point DP9, REQ-CONS-ORG-018).
- **Acceptance criteria.**
  1. Given a fixture mandate with one undispositioned `signal.v1`, when `foundry mandate close`
     runs, then it exits 1 and names the signal's id.
  2. Given a blocking signal whose `suggestedOwner` is `foundry-legal` in a mandate that lists only
     `foundry-dev`, when `foundry decisions` runs, then the signal appears as a pending decision of
     kind `scope-change`.
  3. Given a project without M15, when the closure check runs, then the signal line reads
     "could not measure: signal.v1 is not available" and does not fail the closure.
- **Home.** `foundry-core`. **Depends on:** M15; REQ-CONS-ORG-018, -027.

### 6.5 Review chains and quality gates between departments

The rule that organises this subsection: **who must sign off what is a table and a command, not a
paragraph.** The table is REQ-CONS-ORG-013, the command is REQ-CONS-ORG-014, and the two rules
about who may sign are REQ-CONS-ORG-015 and -016.

#### REQ-CONS-ORG-013 · The sign-off matrix is data

- **Kind, priority, owner.** functional · must · the maintainer.
- **Source rows.** OM-20, OM-21, OM-22, OM-51, OM-54, OM-76; baseline B3; ROADMAP §6.
- **User story.** As a client, I want to read in one file which department must review which kind
  of work, so that "was this checked by the right people" has an answer I can look up.
- **User problem.** Firms publish review chains in which the reviewer is defined by role and the
  trigger by the nature of the work (§3.5). In Foundry the convergence wave of
  `feature-delivery.yaml` names three reviewers in fixed order, whatever the feature touches.
- **Requirement.** `plugins/foundry-core/data/signoffs.json` holds one row per required sign-off:
  - `id` (`SO-NN`);
  - `when`: one **observable** trigger. The allowed kinds are `paths` (globs over the files changed
    since the mandate was accepted; the `accept` verb records the commit in `history[]`),
    `actionClass` (a ledger class), `touches` (a value of the mandate's optional `touches[]`, which
    takes the change-event names of ROADMAP §6), `boundary` (a regulated class,
    REQ-CONS-ORG-036) and `impact` (a row of a `change-impact.v1` manifest, when M15 is installed);
  - `reviewer`: a department id and the agent names in it whose `review.v1` counts;
  - `domain`: the value that `checkDisposition()` in `plugins/foundry-core/lib/scales.mjs` resolves
    to `warn` or `gate` for the project's scale;
  - `source` and `checkedOn`.

  A sign-off is matched by **who produced the review**, never by the free-text `dimension` or
  `target` of `review.v1` (the lesson of `fact-0016`). The seed rows are a proposal (question Q5):

  | Id | Trigger | Reviewing department (agents whose review counts) | Domain |
  |---|---|---|---|
  | SO-01 | `paths`: the project's configured security-sensitive globs | `foundry-dev` (`appsec-reviewer`, `security-architect`) | security |
  | SO-02 | `paths`: a dependency manifest or lockfile | `foundry-legal` (`licence-analyst`) and `foundry-dev` (`supply-chain-guardian`) | security |
  | SO-03 | `touches`: new personal-data field (ROADMAP §6 row 3) | `foundry-legal` (`privacy-engineer`) | security |
  | SO-04 | `actionClass`: irreversible (deploy, publish, release) | `foundry-quality` (`test-strategist`, `e2e-engineer`, `performance-engineer`) | quality |
  | SO-05 | `paths`: the project's configured user-interface globs | `foundry-dev` (`accessibility-engineer`) | accessibility |
  | SO-06 | `touches`: pricing change (row 1) | `foundry-economics` (`business-case-analyst`) and `foundry-legal` (`compliance-engine`); `foundry-accounting` when it ships (M18) | accounting |
  | SO-07 | `touches`: a public claim (row 12) | `foundry-business` (`evidence-grader`) and `foundry-legal` (`compliance-engine`) | marketing |
  | SO-08 | `touches`: new AI feature (row 4) | `foundry-legal` (`ai-governance-analyst`) and `foundry-ai` (`llm-evaluator`) | security |
  | SO-09 | `paths`: pipeline, container or infrastructure definitions | `foundry-ops` (`pipeline-engineer`, `iac-engineer`, `container-engineer`) | security |
  | SO-10 | `boundary`: any regulated class | the independent quality review of REQ-CONS-ORG-016 | security |

  A project adds, removes or re-scopes rows in `.foundry/signoffs.json`. Removing a kernel row is
  reported by `foundry doctor` with the row id, as every disabled control is (decision D1).
- **Configuration surface.** `.foundry/signoffs.json`; the two glob lists of SO-01 and SO-05
  (`mandate.paths.security`, `mandate.paths.ui`), which ship empty so that no path literal is
  assumed for a project Foundry has not seen; an empty list makes the row report "could not
  measure: no paths configured", never "not required".
- **Acceptance criteria.**
  1. Given the kernel file, when `node --test plugins/foundry-core/test/signoffs.test.mjs` runs,
     then it fails if a row names an agent that does not exist under `plugins/*/agents/`, a
     department absent from `departments.json`, or a `domain` that `scales.json` does not resolve.
  2. Given a row whose `when` has two trigger kinds, when the test runs, then it fails (one
     trigger per row, so that each row can be reported as required or not required).
  3. Given a project file that removes `SO-03`, when `foundry doctor` runs, then its output
     contains `SO-03` and the word `removed`.
  4. Given `mandate.paths.security` unset and a mandate with changed files, when
     `foundry mandate check` runs, then SO-01 reads `could-not-measure` and the command exits 2.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-005.

#### REQ-CONS-ORG-014 · One command says which sign-offs a mandate needs and has

- **Kind, priority, owner.** functional · must · the maintainer.
- **Source rows.** OM-19, OM-20, OM-22, OM-24; baseline B16.
- **User story.** As a client about to accept a result, I want a list of required reviews with
  the state of each, so that I accept knowing what was and was not checked.
- **Requirement.** `foundry mandate check <id>` evaluates every matrix row against the mandate and
  prints one line per row with exactly one state:
  - `not-required`: the trigger did not fire;
  - `satisfied`: a `review.v1` with `verdict` `pass` or `pass-with-comments` exists in the
    mandate's waves, produced by a listed agent that is eligible (REQ-CONS-ORG-015), and written
    after the last change that fired the trigger;
  - `stale`: such a review exists and is older than the last change that fired the trigger;
  - `blocked`: the newest review by a listed agent has `verdict: "block"`, or a `finding.v1` of
    severity `critical` or `high` in the mandate's waves has no later `review.v1` that passes;
  - `missing`: the trigger fired and no review by a listed agent exists;
  - `waived`: a current waiver names the row (REQ-CONS-ORG-021);
  - `could-not-measure`: the trigger cannot be evaluated.

  It writes one `check-result.v1` per row and exits 0 (every row `not-required`, `satisfied` or
  `waived`), 1 (a row is `missing`, `stale` or `blocked` **and** its domain resolves to `gate` at
  the project's scale), or 2 (a row is `could-not-measure`; 2 wins over 1). A row in a failing
  state whose domain resolves to `warn` is printed and does not change the exit code; it is
  carried into the reason shown when the client closes the mandate (REQ-CONS-ORG-027), so that at
  `solo` scale the unreviewed item is something the client sees and accepts, not something that
  disappears.
- **Configuration surface.** None of its own: the matrix, the scale and the waivers decide.
- **Acceptance criteria.**
  1. Given a mandate with a changed file matching `mandate.paths.security` and a passing
     `review.v1` by `appsec-reviewer` written after that change, when the command runs, then SO-01
     reads `satisfied`.
  2. Given the same mandate with a further commit to a matching file after the review, when the
     command runs, then SO-01 reads `stale`.
  3. Given no review, `scale: sme` (security resolves to `gate`), when the command runs, then SO-01
     reads `missing` and the exit code is 1.
  4. Given no review and `scale: solo` (security resolves to `warn`), when the command runs, then
     SO-01 reads `missing` and the exit code is 0.
  5. Given a passing review whose `producedBy` is `spring-engineer` (not a listed agent), when the
     command runs, then SO-01 reads `missing`.
  6. Given a `review.v1` with `verdict: "block"` followed by no later review, when the command
     runs, then SO-01 reads `blocked`.
  7. Given a blackboard directory that cannot be read, when the command runs, then it exits 2.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-007, -013.

#### REQ-CONS-ORG-015 · A reviewer that took part in the work does not count

- **Kind, priority, owner.** functional · should · the maintainer.
- **Source rows.** OM-22, OM-46, OM-76.
- **User story.** As a client, I want a review to come from a role that did not produce the work
  it reviews, so that a sign-off is a second pair of eyes and not the first pair again.
- **User problem.** Published quality standards make the independent reviewer ineligible when
  they were part of the engagement team (§3.7). Several Foundry agents both build and assess
  (`accessibility-engineer` "verifies and fixes"; `identity-engineer` emits decisions and
  findings), so the same agent type can produce a change and then pass it.
- **Requirement.** A `review.v1` does not satisfy a matrix row when its `producedBy` agent type
  also produced, earlier in the same mandate, an artifact whose contract is not one of the
  **assessment contracts** (`review.v1`, `finding.v1`, `risk.v1`, `compliance-check.v1`). The list
  is data in `signoffs.json`. `foundry-orchestrator` and the agent that opened the mandate are
  never eligible. The check line for an ineligible review reads `missing (reviewer took part:
  <agent>)`. Under `scale: enterprise`, `foundry mandate close` additionally requires an
  attestation in `.foundry/approvals.json` naming an approver different from the preparer, reusing
  the two-person rule of B8 unchanged.
- **Configuration surface.** The assessment-contract list.
- **Acceptance criteria.**
  1. Given a mandate in which `accessibility-engineer` wrote a `handoff.v2` for an implementation
     wave and later a passing `review.v1`, when `foundry mandate check` runs, then SO-05 reads
     `missing (reviewer took part: accessibility-engineer)`.
  2. Given a mandate in which `security-architect` wrote a `risk.v1` and later a passing
     `review.v1`, when the command runs, then SO-01 reads `satisfied` (`risk.v1` is an assessment
     contract).
  3. Given `scale: enterprise` and an attestation whose `approver` equals its `preparer`, when
     `foundry mandate close` runs, then it exits 1 and names the attestation.
  4. Given `scale: solo`, when `foundry mandate close` runs with no attestation, then the absence
     of an attestation is not a reason for refusal.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-014.

#### REQ-CONS-ORG-016 · An independent quality review before a mandate with regulated or irreversible work closes

- **Kind, priority, owner.** functional · should · the maintainer.
- **Source rows.** OM-22, OM-23, OM-70.
- **User story.** As a client whose mandate ends in something I cannot take back, I want one
  reviewer who had no part in it to examine the judgements that were made, before I accept.
- **Requirement.** Matrix row SO-10 and one more trigger (a task of the mandate's plan in the
  irreversible action class) require a `review.v1` produced by an agent that:
  - produced **no** artifact in the mandate before its review (stricter than
    REQ-CONS-ORG-015);
  - belongs to the adversarial-verification class of `data/agent-classes.json`.

  The reviewer examines the mandate's significant judgements, which are enumerable from records:
  each `adr.v1` with `status: "accepted"` in the mandate's waves; each entry of `scope.out`; each
  waiver; each `finding.v1` whose `verdict` is `refuted`; and the closure summary's statements
  against the artifacts it cites. It does not repeat the departments' reviews. The eligible agents
  are `engagement-quality-reviewer` (REQ-CONS-ORG-040) and, where `foundry-business` is not
  enabled, `evidence-verifier` of `foundry-research`.
- **Configuration surface.** `mandate.qualityReview` (`auto`, `always`, `off`; default `auto`,
  which is the two triggers above; `off` is reported by `foundry doctor`).
- **Acceptance criteria.**
  1. Given a mandate with `boundary: ["tax-filing"]` and no review by an eligible agent, when
     `foundry mandate check` runs, then SO-10 reads `missing`.
  2. Given the same mandate with a passing `review.v1` by `evidence-verifier`, which produced no
     earlier artifact in the mandate, when the command runs, then SO-10 reads `satisfied`.
  3. Given the same review where `evidence-verifier` had produced a `finding.v1` in an earlier
     wave of the mandate, when the command runs, then SO-10 reads
     `missing (reviewer took part: evidence-verifier)`.
  4. Given a mandate with no boundary and no irreversible task, when the command runs, then SO-10
     reads `not-required`.
- **Home.** `foundry-core` (the rule), `foundry-business` (the agent). **Depends on:**
  REQ-CONS-ORG-014, -015, -036.

#### REQ-CONS-ORG-017 · Every playbook gate key is either computed or attested

- **Kind, priority, owner.** functional · should · the maintainer.
- **Source rows.** OM-19; baseline B3.
- **User story.** As a client, I want a gate between two stages to be something that ran, so that
  "the gate passed" is not a sentence an orchestrator wrote.
- **User problem.** The two shipped playbooks declare eleven gate keys. No code evaluates any of
  them (§5.2, B3). Five of the eleven restate what a contract schema or an existing check already
  decides; the others are judgements.
- **Requirement.** `plugins/foundry-core/data/gates.json` registers every gate key that a
  playbook under `plugins/*/playbooks/` or `.foundry/playbooks/` may use. Each key is exactly one
  of:
  - `computed`: a predicate in `plugins/foundry-core/lib/gates.mjs` over the wave's artifacts,
    returning pass, fail or could-not-measure;
  - `attested`: satisfied by a `review.v1` with a passing verdict from a named agent, in that wave.

  `foundry gate eval --plan <plan.json> --wave <id>` evaluates a wave's gate object and writes one
  `check-result.v1` per key (exit 0, 1 or 2). `scripts/validate-assets.mjs` fails a playbook that
  uses an unregistered key. The orchestrator and the workflows call the command instead of
  interpreting the key. Proposed classification of the eleven shipped keys:

  | Key (playbook) | Kind | Decided by |
  |---|---|---|
  | `all_artifacts_valid` (feature-delivery) | computed | `contract_validate` over the wave |
  | `requirements_have_acceptance_criteria` (feature-delivery) | computed | `requirement.v1` requires `acceptanceCriteria` |
  | `every_finding_has_a_failure_scenario` (audit) | computed | `finding.v1` requires `failureScenario` |
  | `no_critical_or_high_findings_open` (feature-delivery) | computed | findings by severity against later passing reviews, as in REQ-CONS-ORG-014 |
  | `only_unrefuted_findings_advance` (audit) | computed | `finding.v1.verdict` |
  | `project_test_command_passes` (feature-delivery) | computed | the verification receipt of M94 when it exists; could-not-measure until then |
  | `every_threat_has_a_mitigation_and_a_test` (feature-delivery) | attested | `security-architect` |
  | `tests_written_before_implementation` (feature-delivery) | attested | `test-strategist` |
  | `no_stubbed_acceptance_criteria` (feature-delivery) | attested | `test-strategist` |
  | `acceptance_criteria_verified_end_to_end` (feature-delivery) | attested | `e2e-engineer` |
  | `scope_is_bounded` (audit) | attested | `context-broker` |
- **Configuration surface.** `.foundry/gates.json` for project keys.
- **Acceptance criteria.**
  1. Given a fixture playbook using the key `looks_good`, when `node scripts/validate-assets.mjs`
     runs, then it exits non-zero and names the key and the playbook.
  2. Given a fixture wave holding one `finding.v1` of severity `high` and no later passing review,
     when `foundry gate eval` runs for `no_critical_or_high_findings_open`, then it exits 1.
  3. Given a fixture wave with a passing `review.v1` by `test-strategist`, when the command
     evaluates `tests_written_before_implementation`, then the result is `pass`; given the same
     review produced by `spring-engineer`, then it is `fail`.
  4. Given the eleven keys of the two shipped playbooks, when
     `node --test plugins/foundry-core/test/gates.test.mjs` runs, then each key is registered and
     has a fixture that passes and a fixture that fails ("a gate that has never passed is a gate
     that was never installed", `plugins/foundry-business/references/evidence.md`).
- **Home.** `foundry-core`. **Depends on:** M94 for one predicate. **Relation:** REQ-ECCA-010
  (delegation completion contract, M101) checks that a delegate finished; this requirement checks
  what a stage must contain before the next starts.

### 6.6 Human decision points

The maintainer plans a human-in-the-loop decision process. This subsection specifies the parts
that can be stated without deciding its policy for him: what a decision point is, where the queue
comes from, what counts as a decision, and what a waiver is. Which points block at which scale is
his decision (question Q6).

#### REQ-CONS-ORG-018 · Decision points are a register, keyed to observable triggers

- **Kind, priority, owner.** functional · must · the maintainer.
- **Source rows.** OM-11, OM-14, OM-18, OM-24, OM-31; baseline B3, B8, B15.
- **User story.** As a client, I want to know in advance which questions will be put to me and
  which will not, so that I am interrupted for decisions and not for progress reports.
- **Requirement.** `plugins/foundry-core/data/decision-points.json` holds one row per decision
  point: `id`, `trigger` (observable, as in the sign-off matrix), `asks` (the question put to the
  client), and `mode` per scale: `decide` (the related action is refused until a decision row
  exists), `notify` (listed in the queue, blocks nothing) or `off`. The seed, with modes left to
  question Q6 except where a mechanism already enforces one:

  | Id | Trigger | Already enforced by |
  |---|---|---|
  | DP1 | a mandate is in `proposed` | — (REQ-CONS-ORG-002 makes `accept` a human verb) |
  | DP2 | an outward connector call | `connector-gate.mjs` (`ask`), B15 |
  | DP3 | an irreversible action that was not explicitly authorised | the orchestrator's stop condition, B3; `guard-bash` for the commands in its table |
  | DP4 | measured or estimated spend exceeds the mandate's `budget.tokens` | — (`tokenBudgets` warns, B12) |
  | DP5 | a deliverable in a regulated class is about to be released | — (REQ-CONS-ORG-037) |
  | DP6 | a sign-off in a failing state is to be waived | — (REQ-CONS-ORG-021) |
  | DP7 | two specialists disagree on something material | the orchestrator's stop condition, B3 |
  | DP8 | a gate has failed twice | the orchestrator's stop condition, B3 |
  | DP9 | a department is to be added to or removed from an accepted mandate | — |
  | DP10 | a mandate is to be closed | — (REQ-CONS-ORG-002 makes `close` a human verb) |
  | DP11 | a mandate is to be declined, or closed without its deliverables | — |
- **Configuration surface.** `.foundry/decision-points.json` overrides `mode` per point. Setting
  DP2 or DP3 to `off` does not disable the gate that already enforces it: a mode never switches
  off a gate whose own flag says it is on (`fact-0009`).
- **Acceptance criteria.**
  1. Given the kernel file, when `node --test plugins/foundry-core/test/decision-points.test.mjs`
     runs, then it fails if a row lacks a `mode` for one of the three scales of `scales.json`.
  2. Given a project file setting DP2 to `off`, when a fixture outward `mcp__` call is piped into
     `connector-gate.mjs`, then the decision is still `ask`.
  3. Given a row with a `mode` value outside `decide`, `notify`, `off`, when the test runs, then
     it fails and names the row.
  4. Given DP9 in mode `decide` and an accepted mandate, when `foundry mandate set mnd-0001
     departments +foundry-legal` runs with no decision row, then it exits 1 and prints the decision
     id to answer.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-001.

#### REQ-CONS-ORG-019 · One queue of what waits for the client

- **Kind, priority, owner.** functional · must · the maintainer.
- **Source rows.** OM-18, OM-25; baseline B18; REQ-ECCP-025.
- **User story.** As a client returning to a project, I want one command that lists every
  question waiting for me, so that agents wait on me visibly and not silently.
- **User problem.** A subagent cannot ask the user anything (`AskUserQuestion` is withheld,
  `AUTHORING.md` §1.3). It can only stop with a `blocked` handoff. Those handoffs sit on the
  blackboard until someone reads it.
- **Requirement.** `foundry decisions [--mandate <id>] [--json]` derives the queue from records:
  - mandates in `proposed` (DP1);
  - `handoff.v2` artifacts whose `to` contains `user` and whose status is `awaiting-reply` or
    `blocked`, not yet answered (REQ-CONS-ORG-011, where the answer is a decision row);
  - `adr.v1` artifacts with `status: "proposed"` in a mandate's waves;
  - budget overruns (DP4), failing sign-offs awaiting a waiver or a fix (DP6), scope-change
    signals (DP9), mandates whose closure check passes and that are not yet closed (DP10).

  Each item has a stable id (a hash of the point and the subject path), the question, the options
  when the source record lists them, and its age. Exit 0 (empty), 1 (not empty), 2 (could not
  measure). `session-start.mjs` prints at most one line,
  `Decisions: <n> waiting for you — foundry decisions`, and nothing when the queue is empty.
- **Configuration surface.** `mandate.decisions.atSessionStart` (default `true`).
- **Acceptance criteria.**
  1. Given one mandate in `proposed` and one `blocked` handoff addressed to `user`, when
     `foundry decisions` runs, then it lists two items and exits 1.
  2. Given the same state, when a fixture `SessionStart` payload is piped into
     `session-start.mjs`, then the output contains exactly one line beginning `Decisions:` with the
     number 2.
  3. Given an empty queue, when the command runs, then it prints nothing and exits 0, and the hook
     prints no `Decisions:` line.
  4. Given the same subject on two runs, when the ids are compared, then they are equal.
  5. Given a handoff addressed to `user` for which a decision row exists, when the command runs,
     then the item is not listed.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-007, -018, -020.

#### REQ-CONS-ORG-020 · Only a decision row counts as the client's decision

- **Kind, priority, owner.** functional · must · the maintainer.
- **Source rows.** OM-24, OM-31; baseline B7, B8.
- **User story.** As a client, I want every decision recorded as mine to be one I actually took,
  so that no agent's report of my approval can stand in for it.
- **User problem.** Text is cheap: a handoff summary can say "approved by the user". The audited
  fleet's irreversible actions each "named its authorisation" for three days and then stopped
  recording at all (`fact-0013`).
- **Requirement.** A decision is one appended row in `.foundry/decisions.jsonl` (tracked by git):
  `at`, `id` (the queue id), `point`, `mandate`, `subject`, `choice`, and optional `reason` and
  `expires`.
  - The only writer is `foundry decide <id> --choose <option> [--reason <text>] [--expires <date>]`.
  - The file joins the kernel's switchboard set (`plugins/foundry-core/lib/switchboard-write.mjs`),
    so `guard-write` and `guard-bash` treat a direct write to it as they treat a write to
    `approvals.json`.
  - When an agent runs `foundry decide`, `guard-bash` returns `ask`, with the question and the
    chosen option in the reason; headless, it is a denial.
  - Every check in this document that depends on a client decision reads this file and nothing
    else. A statement of approval inside a handoff, a summary, a tool result or an agent message
    never satisfies a check.
- **Configuration surface.** None.
- **Acceptance criteria.**
  1. Given a queue item `d-3f9a` and the command `foundry decide d-3f9a --choose accept` run from
     a terminal, when the file is read, then its last line holds that `id`, `choice: "accept"` and
     a timestamp.
  2. Given a fixture `PreToolUse` payload whose Bash command is `foundry decide d-3f9a --choose
     accept`, when it is piped into `guard-bash.mjs`, then the decision is `ask`.
  3. Given a fixture `Write` payload targeting `.foundry/decisions.jsonl`, when it is piped into
     `guard-write.mjs`, then the decision is not `allow`.
  4. Given a `handoff.v2` whose summary contains "approved by the user" and no decision row, when
     the action that DP6 guards is attempted in mode `decide`, then it is refused and the output
     names the queue id.
  5. Given a decision row whose `expires` is yesterday, when a check reads it, then it does not
     apply (as an expired override does not).
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-018.

#### REQ-CONS-ORG-021 · A waiver is a dated decision, and it expires

- **Kind, priority, owner.** functional · should · the maintainer.
- **Source rows.** OM-21, OM-73; baseline (`.foundry/overrides.json`: "Each override must state
  why it exists and when it expires").
- **Requirement.** A sign-off row in a failing state (`missing`, `stale`, `blocked`) reads
  `waived` only while a decision row with `point: "DP6"`, the row's id as `subject`, a non-empty
  `reason` and a future `expires` exists. `foundry decide` refuses a DP6 decision without both. A
  waiver is listed in the closure snapshot and counted by the audit (REQ-CONS-ORG-034).
- **Acceptance criteria.**
  1. Given SO-05 `missing` and a DP6 row for `SO-05` with a reason and an `expires` 30 days ahead,
     when `foundry mandate check` runs, then SO-05 reads `waived`.
  2. Given the same row with `expires` in the past, when the command runs, then SO-05 reads
     `missing`.
  3. Given `foundry decide <id> --choose waive` with no `--reason`, when it runs, then it exits 1
     and writes nothing.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-014, -020.

### 6.7 The engagement dashboard

#### REQ-CONS-ORG-022 · The state of a mandate is one command, with the office switched off

- **Kind, priority, owner.** functional · must · the maintainer.
- **Source rows.** OM-18, OM-64, OM-66; baseline B2, B10, B12.
- **User story.** As a client, I want to see where my mandate stands in my terminal, so that
  the dashboard is not something I must install to know the state of my own request.
- **Requirement.** `foundry mandate status [<id>] [--json]` prints, from a pure reducer
  (`plugins/foundry-core/lib/mandate-state.mjs`) over the mandate file, the blackboard, the
  decision file, the metrics log and the ledger:
  - state, days since `opened`, departments, and per department the number of artifacts produced;
  - per stage: the wave id, the artifact count, the time of the last artifact;
  - handoffs that are parked, with age and overdue flag;
  - the sign-off table of REQ-CONS-ORG-014;
  - the client's pending decisions for this mandate;
  - spend with its basis (REQ-CONS-ORG-024) against `budget.tokens` when set.

  A value the records do not support is printed as `unknown`, never as zero or as a default (the
  rule M66 states for its own reducer). With no id it prints one line per open mandate.
- **Configuration surface.** None.
- **Acceptance criteria.**
  1. Given the fixture mandate `plugins/foundry-core/test/fixtures/mandate/three-departments/`,
     when `foundry mandate status mnd-0007 --json` runs, then the output equals the fixture's
     `expected-status.json`.
  2. Given a mandate with no metrics log, when the command runs, then `spend` reads `unknown` and
     the command exits 0.
  3. Given `foundry-office` not installed, when the command runs, then its output is identical to
     the output with the plugin enabled.
  4. Given three open mandates and no id, when the command runs, then it prints exactly three
     lines.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-007, -010, -014, -019.

#### REQ-CONS-ORG-023 · The office shows mandates through the same reducer

- **Kind, priority, owner.** functional · could · the maintainer.
- **Source rows.** OM-18; ROADMAP M66; REQ-ECCP-020 to REQ-ECCP-025.
- **User story.** As a client watching the agent office, I want to see which mandate each room is
  working for and where the client is needed, so that the picture and the command line agree.
- **Requirement.** `foundry-office` (M66) gains one panel and one place, both drawn from the
  reducer of REQ-CONS-ORG-022 and from `foundry decisions`:
  - a **mandate board**: one card per open mandate with its state, its departments, its parked
    items and its sign-off states;
  - a **front desk**: mandates in `proposed` wait there, and the client's pending decisions ring
    there (this is the surface REQ-ECCP-025, "the user is told when an agent needs them", already
    asks for).

  Rooms stay one per plugin, as M66 decides. The panel reads mandate files at render time on the
  local machine; **no mandate text enters `events.jsonl`**, whose allowlist excludes prompts and
  task descriptions. The office stays record-only and outside every gate: a test proves that with
  the plugin disabled every command of §6 behaves identically.
- **Configuration surface.** The panel is on when the plugin is enabled and at least one mandate
  exists.
- **Acceptance criteria.**
  1. Given the fixture mandate of REQ-CONS-ORG-022, when the office reducer and the kernel reducer
     run on it, then their mandate state objects are equal.
  2. Given a replayed fixture session with a mandate, when `events.jsonl` is inspected, then no
     line contains the mandate's `title` or `request` text.
  3. Given a gap in the events for a room, when the board renders, then that department's activity
     reads `unknown`.
  4. Given M66's prior-art stop condition (REQ-MKT-012) is met and the office is not built, then
     this requirement is void and REQ-CONS-ORG-022 remains the dashboard.
- **Home.** `foundry-office` (planned, M66). **Depends on:** M66; REQ-CONS-ORG-022.

### 6.8 Cost: token spend as the bill

#### REQ-CONS-ORG-024 · Spend is attributed to a mandate by the machine

- **Kind, priority, owner.** functional · must · the maintainer.
- **Source rows.** OM-42, OM-60, OM-65, OM-68; baseline B12, B13.
- **User story.** As the person paying for the tokens, I want to know what each mandate cost and
  which department spent it, so that I can decide whether the next one is worth opening.
- **User problem.** A firm bills from time recorded against an engagement code (§3.6). In the
  audited fleet, traces that depended on the actor recording them stopped within days. Foundry's
  usage events carry a `wave` label only when someone passes `--wave` at ingest (B12), and the
  `subagent_return` metric carries no wave at all (B13).
- **Requirement.**
  - `foundry mandate accept` and `resume` write the mandate id to `.foundry/mandates/.active`
    (not tracked); `hold` and `close` remove it; `foundry mandate use <id>` switches it.
  - `recordMetric()` in `plugins/foundry-core/lib/foundry.mjs` stamps `mandate: <id>` on every
    event it writes while the pointer exists. `mandate` joins the usage key allowlist
    (`USAGE_KEYS`), and `foundry usage ingest` accepts `--mandate <id>`.
  - `foundry mandate cost <id> [--json]` prints tokens by department (the plugin of each agent),
    by agent and by model, each figure labelled `estimated` or `measured` exactly as
    `foundry tokens` labels it, and a money figure from the `pricing.json` that
    `foundry-economics:ai-spend-report` reads, or `<<UNPRICED>>` when there is none.
  - Events recorded while no pointer existed are not attributed; when a mandate's first event is
    later than its `accept` time, the report says `partial` and gives the gap.
- **Stated limit.** One checkout has one active mandate. Work done for a second mandate in the
  same checkout while the pointer names the first is attributed to the first. A git worktree has
  its own `.foundry/` and therefore its own pointer.
- **Configuration surface.** None.
- **Acceptance criteria.**
  1. Given an active mandate `mnd-0007` and a fixture `SubagentStop` payload, when it is piped into
     `subagent-firewall.mjs`, then the appended `subagent_return` event contains
     `"mandate":"mnd-0007"`.
  2. Given no active mandate, when the same payload is piped in, then the event has no `mandate`
     key.
  3. Given a fixture metrics log with measured usage for two agents of `foundry-dev` and one of
     `foundry-legal`, when `foundry mandate cost mnd-0007 --json` runs, then the per-department
     totals equal the fixture totals exactly and each carries `"basis":"measured"`.
  4. Given no `pricing.json`, when the command runs, then every money line reads `<<UNPRICED>>`
     and none reads `0`.
  5. Given a redaction test over the events written while a mandate is active, when it runs, then
     every key is in the allowlist and no event contains the mandate's `title` or `request`.
- **Home.** `foundry-core`; pricing through `foundry-economics`. **Depends on:**
  REQ-CONS-ORG-001, -002; M69 (landed in part).

#### REQ-CONS-ORG-025 · A mandate budget warns, and an overrun becomes a decision

- **Kind, priority, owner.** functional · should · the maintainer.
- **Source rows.** OM-13, OM-61, OM-65, OM-66.
- **User story.** As a client who set a budget, I want to be asked before spending past it, so
  that a fixed budget means something.
- **Requirement.** `tokenBudgets` gains a third scope, `mandate`, populated from each open
  mandate's `budget.tokens`. The comparison is the existing `budgetWarnings()`; the mode is `warn`,
  because `stop` is rejected as unenforceable today (`plugins/foundry-core/lib/token-budgets.mjs`).
  When spend exceeds the budget, a DP4 item enters the decision queue with the options `raise`,
  `continue-once` and `hold`. Under mode `decide`, the `orchestrate` skill does not dispatch the
  next wave of that mandate until the item is answered; this is a check the skill runs
  (`foundry decisions --mandate <id> --point DP4`, exit 1 when pending), not a hook that stops a
  running wave.
- **Configuration surface.** `budget.tokens` per mandate; DP4's mode per scale.
- **Acceptance criteria.**
  1. Given a mandate with `budget.tokens: 100000` and 100,000 tokens attributed, when
     `foundry mandate status` runs, then no DP4 item exists (the budget is exceeded only above it).
  2. Given 100,001 tokens attributed, when `foundry decisions` runs, then one DP4 item is listed
     with the figure and its basis.
  3. Given a DP4 decision `raise` to 150,000, when `foundry mandate status` runs, then the budget
     reads 150,000 and the DP4 item is gone.
  4. Given a mandate with no budget, when spend grows, then no DP4 item is ever created.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-019, -020, -024.

#### REQ-CONS-ORG-026 · Delivery indicators are computed per mandate, each with its sample size

- **Kind, priority, owner.** non-functional · could · the maintainer.
- **Source rows.** OM-64, OM-65, OM-66, OM-67, OM-75.
- **User problem.** Firms track utilisation, margin and delivery risk (§3.6). None of the three
  transfers literally: an agent has no bench, and a personal project has no margin. What transfers
  is the question each answers: where did the effort go, what did an accepted result cost, and
  which mandate is in trouble.
- **Requirement.** `foundry mandate status --indicators` prints, for one mandate, from records
  only:

  | Indicator | Definition | Firm analogue | Source |
  |---|---|---|---|
  | Spend share by department | tokens attributed to a department ÷ tokens attributed to the mandate | utilisation by practice | REQ-CONS-ORG-024 |
  | Cost per accepted deliverable | mandate tokens ÷ deliverables listed at closure | engagement margin | REQ-CONS-ORG-024, -027 |
  | First-pass sign-off rate | matrix rows whose first review passed ÷ rows that had a review | review notes per file | REQ-CONS-ORG-014 |
  | Durable-output rate | subagents that left a validated artifact ÷ subagents dispatched | delivery risk | M101 (`foundry orchestration report`) |
  | Decision latency | median days a queue item waited for the client | steering-committee turnaround | REQ-CONS-ORG-019, -020 |
  | Parked age | oldest parked handoff, in days | ageing work in progress | REQ-CONS-ORG-010 |
  | Budget consumed | spend ÷ `budget.tokens`, when a budget exists | budget at completion | REQ-CONS-ORG-025 |

  Each figure is printed with its numerator and denominator and its basis. A denominator of zero
  prints `could-not-measure`, never 0% or 100%. No indicator is computed per person, and none has
  a target: `foundry-pmo:groom-backlog` already records that a cycle-time metric used per person
  corrupts the data.
- **Acceptance criteria.**
  1. Given the fixture mandate of REQ-CONS-ORG-022 at closure, when the command runs with
     `--json`, then each of the seven indicators equals the fixture's expected value and carries
     `n`.
  2. Given a mandate with no reviews, when the command runs, then the first-pass sign-off rate
     reads `could-not-measure`.
  3. Given a project without M101, when the command runs, then the durable-output rate reads
     `could-not-measure: orchestration report not available`.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-014, -019, -024, -027; M101.

### 6.9 Closure and knowledge capture

#### REQ-CONS-ORG-027 · A mandate closes only through its closure check, and leaves a snapshot

- **Kind, priority, owner.** functional · must · the maintainer.
- **Source rows.** OM-24, OM-26, OM-27; baseline B2.
- **User story.** As a client, I want closing a mandate to tell me what is still open and to
  leave a durable record of what was delivered, so that "done" can be inspected next month.
- **User problem.** The blackboard is gitignored and exists per worktree (B2): when a worktree is
  removed, the artifacts of the work done in it are gone. A firm assembles and archives the
  engagement file at the end (§3.2, step 12) for the same reason.
- **Requirement.** `foundry mandate close <id>` runs the closure check and prints one line per
  condition:
  1. no parked handoff of the mandate is unanswered (REQ-CONS-ORG-010, -011);
  2. the sign-off check exits 0 (REQ-CONS-ORG-014); rows in a failing state under `warn` are
     listed by id;
  3. no decision-queue item of the mandate is pending at a point in mode `decide`
     (REQ-CONS-ORG-019);
  4. every artifact in the mandate's waves validates against its contract;
  5. no `signal.v1` of the mandate is undispositioned, when M15 is installed (REQ-CONS-ORG-012);
  6. the knowledge disposition is recorded (REQ-CONS-ORG-028);
  7. each deliverable of a regulated class carries its notice (REQ-CONS-ORG-037).

  If a condition fails it exits 1 and changes nothing. If every condition holds it writes
  `.foundry/mandates/<id>.closure.json` (tracked): the commit range of the mandate; each artifact
  with its path, contract id and sha256; the sign-off table; the decisions and waivers; spend with
  its basis; the indicators of REQ-CONS-ORG-026; and the list from condition 2. Then it sets
  `status: "closed"`. Because `close` is a human verb (REQ-CONS-ORG-002), the `ask` reason shown to
  the client carries the same lines.
- **Configuration surface.** `mandate.close.copyArtifacts` (default `false`; when `true`, the
  artifacts themselves are copied to `.foundry/mandates/<id>/artifacts/`, for a project that wants
  the file and not only its fingerprint).
- **Acceptance criteria.**
  1. Given a mandate in which every condition holds, when `foundry mandate close mnd-0007` runs
     from a terminal, then the closure file exists, validates as JSON, lists the artifacts with a
     sha256 each, and the mandate reads `closed`.
  2. Given one unanswered `awaiting-reply` handoff, when the command runs, then it exits 1, the
     output names the handoff's path, and the mandate still reads `accepted`.
  3. Given a sign-off row `missing` under `warn`, when the command runs, then it proceeds and the
     closure file lists that row under `unreviewed`.
  4. Given a sign-off row `missing` under `gate`, when the command runs, then it exits 1.
  5. Given an artifact in a mandate wave that fails its schema, when the command runs, then it
     exits 1 and names the artifact.
  6. Given a closed mandate, when the blackboard directory is deleted and
     `foundry mandate status mnd-0007` runs, then it prints the snapshot's figures and states that
     they come from the snapshot.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-002, -010, -014, -019, -028.

#### REQ-CONS-ORG-028 · Closing asks what was learned, and "nothing" is an answer that is counted

- **Kind, priority, owner.** functional · must · the maintainer.
- **Source rows.** OM-27, OM-28, OM-44; baseline B5, B6.
- **User story.** As a client, I want the decisions and procedures a mandate produced to be in
  memory and runbooks when it closes, so that the next mandate starts from them.
- **User problem.** `foundry-orchestrator` step 6 says recording to memory "is the step most often
  skipped". Capture today depends on an agent remembering (B5, B6).
- **Requirement.** `foundry mandate learn <id>` lists capture candidates, each derived from a
  record:
  - each `adr.v1` with `status: "accepted"` in the mandate's waves;
  - each correction candidate recorded while the mandate was active (the M09 candidate store);
  - each outward or irreversible action class that appears twice or more in the ledger during the
    mandate and matches no runbook trigger;
  - each `finding.v1` category that appears in two or more stages of the mandate.

  The command does not write memory. Capture is done by the existing agents (`memory-curator`
  through `memory_write`, `runbook-author`), and is **detected**, not declared: the knowledge
  disposition of a mandate is the list of fact files and runbook files added or changed in the
  mandate's commit range. Closure condition 6 holds when that list is not empty, or when the client
  runs `foundry mandate learn <id> --nothing-to-capture --reason <text>`, which is stored in the
  closure snapshot. The audit (REQ-CONS-ORG-034) reports the share of closed mandates that closed
  on "nothing to capture", so that the exit cannot quietly become the norm.
- **Configuration surface.** `mandate.learn` (`off`, `warn`, `gate`; default from the scale's
  ceremony profile, REQ-CONS-ORG-031).
- **Acceptance criteria.**
  1. Given a mandate with two accepted `adr.v1` artifacts and one runbook file added in its commit
     range, when `foundry mandate learn mnd-0007` runs, then it lists two decision candidates and
     reports one runbook captured.
  2. Given no fact or runbook change in the commit range and no recorded reason, when
     `foundry mandate close` runs with `mandate.learn: "gate"`, then it exits 1 and names
     condition 6.
  3. Given `--nothing-to-capture --reason "single config change"`, when `close` runs, then it
     proceeds and the closure file holds the reason.
  4. Given `--nothing-to-capture` with no reason, when the command runs, then it exits 1.
  5. Given ten fixture closure files of which four hold a nothing-to-capture reason, when
     `foundry mandate audit` runs, then it prints `4 of 10`.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-027; M09 for the candidate source.

#### REQ-CONS-ORG-029 · A closed mandate with an expected result comes back at its review date

- **Kind, priority, owner.** functional · should · the maintainer.
- **Source rows.** OM-25, OM-27; baseline B10, B18.
- **User problem.** In the audited fleet 280 of 408 decisions carried an expected result and 17
  of 272 recorded the real outcome. The writing half works; the reading half needs a driver.
- **Requirement.** When a mandate carries `expectedResult` and `reviewOn`, the shared overdue
  scanner (REQ-CONS-ORG-010) treats a closed mandate whose `reviewOn` has passed and whose
  `outcome` is empty as overdue. `foundry mandate set <id> outcome <text>` records the outcome;
  `decision-steward` is the role that measures it, as it does for decisions today. Neither field
  is required.
- **Acceptance criteria.**
  1. Given a closed mandate with `reviewOn: "2026-12-01"` and no `outcome`, when the scanner runs
     with `--on 2026-12-02`, then it lists the mandate as overdue by 1 day and exits 1.
  2. Given the same mandate with an `outcome`, when the scanner runs, then it is not listed.
  3. Given a closed mandate with neither field, when the scanner runs, then it is not listed and
     not counted as undated.
- **Home.** `foundry-core` (scanner), `foundry-business` (`review-decisions`).
  **Depends on:** REQ-CONS-ORG-010.

#### REQ-CONS-ORG-030 · Causes that recur across mandates are listed

- **Kind, priority, owner.** functional · could · the maintainer.
- **Source rows.** OM-27, OM-71, OM-73.
- **Requirement.** `foundry mandate audit --causes` reads the closure snapshots and lists each
  finding category, each failed gate key and each waived sign-off row that appears in at least
  `mandate.audit.recurrence` closed mandates, with the mandate ids. Each listed cause is a capture
  candidate for the next `foundry mandate learn`. The command proposes; it writes no fact.
- **Configuration surface.** `mandate.audit.recurrence` (no default is proposed: question Q7;
  until it is set the command exits 2 with "could not measure: recurrence threshold not set").
- **Acceptance criteria.**
  1. Given five snapshots, three of which waive `SO-05`, and `mandate.audit.recurrence: 3`, when
     the command runs, then it lists `SO-05` with the three mandate ids.
  2. Given the same snapshots and a threshold of 4, when the command runs, then `SO-05` is not
     listed.
  3. Given the key unset, when the command runs, then it exits 2.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-027.

### 6.10 What scales down for one person

A firm's coordination steps exist because the people who sell, deliver, review, approve and pay
are different people in different units. In a personal project they are one person, plus agents.
The table states, per firm ceremony, what remains at each scale. It is the content of
REQ-CONS-ORG-031; the `solo` column is the default, because an unset scale resolves to `solo`
(`profiles/scales.json`).

| Firm ceremony (§3.2) | `enterprise` | `sme` | `solo` | Why the `solo` cell is what it is |
|---|---|---|---|---|
| Lead qualification, pursuit committee | intake `require` | intake `suggest` | intake `suggest`; a one-department, reversible, non-regulated request opens nothing | There is no sales pipeline to qualify against |
| Client acceptance and continuance | acceptance check `gate` | `warn` | `warn`, shown in the accept prompt | The client is the owner; only "can Foundry do this" remains |
| Independence and conflict check between clients | not specified (REQ-CONS-ORG-043) | not specified | **dropped** | One client |
| Proposal, statement of work, pricing approval | mandate with `scope`, `deliverables` and `budget` expected | `scope` expected | the eight required fields; no document | Nobody else must be persuaded |
| Bid or deal review board | acceptance check plus attestation in `approvals.json` | acceptance check | **dropped** | The person at risk is the person deciding |
| Contract, engagement letter | the accepted mandate record | the accepted mandate record | the accepted mandate record | Kept: it is one human command and it is what every later check reads |
| Staffing by a resourcing function | staffing proposal expected before the first wave | proposal on request | proposal on request | Availability and grade do not apply to agents |
| Kickoff, mobilisation plan | `plan.v1` with prefixed waves | same | same | Kept: it is how artifacts are found |
| Steering committee, status meeting | decisions in mode `decide` plus a weekly status artifact (`foundry-pmo:status-report`) | queue at session start | queue line at session start; `foundry mandate status` on demand | A meeting with oneself is a command |
| Stage gates | every gate key evaluated; `gate` | accounting, invoice and security domains `gate` | evaluated; `warn` | The existing `domainChecks` dimension already says so |
| Supervision and review by seniority | sign-off matrix `gate` everywhere | `gate` on security, accounting, invoice | matrix evaluated; failing rows listed in the close prompt | The client sees and accepts what was not reviewed |
| Independent quality review | `always` | `auto` | `auto` (regulated or irreversible work only) | Kept exactly where a mistake cannot be undone |
| Two-person rule, preparer is not approver | attestation required | off | off | `tier2Actions.distinctApprover` is already `false` below `enterprise` |
| Client acceptance of deliverables | `close` gated, attestation | `close` gated | `close` gated (one prompt) | Kept: it is the only point where the client says "done" |
| File assembly and archive | snapshot plus copied artifacts | snapshot | snapshot | Kept: the blackboard does not survive a worktree |
| Lessons learned, root-cause review | `learn` `gate`; causes audit | `learn` `warn` | `learn` `warn`; "nothing to capture" needs a reason | The lesson is for the same person, later |
| Timesheets, utilisation reporting | machine-stamped spend per mandate | same | same | Nobody fills anything in at any scale |
| Client satisfaction survey | outcome review at `reviewOn` | optional | optional | The client knows whether they are satisfied; what is worth recording is whether the expected result happened |
| Internal inspection of closed engagements | `foundry mandate audit` in CI on a schedule | on demand | on demand | — |

#### REQ-CONS-ORG-031 · The ceremony profile of each scale is data in `scales.json`

- **Kind, priority, owner.** functional · must · the maintainer.
- **Source rows.** OM-77; baseline B9.
- **User story.** As a solo maintainer, I want the coordination steps sized to one person by
  default, and as a team I want to tighten them with one flag.
- **Requirement.** `profiles/scales.json` gains a ninth dimension, `ceremonies`, with one value
  per scale for each row of the table above that has a mechanism: `intake`, `acceptanceCheck`,
  `staffingProposal`, `signoffDisposition` (taken from `domainChecks`, not duplicated),
  `qualityReview`, `closeAttestation`, `learn`, `copyArtifacts`. Its `status` is `resolved` until
  the consuming command ships and `enforced` afterwards, as the file's `_README` defines those
  words. A project key under `mandate.*` overrides the scale's value for that project, and
  `foundry doctor` prints each override next to the scale default. A scale never changes a gate's
  own flag (`fact-0009`).
- **Configuration surface.** `scale` (existing); `mandate.*` (this document).
- **Acceptance criteria.**
  1. Given `profiles/scales.json`, when `node --test plugins/foundry-core/test/scales.test.mjs`
     runs, then the `ceremonies` dimension has a value for each of `solo`, `sme` and `enterprise`
     for every one of its eight keys.
  2. Given the five context profiles × three scales, when the existing 15-combination test runs,
     then it still passes.
  3. Given `scale: solo` and `mandate.learn: "gate"`, when `foundry doctor` runs, then it prints
     the override with both values.
  4. Given an unknown scale, when the dimension is resolved, then it resolves to the `enterprise`
     values (the strictest, as the file's `_defaultWhy` states for every dimension).
- **Home.** `foundry-core`. **Depends on:** nothing.

#### REQ-CONS-ORG-032 · The operating model's own overhead is measured and bounded

- **Kind, priority, owner.** non-functional · should · the maintainer.
- **Source rows.** OM-77. **Standard:** ISO/IEC 25010:2023, performance efficiency (resource
  utilisation).
- **User problem.** A coordination layer that costs more tokens than it saves is a ritual. M88
  already budgets Foundry's own token overhead; this requirement states what the mandate layer may
  add to it.
- **Requirement.** The text the mandate layer injects into a session's context, measured as
  estimated tokens of hook output per session start with the estimator `foundry tokens` uses, must
  be ≤ the value of `mandate.overhead.sessionStartTokens`, under the condition of 10 open mandates
  of which 3 have overdue items and 5 pending decisions, over each run of the test, measured by
  `node --test plugins/foundry-core/test/mandate-overhead.test.mjs`. The structural part needs no
  threshold and is tested as such: at most two lines (one `Mandates:` line, one `Decisions:` line),
  and zero lines when both counts are zero. No `foundry mandate` command adds text to context
  unless it is run.
- **Configuration surface.** `mandate.overhead.sessionStartTokens` (the value is not proposed:
  question Q8).
- **Acceptance criteria.**
  1. Given the fixture of 10 open mandates, when the `SessionStart` hook output is measured, then
     the mandate layer contributes exactly two lines.
  2. Given no mandate, when the hook runs, then the mandate layer contributes zero bytes.
  3. Given the configured threshold, when the test runs, then it fails if the two lines exceed it
     and prints the measured figure.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-010, -019; M88.

### 6.11 Keeping the protocol true: the fleet-audit risk

#### REQ-CONS-ORG-033 · Every role has a stated reason and a measured usage signal

- **Kind, priority, owner.** functional · must · the maintainer.
- **Source rows.** OM-30, OM-33, OM-43; baseline B11, B13, B17; the shared brief, method step 6.
- **User story.** As the maintainer of a fleet that will grow by a department per service line, I
  want to see which roles are dispatched and which are not, so that a dormant role is a known
  quantity and not a discovery.
- **User problem.** 47 of 121 roles in the audited fleet were dormant, and how many of the rest
  were ever launched was unknowable because the traces stopped (`fact-0019`). Foundry writes a
  `subagent_return` event per subagent stop (B13) and no command reads it per role.
- **Requirement.**
  - **Reason.** `plugins/foundry-core/data/roles.json` holds one row per agent shipped under
    `plugins/*/agents/`: `agent`, `department`, `onlyFitFor` (one sentence naming the task for
    which this agent is the only suitable one, 200 characters or fewer) and `signal` (which event
    counts as use: by default a `subagent_return` whose `agent` is this one).
    `scripts/validate-assets.mjs` fails when an agent has no row or a row has no agent.
  - **Usage.** `foundry fleet usage [--days <n>] [--json]` prints, per agent, from the project's
    metrics log: dispatches in the window, the date of the last one, the number of mandates it
    served, and its spend. An agent with zero dispatches in the window is listed as `unused in
    window`; an agent that is installed but whose plugin is disabled is listed separately. With an
    empty or missing log it exits 2: no events is not evidence that nothing was used.
  - **Nothing leaves the machine.** The figures are local, as `foundry gates report` already is
    ("counts and ids only, nothing is transmitted").
  - **New roles.** A pull request that adds an agent adds its `roles.json` row in the same change,
    and `fleet-lint.mjs` reports two roles whose `onlyFitFor` sentences are equal after
    normalisation.
- **Configuration surface.** `--days` (no default dormancy threshold is proposed: question Q9).
- **Acceptance criteria.**
  1. Given the 81 agents of this commit, when `node scripts/validate-assets.mjs` runs after
     `roles.json` exists, then it passes with 81 rows and fails if one row is removed.
  2. Given a fixture metrics log with 3 `subagent_return` events for `appsec-reviewer` and none
     for `protocol-engineer` inside the window, when `foundry fleet usage --days 90 --json` runs,
     then the first reads `dispatches: 3` and the second `unused in window`.
  3. Given a metrics log with no `subagent_return` event at all, when the command runs, then it
     exits 2.
  4. Given two rows with the same `onlyFitFor` sentence, when `fleet-lint.mjs` runs on the kernel
     file, then it exits 1 and names both agents.
  5. Given an event dated one day before the window starts, when the command runs, then it is not
     counted.
- **Home.** `foundry-core` (data, command), `foundry-business` (`fleet-lint.mjs`).
  **Depends on:** nothing; M101 adds stop reasons to the same event.

#### REQ-CONS-ORG-034 · The protocol's own conformance is measured, with sample sizes

- **Kind, priority, owner.** functional · must · the maintainer.
- **Source rows.** OM-71, OM-74, OM-75; `fact-0016`.
- **User story.** As the maintainer, I want one command that says how far real work follows this
  operating model, so that a rule nobody follows is found by a number and not by an audit four
  months later.
- **Requirement.** `foundry mandate audit [--json]` prints, over the project's mandates and
  blackboard, each as numerator, denominator and percentage:
  1. plans that meet an intake condition and belong to a mandate (REQ-CONS-ORG-003);
  2. handoffs in mandate waves whose addressees resolve (REQ-CONS-ORG-009);
  3. `awaiting-reply` handoffs that were answered, split by the rule that recognised the answer
     (REQ-CONS-ORG-011);
  4. required sign-off rows that were `satisfied`, `waived`, or closed over while failing
     (REQ-CONS-ORG-014, -021, -027);
  5. sign-offs rejected because the reviewer took part (REQ-CONS-ORG-015);
  6. closed mandates with a closure snapshot, and those closed on "nothing to capture"
     (REQ-CONS-ORG-027, -028);
  7. closed mandates with an `expectedResult` whose `outcome` is recorded (REQ-CONS-ORG-029);
  8. events attributed to a mandate ÷ events recorded while a mandate was open
     (REQ-CONS-ORG-024).

  A measure whose denominator is zero prints `could-not-measure`. The command exits 0 when it
  could measure and 2 when no mandate exists; it has no failing exit, because it reports and does
  not judge. Each of the checks it summarises has, in the kernel test suite, one fixture that
  passes and one that fails.
- **Configuration surface.** None.
- **Acceptance criteria.**
  1. Given the fixture project `plugins/foundry-core/test/fixtures/mandate/audit/`, when the
     command runs with `--json`, then the eight measures equal the fixture's `expected-audit.json`.
  2. Given a project with no mandate, when the command runs, then it exits 2.
  3. Given the kernel test suite, when
     `node --test plugins/foundry-core/test/mandate-conformance.test.mjs` runs, then for each of
     the eight measures it finds a passing and a failing fixture and fails if either is absent.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-003, -009, -011, -014, -024, -027.

#### REQ-CONS-ORG-035 · Any protocol text an agent must read has one source

- **Kind, priority, owner.** constraint · should · the maintainer. **Authority:** `fact-0019`
  ("a protocol change needing 121 edits that got 0") and the layered design of ROADMAP §4.1.
- **Requirement.** If the operating model needs an agent to know a rule (for example: address a
  handoff to a department id or an agent name; use the reserved addressee `user` for a question to
  the client), that rule lives in one reference file,
  `plugins/foundry-core/references/mandate-card.md`, of 10 lines or fewer. It reaches a subagent
  through a `SubagentStart` hook that injects it only while a mandate is active, the mechanism the
  lateral card already uses (`hooks/lateral-inject.mjs`). It is never copied into agent files. No
  check in this document depends on an agent having followed the card: the card raises the share
  of well-formed handoffs, and the sweeps measure it.
- **Acceptance criteria.**
  1. Given the repository, when `grep -rl "foundry:mandate-card" plugins/` runs, then it returns
     the reference file and the hook, and no file under `plugins/*/agents/`.
  2. Given no active mandate, when a fixture `SubagentStart` payload is piped into the hook, then
     the output carries no card text.
  3. Given an active mandate, when the same payload is piped in, then `additionalContext` equals
     the card byte for byte.
  4. Given the card file, when its lines are counted, then the count is 10 or fewer.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-024 (the active pointer).

### 6.12 Boundaries enforced at intake and at release

The boundary rules themselves are §9. These three requirements are the mechanisms.

#### REQ-CONS-ORG-036 · Regulated classes are data, and a mandate declares the ones it touches

- **Kind, priority, owner.** regulatory · must · the maintainer. To be reviewed by `foundry-legal`
  before acceptance: this document records the obligation and does not rule on it.
- **Source rows.** OM-11, OM-12, OM-54; the shared brief, method step 5; `fact-0006`.
- **User story.** As a client, I want to be told at the start that part of my request is work a
  licensed professional must sign, so that I plan for that person and do not mistake a draft for
  their opinion.
- **Requirement.** `plugins/foundry-core/data/boundaries.json` holds one row per regulated class:
  `id`, `may[]`, `never[]`, `professional` (who must review the result) and `notice` (the line a
  deliverable of that class carries). The six seed classes and their content are §9.1. A mandate's
  optional `boundary[]` takes those ids. `foundry mandate check --stage acceptance` prints the row
  of each declared class, and the accept prompt carries it. Which class a request touches is
  judged by whoever opens the mandate (the `orchestrate` skill or `engagement-lead`); the backstop
  is mechanical and narrow: a mandate whose `departments` include a department that the directory
  marks `regulated: true` (`foundry-legal`, and `foundry-accounting`, `foundry-standards` when
  they ship) and whose `boundary[]` is empty is reported by the acceptance check.
- **Configuration surface.** `.foundry/boundaries.json` may add classes. A project cannot remove a
  kernel class or empty its `never[]`.
- **Acceptance criteria.**
  1. Given the kernel file, when `node --test plugins/foundry-core/test/boundaries.test.mjs` runs,
     then each of the six classes has a non-empty `may[]`, `never[]`, `professional` and `notice`.
  2. Given a mandate with `boundary: ["tax-filing"]`, when the acceptance check runs, then its
     output contains that class's `notice` and `professional` values.
  3. Given a mandate listing `foundry-legal` and no `boundary[]`, when the acceptance check runs,
     then it exits 1 with "regulated department listed, no boundary class declared".
  4. Given a project file that sets `never: []` for `legal-advice`, when `foundry doctor` runs,
     then it exits 1 and names the class.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-001, -005.

#### REQ-CONS-ORG-037 · A deliverable of a regulated class carries its notice, stamped by the tool

- **Kind, priority, owner.** regulatory · must · the maintainer. To be reviewed by `foundry-legal`.
- **Source rows.** OM-24, OM-54; `fact-0006`; `compliance-check.v1` (its `disclaimer` is
  required).
- **Requirement.** For a mandate with a non-empty `boundary[]`, every entry of `deliverables[]`
  that has a `path` must contain the `notice` line of each declared class. `foundry mandate stamp
  <id>` inserts the missing notices at the top of each listed file; an agent is not asked to write
  them. Closure condition 7 (REQ-CONS-ORG-027) fails while a listed deliverable lacks a notice.
  This check has its own switch and does not follow the scale: it is the same at `solo`, `sme` and
  `enterprise`. A `compliance-check.v1` deliverable is satisfied by its own required `disclaimer`
  field.
- **Configuration surface.** `mandate.boundaryNotice` (default `true`). Setting it to `false` is
  recorded in the action ledger, reported by `foundry doctor` and announced at session start,
  following decision D1.
- **Acceptance criteria.**
  1. Given a mandate with `boundary: ["legal-advice"]` and a deliverable file without the notice,
     when `foundry mandate close` runs, then it exits 1 and names the file and the class.
  2. Given the same mandate after `foundry mandate stamp`, when the file is read, then its first
     lines contain the notice, and `close` no longer fails on condition 7.
  3. Given `scale: solo`, when criterion 1 is repeated, then the result is the same.
  4. Given a mandate with a regulated class and an empty `deliverables[]`, when `close` runs, then
     condition 7 reads `could-not-measure: no deliverable listed` and the command exits 1.
  5. Given `mandate.boundaryNotice: false`, when `foundry doctor` runs, then its output contains
     `boundary notice DISABLED`.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-027, -036.

#### REQ-CONS-ORG-038 · Statements that read as a professional opinion are flagged for a human

- **Kind, priority, owner.** regulatory · should · the maintainer. To be reviewed by
  `foundry-legal`.
- **Source rows.** OM-54; `fact-0006`; ROADMAP §6 row 12.
- **Requirement.** `foundry mandate check <id> --stage release` runs a heuristic check over the
  listed deliverables and the closure summary of a mandate with a non-empty `boundary[]`. It
  matches the assertion patterns in `boundaries.json` (`assertions[]` per class: for example a
  sentence that states the project "is compliant with", "is certified to", "passes the audit of",
  or that a filing "is correct"). Each match is one `finding.v1` with the file, the line and the
  class. Because the check is heuristic, its `check-result.v1` has `heuristic: true` and its status
  is `review` when it exits 0, never `pass` (ROADMAP §2.3). A match does not block; it is listed
  in the close prompt.
- **Configuration surface.** The pattern lists, per class.
- **Acceptance criteria.**
  1. Given a deliverable containing "the application is GDPR compliant" in a mandate with
     `boundary: ["legal-advice"]`, when the check runs, then it emits one `finding.v1` naming the
     file and line.
  2. Given a deliverable with no match, when the check runs, then its `check-result.v1` reads
     `status: "review"` and `reason: "heuristic"`.
  3. Given a mandate with an empty `boundary[]`, when the check runs, then it reads
     `not-required` and scans nothing.
- **Home.** `foundry-core`. **Depends on:** REQ-CONS-ORG-036.

### 6.13 The engagement office: the department this slice implies

The firm functions that every engagement touches (§3.4) are, for Foundry, mostly machinery that
§6.2 to §6.12 place in the kernel. What is left needs judgement. It is small, and it belongs to
the owner who already "runs the business as a system" (ROADMAP §3.2): `foundry-business`. No new
plugin is proposed. The coherence test of ROADMAP §3.1 is met: the person who opens
`foundry-business` today to review decisions is the person who would open and close mandates.

| Asset | Count proposed | Existing assets reused instead of new ones |
|---|---|---|
| Role agents | 2 (`engagement-lead`, `engagement-quality-reviewer`) | `foundry-orchestrator` (delivery), `decision-steward` (decisions and outcomes), `fleet-architect` (role design), `risk-manager` (risk register), `memory-curator` and `runbook-author` (capture), `ai-cost-controller` (pricing of spend), `delivery-reporter` (status prose), `evidence-verifier` (fallback reviewer) |
| Skills | 5 | `orchestrate`, `handoff`, `memory`, `runbook`, `review-decisions`, `status-report`, `ai-spend-report` |
| Hooks and gates | 5 additions to existing hooks, 0 new hook scripts except the card injector | `guard-bash`, `guard-write`, `session-start`, `subagent-firewall` (through `recordMetric`), `lateral-inject` (pattern) |
| Contracts | 1 new (`mandate.v1`) | `handoff.v2`, `plan.v1`, `review.v1`, `finding.v1`, `adr.v1`, `risk.v1`, `check-result.v1`, and `signal.v1`, `change-impact.v1` when M15 lands |
| Data files | 7 (`departments.json`, `signoffs.json`, `gates.json`, `decision-points.json`, `boundaries.json`, `roles.json`, `mandate-intake.json`) and one new dimension in `profiles/scales.json` | `agent-classes.json`, `outward-tools.json`, `models.json` |

#### REQ-CONS-ORG-039 · Role agent `engagement-lead`

- **Kind, priority, owner.** functional · should · the maintainer.
- **Source rows.** OM-10, OM-13, OM-31, OM-32.
- **Reason to exist (`onlyFitFor`).** Turning a client's request into an agreed scope across
  departments: what is in, what is out and why, which departments, which regulated classes, which
  decisions will be put to the client. `foundry-orchestrator` states that it "does not" do this
  ("It does not review code, design architecture, write tests or assess compliance"), and starts
  from a plan; `requirements-analyst` writes requirements for one product, not the scope of a
  piece of cross-department work.
- **Requirement.** `plugins/foundry-business/agents/engagement-lead.md`:
  - **When to use (description).** Before orchestration, when a request meets an intake condition
    and its scope is not yet written. Not for running waves, not for writing requirements, not for
    deciding on the client's behalf.
  - **Model class.** architecture (`opus` / `high`), per `AUTHORING.md` §2 (final synthesis across
    domains). Listed in `data/agent-classes.json`.
  - **Tools.** Inherits the session's tools (so the `foundry` MCP tools are reachable);
    `disallowedTools: Write, Edit, NotebookEdit`. It changes the mandate only through
    `foundry mandate open` and `foundry mandate set`, which the guards see.
  - **Input contract.** The client's request as text, and the output of `foundry departments`.
  - **Output contract.** `handoff.v2` to `user`, `status: "awaiting-reply"`, whose artifact is the
    proposed `mandate.v1` file; `requestedAction` is "accept, amend or decline". It never runs
    `accept`.
  - **Usage signal.** `subagent_return` events for `engagement-lead` ÷ mandates opened in the
    window (REQ-CONS-ORG-033). A ratio of zero over a window in which mandates were opened means
    the main session is scoping without it, and the role is a removal candidate.
- **Acceptance criteria.**
  1. Given the agent file, when `node scripts/validate-assets.mjs` runs, then it passes (frontmatter
     keys, `model` and `effort` declared, both contracts declared, body 500 lines or fewer, no
     `permissionMode`, `mcpServers` or `hooks`).
  2. Given the agent file, when `foundry models audit` runs, then it reports no finding for it.
  3. Given an eval item in which the request needs `foundry-dev` and `foundry-legal`, when the
     agent runs, then a `mandate.v1` in `proposed` exists listing both and the returned handoff is
     addressed to `user`; the eval fails if the mandate reads `accepted`.
  4. Given `roles.json`, when it is read, then the row for `engagement-lead` holds the sentence
     above.
- **Home.** `foundry-business`. **Depends on:** REQ-CONS-ORG-001, -002, -005, -033.

#### REQ-CONS-ORG-040 · Role agent `engagement-quality-reviewer`

- **Kind, priority, owner.** functional · should · the maintainer.
- **Source rows.** OM-22, OM-23.
- **Reason to exist (`onlyFitFor`).** Reviewing the significant judgements of a whole mandate
  (accepted decisions, exclusions from scope, waivers, refuted findings, the closure summary
  against its evidence) from outside it. `evidence-verifier` verifies one claim at a time and is
  the fallback; the department reviewers each review one domain.
- **Requirement.** `plugins/foundry-business/agents/engagement-quality-reviewer.md`:
  - **When to use.** When matrix row SO-10 or the irreversible-task trigger requires an
    independent quality review (REQ-CONS-ORG-016). Never as a participant in the work, and never
    to repeat a department's review.
  - **Model class.** adversarial verification (`opus` / `xhigh`), so a change to its model or
    effort is a gated change (`AUTHORING.md` §2, M68).
  - **Tools.** `Read, Grep, Glob, Bash` and the `foundry` MCP tools named explicitly; no `Write`,
    no `Edit`.
  - **Input contract.** The mandate id; it reads `foundry mandate status --json` and the artifacts
    that command lists.
  - **Output contract.** `review.v1`, written with `blackboard_write` to the wave
    `<mandateId>.quality-review`, with one `finding.v1` per judgement it could not support from
    the artifacts.
  - **Usage signal.** Reviews produced ÷ mandates for which SO-10 or the irreversible trigger
    fired; and its false-alarm share, the findings later dispositioned as refuted ÷ findings
    raised.
- **Acceptance criteria.**
  1. Given the agent file, when `node scripts/validate-assets.mjs` runs, then it passes, including
     the validator's MCP-reachability check for an explicit `tools:` list.
  2. Given an eval mandate in which an accepted `adr.v1` cites a benchmark file that does not
     exist, when the agent runs, then its `review.v1` reads `verdict: "block"` and holds a finding
     naming that decision.
  3. Given an eval mandate whose judgements are each supported by an artifact, when the agent
     runs, then the verdict is `pass` or `pass-with-comments` and no finding has severity
     `critical` or `high`.
  4. Given a mandate in which this agent already produced an artifact, when
     `foundry mandate check` runs, then its review does not count (REQ-CONS-ORG-016).
- **Home.** `foundry-business`. **Depends on:** REQ-CONS-ORG-014, -016, -033.

#### REQ-CONS-ORG-041 · Five skills for the mandate lifecycle

- **Kind, priority, owner.** functional · should · the maintainer.
- **Source rows.** OM-10 to OM-28.
- **Requirement.** `foundry-business` gains five skills. Each is a thin procedure over the kernel
  commands; each has a script-level check so that the task catalogue
  (`plugins/foundry-business/references/tasks.json`) can count it as covered under ROADMAP §2.2.

  | Invocation | What it does | Returns |
  |---|---|---|
  | `/foundry-business:open-mandate <request text or file>` | Runs the intake conditions, dispatches `engagement-lead` when one holds, shows the proposed record and the acceptance check | the path of a `mandate.v1` in `proposed`, and the exact `accept` command for the client |
  | `/foundry-business:staff-mandate <id>` | Runs `foundry mandate staff`, compares it with the plan, lists departments not available | a staffing table; a `plan.v1` path when the orchestrator has written one |
  | `/foundry-business:review-mandate <id>` | Runs `foundry mandate check`, dispatches the missing department reviews in one wave and the independent quality review when required | the sign-off table before and after, and the `review.v1` paths |
  | `/foundry-business:close-mandate <id>` | Runs the closure check and `foundry mandate learn`, dispatches `memory-curator` and `runbook-author` on the candidates, shows what is still open | the list of open conditions, or the exact `close` command for the client |
  | `/foundry-business:mandate-status [<id>]` | Runs `foundry mandate status`, `foundry decisions` and, on request, `--indicators` and `foundry mandate cost` | the status text; no file |
- **Acceptance criteria.**
  1. Given the five `SKILL.md` files, when `node scripts/validate-assets.mjs` runs, then it passes,
     and every `references/*.md` each one cites exists.
  2. Given `tasks.json`, when `node scripts/task-coverage.mjs` runs, then the five mandate tasks
     are listed as covered, each with a test file.
  3. Given `foundry-business` disabled, when the kernel commands of §6.2 to §6.12 run, then each
     behaves as specified (the skills are a convenience, not the mechanism).
- **Home.** `foundry-business`. **Depends on:** REQ-CONS-ORG-001 to -028.

#### REQ-CONS-ORG-042 · The words "engagement" and "mandate" each mean one thing in the tree

- **Kind, priority, owner.** constraint · must · the maintainer. **Authority:** ROADMAP §5.4,
  shared rule "Glossary collisions get qualified names"; ROADMAP §4.6 (M34).
- **Requirement.** In shipped assets and in documentation, `engagement` as a contract id, a
  configuration key or a command noun refers only to the security Rules of Engagement of M34. The
  record of this document is a `mandate`. Agent names may keep the firm vocabulary
  (`engagement-lead`, `engagement-quality-reviewer`), because an agent name is a role label and
  not a contract. Two glossary facts are written through `memory_write` when REQ-CONS-ORG-001 is
  accepted.
- **Acceptance criteria.**
  1. Given the tree after REQ-CONS-ORG-001 ships, when
     `grep -rn "engagement\.v1" plugins/ | grep -v -i "rules of engagement\|guard-engagement\|M34"`
     runs over files added by this document's requirements, then it prints nothing.
  2. Given `foundry memory search mandate`, when it runs, then it returns a glossary fact whose
     body distinguishes the two terms.
- **Home.** `foundry-core`. **Depends on:** the answer to question Q1.

### 6.14 Recorded as out of scope

`wont` items are recorded so that the boundary is not re-argued.

#### REQ-CONS-ORG-043 · A conflict-of-interest register between clients

- **Kind, priority, owner.** functional · wont · the maintainer.
- **Source rows.** OM-12, OM-46.
- **Reason.** Firms check that serving one client does not conflict with another (§3.2, step 3).
  A personal project has one client. What survives is the reviewer rule (REQ-CONS-ORG-015). It
  returns if Foundry is ever used by an agency serving several clients from one checkout; the
  trigger is the first mandate whose record needs a client name other than the owner.

#### REQ-CONS-ORG-044 · Utilisation targets, timesheets and per-role performance ratings

- **Kind, priority, owner.** functional · wont · the maintainer.
- **Source rows.** OM-34, OM-64, OM-68.
- **Reason.** Spend is stamped by the machine (REQ-CONS-ORG-024); a usage count per role exists
  to find dormant roles (REQ-CONS-ORG-033). Turning either into a target would reward dispatching
  agents, which is the opposite of the orchestrator's rule against manufacturing ceremony, and
  ROADMAP §2.2 states that a number of agents is not progress.

#### REQ-CONS-ORG-045 · Commercial pricing of a mandate (fixed price, outcome-based fee, managed-service contract)

- **Kind, priority, owner.** functional · wont · the maintainer.
- **Source rows.** OM-60 to OM-63.
- **Reason.** There is no counterparty to price for. The two ideas that transfer are kept
  elsewhere: a fixed budget with a decision at the limit (REQ-CONS-ORG-025), and an expected
  result measured after closure (REQ-CONS-ORG-029). Estimating the cost of the client's own
  project stays with `foundry-economics` (`estimate.v1`).
