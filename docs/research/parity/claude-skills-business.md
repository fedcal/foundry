# Parity analysis: alirezarezvani/claude-skills, non-engineering slice

## 1. Header

| Field | Value |
|---|---|
| Source | `alirezarezvani/claude-skills` (the catalogue the maintainer calls "the 410") |
| Local copy read | `~/.claude/plugins/marketplaces/claude-code-skills` |
| Commit | `ea7b5ab8da93bbba8880152d9ccb8c9979f12252` (commit date 2026-11-23), read with `git log -1` |
| Marketplace version | `2.14.16`, the top-level `version` in `.claude-plugin/marketplace.json` at that commit |
| Licence | MIT, "Copyright (c) 2025 Alireza Rezvani", read from `LICENSE` |
| Skill count claimed by the source | the README says 434 skills across 21 domains. That is the source's claim and was not recounted here; this document counts only its own inventory file. |
| This slice | every `SKILL.md` outside `engineering/` and `engineering-team/`, `.gemini/` copies excluded: the inventory file `k410-skills.biz.tsv` of the parity brief |
| Items analysed | **270 rows** (`wc -l`), **253 distinct skill names** (`cut -f2 \| sort -u \| wc -l`). The 17 names that appear twice are byte-identical copies (one MD5 per pair, all 17 pairs hashed), shipped once in a bundle plugin and once as a standalone plugin. |
| Verdicts over 270 rows | EXISTS **73** · PLANNED **34** · GAP **102** · DECLINE **61** |
| Verdicts over 253 names | EXISTS **68** · PLANNED **29** · GAP **97** · DECLINE **59** |
| Requirements raised | 33, `REQ-K410B-001` to `REQ-K410B-033` (§4) |
| Foundry baseline | worktree branch `research/parity-k410-biz`, based on `phase1/integration` at `8faf139`; roadmap read: `ROADMAP.integration.md` of the same branch |
| Date | 2026-12-08 |
| Author role | `requirements-analyst` (foundry-pmo) |
| Status | proposed, not decided. Track V (§5.13, decision D24) gates Phase 2 to Phase 5, which is where almost everything in this slice would land. |

**What was not copied.** No sentence, table, template, script or reference file of the source is
reproduced here. Behaviour is described in this document's own words; skill names are kept as
identifiers so each verdict can be traced back.

**How the verdicts were counted.** The per-item verdicts live in a tab-separated mapping
(row number, verdict, citation or requirement id, note), and the appendix and every total in this
document are generated from it by command. Each of the 270 rows has exactly one verdict.

**Rule for partly covered items.** An item's verdict follows its **primary job**, which is the first
job its own description names. When a Foundry asset already does that job, the verdict is EXISTS;
when a milestone's scope or exit criteria cover it, PLANNED; otherwise GAP. Secondary jobs that are
not covered are recorded in the note column and, where they matter, absorbed by a requirement.
A copy row always takes the verdict of its twin.

**What "GAP" means here.** 102 rows are GAP, but most of them do not ask for a new department.
Of the 33 requirements, 19 **extend a named milestone or a shipped asset** (column "Extends" in §4.0):
they add a check, a computed metric or a data file to something the roadmap already plans. The
GAP count is high because the source spreads one capability over many skills (sixteen routers
map to one requirement, six channel-analytics skills to another).

---

## 2. How the source works

### 2.1 Packaging

The repository is a Claude Code marketplace. `marketplace.json` lists **121 plugins** at this
commit. A domain folder (for example `marketing-skill/`, `ra-qm-team/`, `c-level-advisor/`) is
published twice in several cases: once as a bundle plugin holding many skills, and once as a
standalone plugin holding one skill. That is the origin of the 17 byte-identical pairs in this
slice. Each skill is a folder with a `SKILL.md` (frontmatter `name` and `description`, then the
procedure), and usually `scripts/`, `references/`, `assets/` or `templates/`.

Counted over the 19 top-level folders this slice draws from (`find … | wc -l`):

| Asset kind | Count | Note |
|---|---|---|
| Python scripts | 494 | almost all standard library: the most frequent imports are `json`, `sys`, `argparse`, `typing`, `csv`, `re` |
| Test files named `test_*.py` or `*_test.py` | 0 | the scripts ship without unit tests in these folders |
| `hooks.json` files | 7 | five prompt routers, one session hand-off pair, one opt-in launch-goal pair |
| Agent definitions (`agents/*.md`) | 66 | the virtual C-suite (13), research and productivity agents, and one per department plugin |
| Command definitions (`commands/*.md`) | 101 | slash commands that call the skills |
| `SKILL.md` files declaring a `build_pattern` | 42 | the newer, script-first skills (see §2.4) |

### 2.2 Activation

- **By description.** Most descriptions start with "Use when…" and list the phrases a user would
  type. The repository's own `VERIFIED.md` states that it tests whether each skill loads for
  plain-language prompts and stays silent on an unrelated one, and that 152 of 389 tested skills
  passed every prompt; it also states that CI blocks a new skill that triggers on fewer than half
  its prompts. Those figures are the source's own and were not re-run here.
- **By router skill.** Sixteen skills in this slice do no domain work: they list the department's
  other skills and point the user at one (`marketing-skills`, `c-level-skills`, `pm-skills`,
  `ra-qm-skills`, `research`, `finance-skills` and others; full list under `REQ-K410B-001`).
- **By prompt hook.** Five plugins (marketing, C-level advisor, product, business growth, support
  ops) register a `UserPromptSubmit` hook that matches the prompt against a pattern file and adds
  one line naming a fitting skill. As the hook descriptions state: one hint per plugin per prompt,
  each skill hinted once per session, never blocking, failing open, switched off by an
  environment variable.
- **By slash command.** The C-suite (`/c-level-agents:*`), compliance (`/compliance-os:*`) and most
  department plugins expose commands.

### 2.3 Shared state

The C-suite plugins keep their state **in the user's home directory, outside any project and
outside version control**: a company-context file, a two-layer decision store (raw transcripts
that are never loaded automatically, and founder-approved decisions that are loaded at the start of
every deliberation), an active-freezes index, and cross-model review outputs. The context file has
a staleness rule that prompts for a refresh after a fixed number of days. The marketing plugin keeps
a separate product-marketing context file in the project's `.claude/` folder, and its skills read it
first.

### 2.4 Two generations of skill

1. **Prompt-first skills** (most of `marketing-skill`, `c-level-advisor`, `product-team`): a
   procedure written for the model, with an optional calculator script (a scorer, a calculator, a
   generator) whose output the model interprets.
2. **Script-first skills** (`nis2-readiness`, `cra-readiness`, `dora-readiness`,
   `access-lifecycle`, `support-ops`, `video-conform`, `month-end-close` and the others carrying a
   `build_pattern` field): deterministic standard-library scripts with **blocking exit codes**
   (0 ready, 2 gaps, 3 or 4 blocked or overdue), inputs taken from exports the user saved, and a
   rule that policy periods must be passed as flags with no default. These are the closest in
   spirit to Foundry's checks.

### 2.5 The virtual C-suite

`c-level-advisor` and `c-level-agents` together model fourteen executive roles. A chief-of-staff
skill routes a question to one role or convenes a board meeting. The meeting runs six phases:
context loading, isolated role contributions written before any role sees another's, a critic
pass, a synthesis, a founder review, and extraction of the approved decision into the approved
layer. Roles call each other through a **text convention** (an invocation tag and a fixed response
block) with loop-prevention rules written in prose. Further commands freeze an approved decision
for a cooling-off period, turn it into a 90-day plan, score it at its review date, and send a memo
to other model providers for a cross-model vote.

### 2.6 Compliance

Two layers exist. `ra-qm-team` holds per-framework specialists (ISO 13485, EU MDR, FDA, ISO 14971,
IEC 62304, ISO 27001, ISO 42001, EU AI Act, GDPR, SOC 2, CMMC, NIS2, DORA, CRA, access reviews,
CAPA, document control, decision receipts). `compliance-os` sits above them: it ranks which
frameworks apply to a company profile, maps overlapping controls, simulates an audit and produces
one evidence checklist. The newer regulatory skills compute **reporting clocks** from an awareness
or classification timestamp, and classify scope from company size and sector. The **durations, dates
and thresholds are literals inside the scripts** (for example the hour-based clocks in the NIS2 and
CRA scripts are module-level constants), with article citations in the prose.

### 2.7 What is enforced and what is advisory

| Mechanism | Enforced? |
|---|---|
| Prompt routers | advisory: a hint line, fails open, never blocks |
| Session hooks (hand-off, launch goal) | advisory reminders; opt-in by environment variable |
| Script exit codes | enforced only if the user wires a script into CI; nothing in the plugins does so |
| "Never sends", "never auto-approves", "drafts only" (inbox, deal desk, outreach) | stated in prose; no hook or permission rule backs it |
| Decision freeze | a field written into a decision file; the router is told in prose to respect it |
| Inter-agent invocation and loop prevention | prose convention; no runtime check |
| Skill-trigger quality | enforced **in the source's own CI** on the source repository, not in the user's project |

In short, the source's strength is **breadth and domain content**, and its newer skills show a
move towards deterministic scripts. Nothing in this slice gates an agent's action at runtime.

---

## 3. Inventory and verdicts

### 3.1 Verdicts by source domain (270 rows)

| Source folder | Rows | EXISTS | PLANNED | GAP | DECLINE |
|---|---|---|---|---|---|
| `marketing-skill` | 52 | 15 | 6 | 21 | 10 |
| `c-level-advisor` | 46 | 13 | 7 | 18 | 8 |
| `ra-qm-team` | 31 | 3 | 10 | 10 | 8 |
| `c-level-agents` | 22 | 11 | 0 | 8 | 3 |
| `product-team` | 19 | 9 | 0 | 7 | 3 |
| `productivity` | 13 | 2 | 0 | 0 | 11 |
| `research` | 10 | 2 | 0 | 2 | 6 |
| `compliance-os` | 9 | 2 | 5 | 0 | 2 |
| `project-management` | 9 | 6 | 0 | 2 | 1 |
| `commercial` | 8 | 0 | 0 | 8 | 0 |
| `finance` | 8 | 2 | 2 | 2 | 2 |
| `business-growth` | 7 | 0 | 2 | 5 | 0 |
| `business-operations` | 7 | 1 | 1 | 5 | 0 |
| `marketing` (landing, LinkedIn) | 7 | 2 | 1 | 2 | 2 |
| `agent-launcher` | 6 | 2 | 0 | 4 | 0 |
| `research-ops` | 6 | 2 | 0 | 3 | 1 |
| `markdown-html` | 5 | 0 | 0 | 5 | 0 |
| `video` | 4 | 0 | 0 | 0 | 4 |
| `loop-library` | 1 | 1 | 0 | 0 | 0 |
| **Total** | **270** | **73** | **34** | **102** | **61** |

### 3.2 Where the PLANNED verdicts land

Counted by the **first** milestone each PLANNED row cites (several rows cite more than one).

| First milestone cited | Rows | What it already plans for these items |
|---|---|---|
| M18 (with M23, M76 F22) | 2 | period close: journals balance, period lock, dated reconciliations; accruals and cut-off in M23 |
| M25 | 4 | marketing: campaign links, SEO lint on built HTML, consent basis per EU segment |
| M26 | 3 | social content-calendar checks with per-channel limits from config |
| M27 | 2 | support SLA computed on the M10 business calendar |
| M32 | 3 | OKR and board-pack lint |
| M33 | 1 | process register; a runbook is the SOP |
| M39 (with M62) | 2 | the NIS2 incident clock in check A6; re-read of NIS2, DORA and CRA controls |
| M54 | 1 | store listing limits |
| M56 | 3 | ISO/IEC 27001 family pack |
| M57 | 2 | SOC 2 scheme language and evidence |
| M60 | 3 | ISO/IEC 42001 and AI Act dates as data |
| M71 | 1 | the standards catalogue |
| M72 | 7 | one integrated management system: documents (I5), audit programme (I7), management review (I8), nonconformity (I9), `.foundry/ims/` in git |
| **Total** | **34** | |

### 3.3 Where the DECLINE verdicts come from

Each DECLINE row is classed by the reason its citation gives first.

| Reason | Rows |
|---|---|
| ROADMAP §9: the sector-specific standards row (medical-device software and quality systems), or the jurisdiction-pack row | 11 |
| Out of mission: personal productivity, coaching, learning, education, clinical study design | 15 |
| Legal or investment advice, legal interpretation, M&A | 7 |
| Media production | 6 |
| Unsafe: data egress to other model providers, profiling of private individuals, per-person behaviour measurement, unpublished platform limits, third-party downloaders, hiding model authorship, driving a third-party UI behind a login | 7 |
| Low value, unfalsifiable or better covered elsewhere: persona verdicts, idea lists, composite scores from self-reported input, a deprecated alias, prose generation, stack scaffolds, vendor design guidance | 15 |
| **Total** | **61** |

A DECLINE is not silence. Every DECLINE that a user could reasonably expect Foundry to cover has a
line in the weakness register (§6) with either a requirement or a published limit.

The full per-item table is in the [appendix](#appendix-a-per-item-verdicts).

---

## Appendix A. Per-item verdicts

Generated from the verdict mapping by script. `#` is the row number in `k410-skills.biz.tsv`. Paths are relative to the source repository root.

| # | Skill | Path | Verdict | Citation or requirement | Note |
|---|---|---|---|---|---|
| 1 | `agent-launcher-orchestrator` | `agent-launcher/skills/agent-launcher-orchestrator/SKILL.md` | GAP | REQ-K410B-029 | no unattended-run governance in Foundry; vendor-specific launch is one target only |
| 2 | `grade-iterate` | `agent-launcher/skills/grade-iterate/SKILL.md` | EXISTS | foundry-ai/skills/build-eval-suite; agents/llm-evaluator.md | graded eval with calibrated judge |
| 3 | `interview` | `agent-launcher/skills/interview/SKILL.md` | EXISTS | foundry-ai/agents/agent-architect.md | decides first whether an agent is warranted, then scopes it |
| 4 | `run-without-you` | `agent-launcher/skills/run-without-you/SKILL.md` | GAP | REQ-K410B-029 | scheduled or event-triggered runs |
| 5 | `stage-launch` | `agent-launcher/skills/stage-launch/SKILL.md` | GAP | REQ-K410B-029 | launch artefacts for an unattended run |
| 6 | `wrap-up` | `agent-launcher/skills/wrap-up/SKILL.md` | GAP | REQ-K410B-029 | post-run inventory of what was created and what it cost |
| 7 | `business-growth-skills` | `business-growth/skills/business-growth-skills/SKILL.md` | GAP | REQ-K410B-001 | router skill |
| 8 | `contract-and-proposal-writer` | `business-growth/skills/contract-and-proposal-writer/SKILL.md` | GAP | REQ-K410B-009 | proposal and SOW part only; contract-clause drafting declined inside the REQ |
| 9 | `customer-success-manager` | `business-growth/skills/customer-success-manager/SKILL.md` | GAP | REQ-K410B-012 | health score, churn risk, expansion |
| 10 | `revenue-operations` | `business-growth/skills/revenue-operations/SKILL.md` | GAP | REQ-K410B-008 | pipeline coverage and forecast accuracy; M24 lints the pipeline but does not forecast |
| 11 | `sales-engineer` | `business-growth/skills/sales-engineer/SKILL.md` | GAP | REQ-K410B-011 | RFP coverage and questionnaire answers |
| 12 | `support-ops` | `business-growth/skills/support-ops/SKILL.md` | PLANNED | M27 scope "the SLA calculator, which uses the M10 business calendar" | staffing part extends via REQ-K410B-013 |
| 13 | `support-ops` | `business-growth/support-ops/skills/support-ops/SKILL.md` | PLANNED | M27 (as row 12) | byte-identical copy of row 12 |
| 14 | `business-operations-skills` | `business-operations/skills/business-operations-skills/SKILL.md` | GAP | REQ-K410B-001 | router skill |
| 15 | `capacity-planner` | `business-operations/skills/capacity-planner/SKILL.md` | GAP | REQ-K410B-013 | queue staffing model |
| 16 | `internal-comms` | `business-operations/skills/internal-comms/SKILL.md` | GAP | REQ-K410B-024 | change announcement consistency |
| 17 | `knowledge-ops` | `business-operations/skills/knowledge-ops/SKILL.md` | EXISTS | foundry-core/skills/runbook; agents/runbook-author.md | M33 settles that a runbook is the SOP |
| 18 | `process-mapper` | `business-operations/skills/process-mapper/SKILL.md` | PLANNED | M33 scope "process/SOP register check in foundry-business" | process register |
| 19 | `procurement-optimizer` | `business-operations/skills/procurement-optimizer/SKILL.md` | GAP | REQ-K410B-033 | spend aggregation is not in M29 scope |
| 20 | `vendor-management` | `business-operations/skills/vendor-management/SKILL.md` | GAP | REQ-K410B-033 | vendor scorecards and service credits; the register itself is M29 |
| 21 | `arquiteto-de-empresa` | `c-level-advisor/arquiteto-de-empresa/skills/arquiteto-de-empresa/SKILL.md` | PLANNED | M72 .foundry/ims/ tracked in git; Phase 2 registers (M29, M30, M32, M33) | byte-identical copy of row 33 |
| 22 | `chief-ai-officer-advisor` | `c-level-advisor/chief-ai-officer-advisor/skills/chief-ai-officer-advisor/SKILL.md` | EXISTS | foundry-legal/agents/ai-governance-analyst.md; foundry-ai/agents/agent-architect.md; foundry-economics/agents/ai-cost-controller.md | byte-identical copy of row 40 |
| 23 | `chief-customer-officer-advisor` | `c-level-advisor/chief-customer-officer-advisor/skills/chief-customer-officer-advisor/SKILL.md` | GAP | REQ-K410B-012 | byte-identical copy of row 41 |
| 24 | `chief-data-officer-advisor` | `c-level-advisor/chief-data-officer-advisor/skills/chief-data-officer-advisor/SKILL.md` | EXISTS | foundry-legal/agents/privacy-engineer.md; foundry-dev/agents/solution-architect.md; foundry-research/agents/tech-scout.md | byte-identical copy of row 42 |
| 25 | `board-prep` | `c-level-advisor/executive-mentor/skills/board-prep/SKILL.md` | PLANNED | M32 outcome "lint OKRs and a board pack" | board pack |
| 26 | `challenge` | `c-level-advisor/executive-mentor/skills/challenge/SKILL.md` | GAP | REQ-K410B-004 | pre-mortem |
| 27 | `executive-mentor` | `c-level-advisor/executive-mentor/skills/executive-mentor/SKILL.md` | GAP | REQ-K410B-004 | adversarial stress test of a plan |
| 28 | `hard-call` | `c-level-advisor/executive-mentor/skills/hard-call/SKILL.md` | GAP | REQ-K410B-003 | option comparison when every option hurts |
| 29 | `postmortem` | `c-level-advisor/executive-mentor/skills/postmortem/SKILL.md` | EXISTS | foundry-quality/skills/postmortem; foundry-business/skills/review-decisions | blameless root cause plus decision review |
| 30 | `stress-test` | `c-level-advisor/executive-mentor/skills/stress-test/SKILL.md` | GAP | REQ-K410B-004 | assumption stress test |
| 31 | `general-counsel-advisor` | `c-level-advisor/general-counsel-advisor/skills/general-counsel-advisor/SKILL.md` | DECLINE | legal advice: foundry-legal compliance-engine excludes drafting contracts and giving legal advice | contract register is PLANNED in M30; byte-identical copy of row 58 |
| 32 | `agent-protocol` | `c-level-advisor/skills/agent-protocol/SKILL.md` | EXISTS | foundry-core/skills/orchestrate; skills/handoff; blackboard contracts (handoff.v2) | text-level invocation syntax replaced by contracts |
| 33 | `arquiteto-de-empresa` | `c-level-advisor/skills/arquiteto-de-empresa/SKILL.md` | PLANNED | M72 .foundry/ims/ tracked in git; Phase 2 registers (M29, M30, M32, M33) | company as versioned files |
| 34 | `board-deck-builder` | `c-level-advisor/skills/board-deck-builder/SKILL.md` | PLANNED | M32 board pack lint | board deck |
| 35 | `board-meeting` | `c-level-advisor/skills/board-meeting/SKILL.md` | GAP | REQ-K410B-003 | multi-role deliberation |
| 36 | `c-level-skills` | `c-level-advisor/skills/c-level-skills/SKILL.md` | GAP | REQ-K410B-001 | router skill |
| 37 | `ceo-advisor` | `c-level-advisor/skills/ceo-advisor/SKILL.md` | DECLINE | persona advisor with no artefact; its checkable parts exist in decision-steward, business-case-analyst, fundraising-strategist | duplicate of better items |
| 38 | `cfo-advisor` | `c-level-advisor/skills/cfo-advisor/SKILL.md` | EXISTS | foundry-economics/agents/business-case-analyst.md; foundry-growth/agents/fundraising-strategist.md | runway, unit economics, raise decision |
| 39 | `change-management` | `c-level-advisor/skills/change-management/SKILL.md` | GAP | REQ-K410B-024 | change rollout communications |
| 40 | `chief-ai-officer-advisor` | `c-level-advisor/skills/chief-ai-officer-advisor/SKILL.md` | EXISTS | foundry-legal/agents/ai-governance-analyst.md; foundry-ai/agents/agent-architect.md; foundry-economics/agents/ai-cost-controller.md | AI strategy split across owners |
| 41 | `chief-customer-officer-advisor` | `c-level-advisor/skills/chief-customer-officer-advisor/SKILL.md` | GAP | REQ-K410B-012 | retention, segmentation |
| 42 | `chief-data-officer-advisor` | `c-level-advisor/skills/chief-data-officer-advisor/SKILL.md` | EXISTS | foundry-legal/agents/privacy-engineer.md; foundry-dev/agents/solution-architect.md; foundry-research/agents/tech-scout.md | training-data rights and data architecture |
| 43 | `chief-of-staff` | `c-level-advisor/skills/chief-of-staff/SKILL.md` | GAP | REQ-K410B-001 | routing plus convening deliberation (REQ-K410B-003) |
| 44 | `chro-advisor` | `c-level-advisor/skills/chro-advisor/SKILL.md` | GAP | REQ-K410B-032 | comp bands and headcount plan; job-ad pay check is M28 |
| 45 | `ciso-advisor` | `c-level-advisor/skills/ciso-advisor/SKILL.md` | PLANNED | M56, M57, M80 (27001, SOC 2, readiness); risk-manager prices risk in money | security programme roadmap |
| 46 | `cmo-advisor` | `c-level-advisor/skills/cmo-advisor/SKILL.md` | PLANNED | M25 (foundry-marketing); positioning EXISTS in foundry-growth/skills/position-project | marketing department owner |
| 47 | `company-os` | `c-level-advisor/skills/company-os/SKILL.md` | GAP | REQ-K410B-007 | operating cadence and objective cascade |
| 48 | `competitive-intel` | `c-level-advisor/skills/competitive-intel/SKILL.md` | GAP | REQ-K410B-021 | competitor tracking |
| 49 | `context-engine` | `c-level-advisor/skills/context-engine/SKILL.md` | GAP | REQ-K410B-002 | company context with staleness |
| 50 | `coo-advisor` | `c-level-advisor/skills/coo-advisor/SKILL.md` | PLANNED | M32 (OKR lint), M33 (process register) | operations leadership |
| 51 | `cpo-advisor` | `c-level-advisor/skills/cpo-advisor/SKILL.md` | EXISTS | foundry-pmo/agents/roadmap-planner.md; foundry-business/agents/evidence-grader.md | PMF claims graded, roadmap outcomes |
| 52 | `cro-advisor` | `c-level-advisor/skills/cro-advisor/SKILL.md` | GAP | REQ-K410B-008 | forecasting and quotas |
| 53 | `cs-onboard` | `c-level-advisor/skills/cs-onboard/SKILL.md` | GAP | REQ-K410B-002 | first-run interview for context |
| 54 | `cto-advisor` | `c-level-advisor/skills/cto-advisor/SKILL.md` | EXISTS | foundry-dev/agents/solution-architect.md; foundry-research/agents/tech-scout.md; foundry-pmo/agents/flow-analyst.md | architecture, technology choice, DORA keys |
| 55 | `culture-architect` | `c-level-advisor/skills/culture-architect/SKILL.md` | DECLINE | values and rituals produce no checkable artefact; out of mission |  |
| 56 | `decision-logger` | `c-level-advisor/skills/decision-logger/SKILL.md` | EXISTS | foundry-business/agents/decision-steward.md; skills/review-decisions; scripts/review-due.mjs | decision log with review dates and superseding |
| 57 | `founder-coach` | `c-level-advisor/skills/founder-coach/SKILL.md` | DECLINE | personal coaching; out of mission |  |
| 58 | `general-counsel-advisor` | `c-level-advisor/skills/general-counsel-advisor/SKILL.md` | DECLINE | legal advice (as row 31) | byte-identical copy of row 31 |
| 59 | `internal-narrative` | `c-level-advisor/skills/internal-narrative/SKILL.md` | GAP | REQ-K410B-024 | one narrative, several audiences |
| 60 | `intl-expansion` | `c-level-advisor/skills/intl-expansion/SKILL.md` | DECLINE | ROADMAP §9 row "Jurisdiction packs beyond IT, EU, UK and US" (beyond planning horizon) | market entry regulation per country |
| 61 | `ma-playbook` | `c-level-advisor/skills/ma-playbook/SKILL.md` | DECLINE | M&A valuation and terms are out of mission; diligence inputs exist (licence-audit, M80 evidence pack) |  |
| 62 | `org-health-diagnostic` | `c-level-advisor/skills/org-health-diagnostic/SKILL.md` | DECLINE | composite traffic-light score from self-reported inputs; evidence-backed alternative is M72 management review (I8) plus grade-evidence | false precision |
| 63 | `scenario-war-room` | `c-level-advisor/skills/scenario-war-room/SKILL.md` | EXISTS | foundry-economics/agents/business-case-analyst.md | scenarios and sensitivity table |
| 64 | `strategic-alignment` | `c-level-advisor/skills/strategic-alignment/SKILL.md` | GAP | REQ-K410B-007 | orphan goals in the cascade |
| 65 | `vpe-advisor` | `c-level-advisor/skills/vpe-advisor/SKILL.md` | EXISTS | foundry-pmo/agents/flow-analyst.md; agents/scrum-facilitator.md | delivery throughput, DORA keys |
| 66 | `vpe-advisor` | `c-level-advisor/vpe-advisor/skills/vpe-advisor/SKILL.md` | EXISTS | foundry-pmo/agents/flow-analyst.md; agents/scrum-facilitator.md | byte-identical copy of row 65 |
| 67 | `boardroom` | `c-level-agents/skills/boardroom/SKILL.md` | GAP | REQ-K410B-003 | deliberation command |
| 68 | `brief` | `c-level-agents/skills/brief/SKILL.md` | GAP | REQ-K410B-003 | question framing before deliberation |
| 69 | `c-level-agents` | `c-level-agents/skills/c-level-agents/SKILL.md` | GAP | REQ-K410B-001 | router skill |
| 70 | `caio-review` | `c-level-agents/skills/caio-review/SKILL.md` | EXISTS | foundry-legal/agents/ai-governance-analyst.md; foundry-ai/agents/llm-evaluator.md | challenge an AI plan (eval set, role) |
| 71 | `cco-review` | `c-level-agents/skills/cco-review/SKILL.md` | GAP | REQ-K410B-012 | challenge a retention plan |
| 72 | `cdo-review` | `c-level-agents/skills/cdo-review/SKILL.md` | EXISTS | foundry-legal/agents/privacy-engineer.md | challenge a data plan |
| 73 | `cfo-review` | `c-level-agents/skills/cfo-review/SKILL.md` | EXISTS | foundry-economics/agents/business-case-analyst.md | challenge a spending plan |
| 74 | `ciso-review` | `c-level-agents/skills/ciso-review/SKILL.md` | EXISTS | foundry-dev/agents/security-architect.md; foundry-legal/agents/privacy-engineer.md | challenge a plan touching customer data or production access |
| 75 | `cmo-review` | `c-level-agents/skills/cmo-review/SKILL.md` | EXISTS | foundry-growth/agents/positioning-strategist.md | challenge positioning and ICP |
| 76 | `cpo-review` | `c-level-agents/skills/cpo-review/SKILL.md` | EXISTS | foundry-business/agents/evidence-grader.md; foundry-pmo/agents/roadmap-planner.md | challenge a PMF claim or roadmap |
| 77 | `cro-review` | `c-level-agents/skills/cro-review/SKILL.md` | GAP | REQ-K410B-008 | challenge a forecast |
| 78 | `cross-eval` | `c-level-agents/skills/cross-eval/SKILL.md` | DECLINE | data egress: sends company memos to other model providers discovered from environment keys; multi-harness work is also deferred (ROADMAP §9, D24) | single-model bias handled by REQ-K410B-003 isolation and grade-evidence |
| 79 | `cto-review` | `c-level-agents/skills/cto-review/SKILL.md` | EXISTS | foundry-dev/agents/solution-architect.md | at least two options, ADR with fitness function |
| 80 | `decide` | `c-level-agents/skills/decide/SKILL.md` | EXISTS | foundry-business/agents/decision-steward.md | log a decision as durable |
| 81 | `execute` | `c-level-agents/skills/execute/SKILL.md` | EXISTS | foundry-pmo/agents/roadmap-planner.md | approved decision to plan.v1 with owners |
| 82 | `founder-mode` | `c-level-agents/skills/founder-mode/SKILL.md` | GAP | REQ-K410B-001 | router skill |
| 83 | `freeze` | `c-level-agents/skills/freeze/SKILL.md` | GAP | REQ-K410B-005 | cooling-off lock |
| 84 | `gc-review` | `c-level-agents/skills/gc-review/SKILL.md` | DECLINE | legal advice (as row 31) | term sheet and MSA review |
| 85 | `office-hours` | `c-level-agents/skills/office-hours/SKILL.md` | DECLINE | generic question script; persona coaching |  |
| 86 | `onboard` | `c-level-agents/skills/onboard/SKILL.md` | GAP | REQ-K410B-002 | context interview |
| 87 | `post-mortem` | `c-level-agents/skills/post-mortem/SKILL.md` | EXISTS | foundry-business/skills/review-decisions | decision scored against its expected result at review date |
| 88 | `vpe-review` | `c-level-agents/skills/vpe-review/SKILL.md` | EXISTS | foundry-pmo/agents/flow-analyst.md | challenge a delivery plan |
| 89 | `channel-economics` | `commercial/skills/channel-economics/SKILL.md` | GAP | REQ-K410B-009 | channel cost to serve |
| 90 | `commercial-forecaster` | `commercial/skills/commercial-forecaster/SKILL.md` | GAP | REQ-K410B-008 | bookings and ARR forecast |
| 91 | `commercial-policy` | `commercial/skills/commercial-policy/SKILL.md` | GAP | REQ-K410B-009 | discount matrix and approvers |
| 92 | `commercial-skills` | `commercial/skills/commercial-skills/SKILL.md` | GAP | REQ-K410B-001 | router skill |
| 93 | `deal-desk` | `commercial/skills/deal-desk/SKILL.md` | GAP | REQ-K410B-009 | deal review and discount approval |
| 94 | `partnerships-architect` | `commercial/skills/partnerships-architect/SKILL.md` | GAP | REQ-K410B-009 | partner terms as data |
| 95 | `pricing-strategist` | `commercial/skills/pricing-strategist/SKILL.md` | GAP | REQ-K410B-010 | pricing model choice and willingness to pay |
| 96 | `rfp-responder` | `commercial/skills/rfp-responder/SKILL.md` | GAP | REQ-K410B-011 | RFP and questionnaire answering |
| 97 | `ai-act-readiness` | `compliance-os/skills/ai-act-readiness/SKILL.md` | EXISTS | foundry-legal/packs/eu.json (9 eu-aiact-* controls); skills/compliance-scan; agents/ai-governance-analyst.md | dates as data are PLANNED in M60 |
| 98 | `aims-audit` | `compliance-os/skills/aims-audit/SKILL.md` | PLANNED | M60 (ISO/IEC 42001 pack); M72 internal audit (I7) |  |
| 99 | `compliance-os` | `compliance-os/skills/compliance-os/SKILL.md` | PLANNED | M71 catalogue, M72 one IMS with mapsTo reuse | mock audit part declined: ROADMAP §9 "Acting as, or replacing, the auditor" |
| 100 | `compliance-readiness` | `compliance-os/skills/compliance-readiness/SKILL.md` | PLANNED | M72 audit-programme.json (I7); M80 readiness | annual audit calendar |
| 101 | `fda-qsr-audit-prep` | `compliance-os/skills/fda-qsr-audit-prep/SKILL.md` | DECLINE | ROADMAP §9 row "Sector-specific standards: medical-device software ... medical-device quality systems" | visibility via REQ-K410B-028 |
| 102 | `gdpr-audit-prep` | `compliance-os/skills/gdpr-audit-prep/SKILL.md` | EXISTS | foundry-legal/skills/privacy-review; skills/compliance-scan; eu.json eu-gdpr-* controls |  |
| 103 | `iso13485-audit-prep` | `compliance-os/skills/iso13485-audit-prep/SKILL.md` | DECLINE | ROADMAP §9 sector-specific row (medical-device quality systems) | visibility via REQ-K410B-028 |
| 104 | `iso27001-audit-prep` | `compliance-os/skills/iso27001-audit-prep/SKILL.md` | PLANNED | M56 (27001 family), M80 (readiness set) |  |
| 105 | `soc2-audit-prep` | `compliance-os/skills/soc2-audit-prep/SKILL.md` | PLANNED | M57 (SOC 2 TSC), M80 |  |
| 106 | `business-investment-advisor` | `finance/business-investment-advisor/skills/business-investment-advisor/SKILL.md` | EXISTS | foundry-economics/agents/business-case-analyst.md; skills/tco-model | NPV, IRR, payback, build vs buy |
| 107 | `month-end-close` | `finance/month-end-close/skills/month-end-close/SKILL.md` | PLANNED | M18 (period lock, dated reconciliations), M23 (accruals, cut-off), M76 F22 | byte-identical copy of row 110 |
| 108 | `finance-skills` | `finance/skills/finance-skills/SKILL.md` | GAP | REQ-K410B-001 | router skill |
| 109 | `financial-analyst` | `finance/skills/financial-analyst/SKILL.md` | EXISTS | foundry-economics/agents/business-case-analyst.md; skills/budget-tracking | valuation, variance |
| 110 | `month-end-close` | `finance/skills/month-end-close/SKILL.md` | PLANNED | M18, M23, M76 F22 | period close |
| 111 | `passive-deal-screener` | `finance/skills/passive-deal-screener/SKILL.md` | DECLINE | investment screening for a limited partner; out of mission |  |
| 112 | `saas-metrics-coach` | `finance/skills/saas-metrics-coach/SKILL.md` | GAP | REQ-K410B-008 | metrics computed from raw exports through REQ-K410B-006 |
| 113 | `stock-analysis` | `finance/skills/stock-analysis/SKILL.md` | DECLINE | securities valuation; out of mission |  |
| 114 | `loop-library` | `loop-library/SKILL.md` | EXISTS | foundry-ai/agents/agent-architect.md | loop termination, budgets, idempotency |
| 115 | `design-system` | `markdown-html/skills/design-system/SKILL.md` | GAP | REQ-K410B-030 | brand settings for the renderer |
| 116 | `markdown-html-orchestrator` | `markdown-html/skills/markdown-html-orchestrator/SKILL.md` | GAP | REQ-K410B-030 | router into renderers |
| 117 | `md-document` | `markdown-html/skills/md-document/SKILL.md` | GAP | REQ-K410B-030 | long document page |
| 118 | `md-review` | `markdown-html/skills/md-review/SKILL.md` | GAP | REQ-K410B-030 | review page |
| 119 | `md-slides` | `markdown-html/skills/md-slides/SKILL.md` | GAP | REQ-K410B-030 | slides |
| 120 | `ab-test-setup` | `marketing-skill/skills/ab-test-setup/SKILL.md` | GAP | REQ-K410B-014 | test sizing and stop rule |
| 121 | `ad-creative` | `marketing-skill/skills/ad-creative/SKILL.md` | GAP | REQ-K410B-020 | ad copy limits as dated data |
| 122 | `aeo` | `marketing-skill/skills/aeo/SKILL.md` | DECLINE | no published, verifiable ranking mechanism for answer engines; checkable parts (crawlability, structured data) are in REQ-K410B-017 |  |
| 123 | `ai-decision-authority` | `marketing-skill/skills/ai-decision-authority/SKILL.md` | EXISTS | foundry-core/hooks/connector-gate.mjs; data/outward-tools.json; foundry-business/hooks/action-ledger.mjs | enforced, not advised (M17 shipped) |
| 124 | `analytics-tracking` | `marketing-skill/skills/analytics-tracking/SKILL.md` | GAP | REQ-K410B-016 | tracking plan |
| 125 | `app-store-optimization` | `marketing-skill/skills/app-store-optimization/SKILL.md` | PLANNED | M54 (store metadata limits, CJK byte-vs-character fixture) |  |
| 126 | `brand-guidelines` | `marketing-skill/skills/brand-guidelines/SKILL.md` | GAP | REQ-K410B-018 | brand terms checked on outbound copy |
| 127 | `business-name-fit` | `marketing-skill/skills/business-name-fit/SKILL.md` | EXISTS | foundry-growth/agents/positioning-strategist.md | name checks verified at runtime against registries |
| 128 | `campaign-analytics` | `marketing-skill/skills/campaign-analytics/SKILL.md` | GAP | REQ-K410B-015 | ROAS, CPA, attribution |
| 129 | `churn-prevention` | `marketing-skill/skills/churn-prevention/SKILL.md` | GAP | REQ-K410B-012 | cancel flow and dunning; cancel-flow patterns also feed REQ-K410B-019 |
| 130 | `cinematic-shot-prompting` | `marketing-skill/skills/cinematic-shot-prompting/SKILL.md` | DECLINE | prompting for AI video generators; out of mission |  |
| 131 | `cold-email` | `marketing-skill/skills/cold-email/SKILL.md` | PLANNED | M25 consent basis per EU segment; ePrivacy Art. 13 control via M30; sends are Tier 2 (M17) |  |
| 132 | `competitor-alternatives` | `marketing-skill/skills/competitor-alternatives/SKILL.md` | GAP | REQ-K410B-021 | comparison pages need a dated competitor evidence register |
| 133 | `content-creator` | `marketing-skill/skills/content-creator/SKILL.md` | DECLINE | deprecated alias in the source itself |  |
| 134 | `content-humanizer` | `marketing-skill/skills/content-humanizer/SKILL.md` | DECLINE | purpose is removing the markers of model-written text; Foundry does not optimise copy to hide model authorship | disclosure duties flagged, not ruled (eu-aiact-transparency-users) |
| 135 | `content-production` | `marketing-skill/skills/content-production/SKILL.md` | EXISTS | foundry-growth/skills/build-audience; foundry-research/agents/technical-writer.md | SEO lint on built pages PLANNED in M25 |
| 136 | `content-strategy` | `marketing-skill/skills/content-strategy/SKILL.md` | EXISTS | foundry-growth/skills/build-audience | editorial backlog from real artefacts |
| 137 | `copy-editing` | `marketing-skill/skills/copy-editing/SKILL.md` | GAP | REQ-K410B-018 | editing pass becomes a gate |
| 138 | `copywriting` | `marketing-skill/skills/copywriting/SKILL.md` | DECLINE | prose generation is a native model capability; the value Foundry adds is the gate (REQ-K410B-018) and the messaging hierarchy (position-project) |  |
| 139 | `email-sequence` | `marketing-skill/skills/email-sequence/SKILL.md` | PLANNED | M25 consent basis per segment; soft opt-in objection right (C-24) |  |
| 140 | `form-cro` | `marketing-skill/skills/form-cro/SKILL.md` | EXISTS | foundry-dev/skills/ux-review; agents/ux-architect.md | form design and abandonment |
| 141 | `free-tool-strategy` | `marketing-skill/skills/free-tool-strategy/SKILL.md` | DECLINE | traffic and lead estimates with no evidence source; ROI on given inputs exists in business-case-analyst |  |
| 142 | `launch-strategy` | `marketing-skill/skills/launch-strategy/SKILL.md` | EXISTS | foundry-growth/skills/plan-launch |  |
| 143 | `local-seo-manager` | `marketing-skill/skills/local-seo-manager/SKILL.md` | GAP | REQ-K410B-017 | name, address, phone consistency on built pages |
| 144 | `marketing-context` | `marketing-skill/skills/marketing-context/SKILL.md` | GAP | REQ-K410B-002 | shared marketing context |
| 145 | `marketing-demand-acquisition` | `marketing-skill/skills/marketing-demand-acquisition/SKILL.md` | GAP | REQ-K410B-015 | blended budget and channel performance |
| 146 | `marketing-ideas` | `marketing-skill/skills/marketing-ideas/SKILL.md` | DECLINE | idea list with no artefact or check |  |
| 147 | `marketing-ops` | `marketing-skill/skills/marketing-ops/SKILL.md` | GAP | REQ-K410B-001 | router skill |
| 148 | `marketing-psychology` | `marketing-skill/skills/marketing-psychology/SKILL.md` | DECLINE | persuasion-technique catalogue; Foundry's contribution is the tripwire REQ-K410B-019 |  |
| 149 | `marketing-skills` | `marketing-skill/skills/marketing-skills/SKILL.md` | GAP | REQ-K410B-001 | router skill |
| 150 | `marketing-strategy-pmm` | `marketing-skill/skills/marketing-strategy-pmm/SKILL.md` | EXISTS | foundry-growth/skills/position-project | positioning, ICP, alternatives |
| 151 | `onboarding-cro` | `marketing-skill/skills/onboarding-cro/SKILL.md` | EXISTS | foundry-dev/skills/ux-review; foundry-data/agents/data-analyst.md | activation drop-off |
| 152 | `page-cro` | `marketing-skill/skills/page-cro/SKILL.md` | EXISTS | foundry-dev/skills/ux-review |  |
| 153 | `paid-ads` | `marketing-skill/skills/paid-ads/SKILL.md` | GAP | REQ-K410B-015 | paid campaign performance from exports |
| 154 | `paywall-upgrade-cro` | `marketing-skill/skills/paywall-upgrade-cro/SKILL.md` | EXISTS | foundry-dev/skills/ux-review | paywall patterns also screened by REQ-K410B-019 |
| 155 | `popup-cro` | `marketing-skill/skills/popup-cro/SKILL.md` | GAP | REQ-K410B-019 | interruption and consent patterns |
| 156 | `pricing-strategy` | `marketing-skill/skills/pricing-strategy/SKILL.md` | GAP | REQ-K410B-010 | tiers and value metric |
| 157 | `programmatic-seo` | `marketing-skill/skills/programmatic-seo/SKILL.md` | GAP | REQ-K410B-017 | templated pages |
| 158 | `prompt-engineer-toolkit` | `marketing-skill/skills/prompt-engineer-toolkit/SKILL.md` | EXISTS | foundry-ai/agents/prompt-engineer.md; skills/harden-prompt | eval diff before a prompt ships |
| 159 | `referral-program` | `marketing-skill/skills/referral-program/SKILL.md` | EXISTS | foundry-economics/agents/business-case-analyst.md | payout and ROI on given inputs |
| 160 | `schema-markup` | `marketing-skill/skills/schema-markup/SKILL.md` | GAP | REQ-K410B-017 | JSON-LD parse validity |
| 161 | `seo-audit` | `marketing-skill/skills/seo-audit/SKILL.md` | PLANNED | M25 SEO lint on built HTML |  |
| 162 | `signup-flow-cro` | `marketing-skill/skills/signup-flow-cro/SKILL.md` | EXISTS | foundry-dev/skills/ux-review |  |
| 163 | `site-architecture` | `marketing-skill/skills/site-architecture/SKILL.md` | GAP | REQ-K410B-017 | orphan pages, link depth |
| 164 | `social-content` | `marketing-skill/skills/social-content/SKILL.md` | PLANNED | M26 content-calendar checks, per-channel limits from config |  |
| 165 | `social-media-analyzer` | `marketing-skill/skills/social-media-analyzer/SKILL.md` | GAP | REQ-K410B-015 | engagement computed from exports |
| 166 | `social-media-manager` | `marketing-skill/skills/social-media-manager/SKILL.md` | PLANNED | M26 |  |
| 167 | `source-audit` | `marketing-skill/skills/source-audit/SKILL.md` | EXISTS | foundry-research/agents/evidence-verifier.md | draft-wide batch mode added by REQ-K410B-018 |
| 168 | `webinar-marketing` | `marketing-skill/skills/webinar-marketing/SKILL.md` | GAP | REQ-K410B-015 | event funnel stages |
| 169 | `x-twitter-growth` | `marketing-skill/skills/x-twitter-growth/SKILL.md` | EXISTS | foundry-growth/skills/build-audience | channel matching and signal metric |
| 170 | `youtube-full` | `marketing-skill/skills/youtube-full/SKILL.md` | DECLINE | needs third-party download tools outside the zero-dependency rule, and the platform terms were not reviewed; any platform read belongs in the M70 connector catalogue |  |
| 171 | `video-content-strategist` | `marketing-skill/video-content-strategist/skills/video-content-strategist/SKILL.md` | DECLINE | video production is out of mission | captions on published video are covered by foundry-dev/skills/audit-accessibility |
| 172 | `landing` | `marketing/landing/skills/landing/SKILL.md` | DECLINE | generates a stack-specific animated page; positioning and front-end engineering exist elsewhere |  |
| 173 | `linkedin-analytics` | `marketing/linkedin/skills/linkedin-analytics/SKILL.md` | GAP | REQ-K410B-015 | post performance from exports |
| 174 | `linkedin-content` | `marketing/linkedin/skills/linkedin-content/SKILL.md` | PLANNED | M26 |  |
| 175 | `linkedin-engagement` | `marketing/linkedin/skills/linkedin-engagement/SKILL.md` | DECLINE | relies on an observed, unpublished platform limit for outreach volume; outreach is governed by consent (M25) and Tier 2 (M17) |  |
| 176 | `linkedin-profile` | `marketing/linkedin/skills/linkedin-profile/SKILL.md` | EXISTS | foundry-growth/skills/audit-personal-brand |  |
| 177 | `linkedin-skills` | `marketing/linkedin/skills/linkedin-skills/SKILL.md` | GAP | REQ-K410B-001 | router skill |
| 178 | `linkedin-strategy` | `marketing/linkedin/skills/linkedin-strategy/SKILL.md` | EXISTS | foundry-growth/skills/build-audience |  |
| 179 | `agile-product-owner` | `product-team/agile-product-owner/skills/agile-product-owner/SKILL.md` | EXISTS | foundry-pmo/skills/write-requirements; skills/groom-backlog |  |
| 180 | `apple-hig-expert` | `product-team/apple-hig-expert/skills/apple-hig-expert/SKILL.md` | DECLINE | vendor design guidance changes per OS release; its falsifiable parts (contrast, target size) are in audit-accessibility and ux-review |  |
| 181 | `code-to-prd` | `product-team/code-to-prd/skills/code-to-prd/SKILL.md` | GAP | REQ-K410B-023 | as-built inventory from code |
| 182 | `design-qa` | `product-team/design-qa/skills/design-qa/SKILL.md` | EXISTS | foundry-dev/skills/ux-review; skills/audit-accessibility; skills/design-tokens | byte-identical copy of row 185 |
| 183 | `research-summarizer` | `product-team/research-summarizer/skills/research-summarizer/SKILL.md` | EXISTS | foundry-research/agents/domain-researcher.md; agents/evidence-verifier.md |  |
| 184 | `competitive-teardown` | `product-team/skills/competitive-teardown/SKILL.md` | GAP | REQ-K410B-021 | teardown needs dated evidence rows |
| 185 | `design-qa` | `product-team/skills/design-qa/SKILL.md` | EXISTS | foundry-dev/skills/ux-review; skills/audit-accessibility; skills/design-tokens |  |
| 186 | `experiment-designer` | `product-team/skills/experiment-designer/SKILL.md` | GAP | REQ-K410B-014 | experiment design and readout |
| 187 | `landing-page-generator` | `product-team/skills/landing-page-generator/SKILL.md` | DECLINE | stack scaffold for one framework; stack checks for React and Next.js are PLANNED in M45 |  |
| 188 | `product-analytics` | `product-team/skills/product-analytics/SKILL.md` | GAP | REQ-K410B-006 | KPI definitions |
| 189 | `product-discovery` | `product-team/skills/product-discovery/SKILL.md` | EXISTS | foundry-business/skills/grade-evidence; foundry-research/skills/research-domain | assumptions graded A to E |
| 190 | `product-manager-toolkit` | `product-team/skills/product-manager-toolkit/SKILL.md` | EXISTS | foundry-pmo/skills/groom-backlog; skills/write-requirements | value density ordering, PRD as requirement.v1 |
| 191 | `product-skills` | `product-team/skills/product-skills/SKILL.md` | GAP | REQ-K410B-001 | router skill |
| 192 | `product-strategist` | `product-team/skills/product-strategist/SKILL.md` | GAP | REQ-K410B-007 | cascaded OKRs |
| 193 | `roadmap-communicator` | `product-team/skills/roadmap-communicator/SKILL.md` | EXISTS | foundry-oss/agents/release-communicator.md; foundry-pmo/skills/status-report |  |
| 194 | `saas-scaffolder` | `product-team/skills/saas-scaffolder/SKILL.md` | DECLINE | stack scaffold with named vendors; out of this slice's mission |  |
| 195 | `spec-to-repo` | `product-team/skills/spec-to-repo/SKILL.md` | EXISTS | foundry-core/workflows/feature-delivery.js; foundry-oss/skills/bootstrap-oss | spec to waves; new repository bootstrap |
| 196 | `ui-design-system` | `product-team/skills/ui-design-system/SKILL.md` | EXISTS | foundry-dev/skills/design-tokens |  |
| 197 | `ux-researcher-designer` | `product-team/skills/ux-researcher-designer/SKILL.md` | GAP | REQ-K410B-022 | research plan and synthesis |
| 198 | `andreessen` | `productivity/andreessen/skills/andreessen/SKILL.md` | DECLINE | persona verdict; counter-argument-first review is REQ-K410B-004 |  |
| 199 | `capture` | `productivity/capture/skills/capture/SKILL.md` | DECLINE | personal productivity; out of mission |  |
| 200 | `deep-work` | `productivity/deep-work/skills/deep-work/SKILL.md` | DECLINE | personal productivity; out of mission |  |
| 201 | `inbox-setup` | `productivity/email/skills/inbox-setup/SKILL.md` | DECLINE | reads a personal mailbox; personal productivity is out of mission |  |
| 202 | `inbox-triage` | `productivity/email/skills/inbox-triage/SKILL.md` | DECLINE | reads a personal mailbox; personal productivity is out of mission | sends would be Tier 2 under M17 anyway |
| 203 | `fable-goal` | `productivity/fable-goal/skills/fable-goal/SKILL.md` | DECLINE | writes a prompt for another tool's goal mode; out of mission |  |
| 204 | `session-handoff` | `productivity/handoff/skills/session-handoff/SKILL.md` | EXISTS | foundry-core/skills/handoff |  |
| 205 | `meetings` | `productivity/meetings/skills/meetings/SKILL.md` | DECLINE | personal meeting economics; team ceremonies exist in scrum-facilitator |  |
| 206 | `monetize` | `productivity/monetize/SKILL.md` | DECLINE | personal income advice; out of mission |  |
| 207 | `reflect` | `productivity/reflect/skills/reflect/SKILL.md` | EXISTS | foundry-pmo/agents/delivery-reporter.md | progress against plan.v1 |
| 208 | `roast` | `productivity/roast/skills/roast/SKILL.md` | DECLINE | persona panel verdict; the evidence-backed version is REQ-K410B-004 |  |
| 209 | `swedish-mentor` | `productivity/swedish-mentor/SKILL.md` | DECLINE | language learning; out of mission |  |
| 210 | `weekly-review` | `productivity/weekly-review/skills/weekly-review/SKILL.md` | DECLINE | personal weekly review; the business weekly review is foundry-business/skills/review-decisions |  |
| 211 | `atlassian-admin` | `project-management/skills/atlassian-admin/SKILL.md` | GAP | REQ-K410B-027 | permission audit is an access review |
| 212 | `atlassian-templates` | `project-management/skills/atlassian-templates/SKILL.md` | EXISTS | foundry-pmo/skills/jira-setup | Confluence blueprints not covered; low value |
| 213 | `confluence-expert` | `project-management/skills/confluence-expert/SKILL.md` | EXISTS | foundry-research/agents/docs-architect.md | information architecture and ownership on any toolchain |
| 214 | `jira-expert` | `project-management/skills/jira-expert/SKILL.md` | EXISTS | foundry-pmo/skills/jira-setup; agents/tracker-operator.md | JQL, workflows, fields |
| 215 | `meeting-analyzer` | `project-management/skills/meeting-analyzer/SKILL.md` | DECLINE | measures individual participants' behaviour from transcripts; Foundry refuses per-person metrics (groom-backlog, "Evaluating individuals") | other participants did not consent |
| 216 | `pm-skills` | `project-management/skills/pm-skills/SKILL.md` | GAP | REQ-K410B-001 | router skill |
| 217 | `scrum-master` | `project-management/skills/scrum-master/SKILL.md` | EXISTS | foundry-pmo/agents/flow-analyst.md; skills/run-retrospective; agents/scrum-facilitator.md | Monte Carlo from throughput |
| 218 | `senior-pm` | `project-management/skills/senior-pm/SKILL.md` | EXISTS | foundry-pmo/agents/roadmap-planner.md; skills/status-report; agents/risk-manager.md |  |
| 219 | `team-communications` | `project-management/skills/team-communications/SKILL.md` | EXISTS | foundry-pmo/skills/status-report; foundry-quality/skills/postmortem |  |
| 220 | `access-lifecycle` | `ra-qm-team/access-lifecycle/skills/access-lifecycle/SKILL.md` | GAP | REQ-K410B-027 | byte-identical copy of row 228 |
| 221 | `cmmc-readiness` | `ra-qm-team/cmmc-readiness/skills/cmmc-readiness/SKILL.md` | GAP | REQ-K410B-028 | byte-identical copy of row 231 |
| 222 | `eu-ai-act-specialist` | `ra-qm-team/compliance-team-eu-ai-act/skills/eu-ai-act-specialist/SKILL.md` | EXISTS | foundry-legal/packs/eu.json eu-aiact-*; agents/ai-governance-analyst.md | byte-identical copy of row 234 |
| 223 | `iso42001-specialist` | `ra-qm-team/compliance-team-iso42001/skills/iso42001-specialist/SKILL.md` | PLANNED | M60 | byte-identical copy of row 239 |
| 224 | `cra-readiness` | `ra-qm-team/cra-readiness/skills/cra-readiness/SKILL.md` | GAP | REQ-K410B-025 | byte-identical copy of row 232 |
| 225 | `dora-readiness` | `ra-qm-team/dora-readiness/skills/dora-readiness/SKILL.md` | GAP | REQ-K410B-025 | byte-identical copy of row 233 |
| 226 | `medical-device-software` | `ra-qm-team/medical-device-software/skills/medical-device-software/SKILL.md` | DECLINE | ROADMAP §9 sector-specific row (medical-device software) | byte-identical copy of row 241 |
| 227 | `nis2-readiness` | `ra-qm-team/nis2-readiness/skills/nis2-readiness/SKILL.md` | PLANNED | M39 check A6 (NIS2 Art. 23(4) clock), M62 re-read | byte-identical copy of row 242 |
| 228 | `access-lifecycle` | `ra-qm-team/skills/access-lifecycle/SKILL.md` | GAP | REQ-K410B-027 | review campaigns and orphan accounts beyond M75 F21 |
| 229 | `agent-decision-receipts` | `ra-qm-team/skills/agent-decision-receipts/SKILL.md` | GAP | REQ-K410B-026 | tamper evidence for the action ledger |
| 230 | `capa-officer` | `ra-qm-team/skills/capa-officer/SKILL.md` | PLANNED | M72 I9 (nonconformity with root cause and effectiveness-check date) |  |
| 231 | `cmmc-readiness` | `ra-qm-team/skills/cmmc-readiness/SKILL.md` | GAP | REQ-K410B-028 | scheme not in the M71 seed |
| 232 | `cra-readiness` | `ra-qm-team/skills/cra-readiness/SKILL.md` | GAP | REQ-K410B-025 | CRA Art. 14 clock not in M39's three regimes |
| 233 | `dora-readiness` | `ra-qm-team/skills/dora-readiness/SKILL.md` | GAP | REQ-K410B-025 | DORA incident clock not in M39; register fields are M29 |
| 234 | `eu-ai-act-specialist` | `ra-qm-team/skills/eu-ai-act-specialist/SKILL.md` | EXISTS | foundry-legal/packs/eu.json eu-aiact-*; agents/ai-governance-analyst.md | risk-class ruling deliberately left to a human |
| 235 | `fda-consultant-specialist` | `ra-qm-team/skills/fda-consultant-specialist/SKILL.md` | DECLINE | ROADMAP §9 sector-specific row | visibility via REQ-K410B-028 |
| 236 | `gdpr-dsgvo-expert` | `ra-qm-team/skills/gdpr-dsgvo-expert/SKILL.md` | EXISTS | foundry-legal/skills/privacy-review; agents/privacy-engineer.md | subject-request clock added by REQ-K410B-025 |
| 237 | `information-security-manager-iso27001` | `ra-qm-team/skills/information-security-manager-iso27001/SKILL.md` | PLANNED | M56 |  |
| 238 | `isms-audit-expert` | `ra-qm-team/skills/isms-audit-expert/SKILL.md` | PLANNED | M72 I7, M80 SoA |  |
| 239 | `iso42001-specialist` | `ra-qm-team/skills/iso42001-specialist/SKILL.md` | PLANNED | M60 |  |
| 240 | `mdr-745-specialist` | `ra-qm-team/skills/mdr-745-specialist/SKILL.md` | DECLINE | ROADMAP §9 sector-specific row | visibility via REQ-K410B-028 |
| 241 | `medical-device-software` | `ra-qm-team/skills/medical-device-software/SKILL.md` | DECLINE | ROADMAP §9 sector-specific row (medical-device software) | visibility via REQ-K410B-028 |
| 242 | `nis2-readiness` | `ra-qm-team/skills/nis2-readiness/SKILL.md` | PLANNED | M39 A6, M62 |  |
| 243 | `qms-audit-expert` | `ra-qm-team/skills/qms-audit-expert/SKILL.md` | DECLINE | ROADMAP §9 sector-specific row (medical-device quality systems) | internal audit mechanics for any mss are PLANNED in M72 I7 |
| 244 | `quality-documentation-manager` | `ra-qm-team/skills/quality-documentation-manager/SKILL.md` | PLANNED | M72 I5 (documented information and its control) | e-signature regulation part falls under the §9 sector row |
| 245 | `quality-manager-qmr` | `ra-qm-team/skills/quality-manager-qmr/SKILL.md` | PLANNED | M72 I8 (management review), M58 |  |
| 246 | `quality-manager-qms-iso13485` | `ra-qm-team/skills/quality-manager-qms-iso13485/SKILL.md` | DECLINE | ROADMAP §9 sector-specific row |  |
| 247 | `ra-qm-skills` | `ra-qm-team/skills/ra-qm-skills/SKILL.md` | GAP | REQ-K410B-001 | router skill |
| 248 | `regulatory-affairs-head` | `ra-qm-team/skills/regulatory-affairs-head/SKILL.md` | DECLINE | ROADMAP §9 sector-specific row |  |
| 249 | `risk-management-specialist` | `ra-qm-team/skills/risk-management-specialist/SKILL.md` | DECLINE | ROADMAP §9 sector-specific row (device risk management); generic risk register EXISTS in foundry-pmo/agents/risk-manager.md |  |
| 250 | `soc2-compliance` | `ra-qm-team/skills/soc2-compliance/SKILL.md` | PLANNED | M57, M80 |  |
| 251 | `clinical-research` | `research-ops/skills/clinical-research/SKILL.md` | DECLINE | clinical study design; out of mission |  |
| 252 | `interview-mapper` | `research-ops/skills/interview-mapper/SKILL.md` | GAP | REQ-K410B-022 | verbatim-grounded coding |
| 253 | `market-research` | `research-ops/skills/market-research/SKILL.md` | EXISTS | foundry-business/skills/grade-evidence; foundry-economics/skills/business-plan | sizing arithmetic only from graded inputs |
| 254 | `product-research` | `research-ops/skills/product-research/SKILL.md` | GAP | REQ-K410B-022 | method and participant count |
| 255 | `research-finance` | `research-ops/skills/research-finance/SKILL.md` | EXISTS | foundry-economics/agents/funding-analyst.md; skills/budget-tracking | capitalise vs expense is an accounting-policy pointer (M18) |
| 256 | `research-ops-skills` | `research-ops/skills/research-ops-skills/SKILL.md` | GAP | REQ-K410B-001 | router skill |
| 257 | `deepread` | `research/deepread/SKILL.md` | DECLINE | personal learning; out of mission |  |
| 258 | `dossier` | `research/dossier/skills/dossier/SKILL.md` | DECLINE | profiles named private individuals, including personal vetting; company-claim checks exist in evidence-verifier |  |
| 259 | `grants` | `research/grants/skills/grants/SKILL.md` | EXISTS | foundry-economics/agents/funding-analyst.md; foundry-growth/skills/prepare-fundraise | programme facts verified live, never from memory |
| 260 | `litreview` | `research/litreview/skills/litreview/SKILL.md` | GAP | REQ-K410B-031 | systematic review protocol |
| 261 | `meta-research` | `research/meta-research/skills/meta-research/SKILL.md` | EXISTS | foundry-research/skills/research-domain; agents/evidence-verifier.md | several angles, source tiers, contradiction rules |
| 262 | `notebooklm` | `research/notebooklm/skills/notebooklm/SKILL.md` | DECLINE | drives a third-party web UI through browser automation behind a login; out of mission |  |
| 263 | `patent` | `research/patent/skills/patent/SKILL.md` | DECLINE | freedom-to-operate is legal interpretation; licence-analyst excludes infringement opinions |  |
| 264 | `pulse` | `research/pulse/skills/pulse/SKILL.md` | DECLINE | public-post sentiment is opinion-grade evidence (D on the grade-evidence scale); claims route through grade-evidence instead |  |
| 265 | `research` | `research/research/skills/research/SKILL.md` | GAP | REQ-K410B-001 | router skill |
| 266 | `syllabus` | `research/syllabus/skills/syllabus/SKILL.md` | DECLINE | education support; out of mission |  |
| 267 | `video-animatic` | `video/skills/video-animatic/SKILL.md` | DECLINE | media production toolchain; out of mission |  |
| 268 | `video-beat-board` | `video/skills/video-beat-board/SKILL.md` | DECLINE | media production; out of mission |  |
| 269 | `video-conform` | `video/skills/video-conform/SKILL.md` | DECLINE | media production; out of mission | captions covered by audit-accessibility for published pages |
| 270 | `video-director` | `video/skills/video-director/SKILL.md` | DECLINE | media production; out of mission |  |
