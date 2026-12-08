# Parity requirements register (revision 2e, 2026-12-08)

Status: **skeleton, being filled**. This file is written by the roadmap revision "2e"
(`ROADMAP.md` §11). It lists every requirement id raised on 2026-12-08 by the parity analyses,
the competitor analysis, the measurement benchmark and the external review, deduplicated into
clusters, each with its home in `ROADMAP.md`.

## Rows (cluster and home being assigned)

| Id | Title | Source file | Priority | Cluster | Home |
|---|---|---|---|---|---|
| REQ-SP-001 | Normative texts no longer declare a superpowers dependency | superpowers.md | P0 | TBD | TBD |
| REQ-SP-002 | No asset invokes a `superpowers:` skill | superpowers.md | P0 | TBD | TBD |
| REQ-SP-003 | Fallback files are retired once owned skills exist | superpowers.md | P0 | TBD | TBD |
| REQ-SP-004 | Outcome-eval arms measure Foundry without superpowers | superpowers.md | P0 | TBD | TBD |
| REQ-SP-005 | Coexistence with an installed superpowers is detected and configurable | superpowers.md | P0 | TBD | TBD |
| REQ-SP-006 | Bilingual site, README and NOTICE describe Foundry as self-contained | superpowers.md | P0 | TBD | TBD |
| REQ-SP-010 | Discipline routing is injected, budgeted and measured | superpowers.md | P0 | TBD | TBD |
| REQ-SP-011 | A change needing design cannot reach code before an approved design record | superpowers.md | P1 | TBD | TBD |
| REQ-SP-012 | Plans are a validated contract (`plan.v2`) with task interfaces and test steps | superpowers.md | P1 | TBD | TBD |
| REQ-SP-013 | Plan execution keeps a machine ledger that survives compaction | superpowers.md | P1 | TBD | TBD |
| REQ-SP-014 | Test-first evidence is checked by a gate, per project | superpowers.md | P0 | TBD | TBD |
| REQ-SP-015 | The completion gate is fresh, configurable and covers subagents | superpowers.md | P1 | TBD | TBD |
| REQ-SP-016 | Debugging sessions record hypotheses and stop after N failed fixes | superpowers.md | P1 | TBD | TBD |
| REQ-SP-017 | A general spec-and-quality reviewer works from a range-guarded review package | superpowers.md | P1 | TBD | TBD |
| REQ-SP-018 | Every review finding gets a recorded disposition | superpowers.md | P1 | TBD | TBD |
| REQ-SP-019 | Fix loops are capped, escalate by model tier, and end in recorded adjudication | superpowers.md | P1 | TBD | TBD |
| REQ-SP-020 | A plan executor runs tasks with per-task review and deterministic stop conditions | superpowers.md | P1 | TBD | TBD |
| REQ-SP-021 | Parallel fan-out is refused when declared file sets overlap | superpowers.md | P2 | TBD | TBD |
| REQ-SP-022 | Worktree creation records isolation proof and a baseline test run | superpowers.md | P2 | TBD | TBD |
| REQ-SP-023 | Finishing a branch is a fixed, evidence-gated decision | superpowers.md | P1 | TBD | TBD |
| REQ-SP-024 | Discipline assets ship with behavioural pressure tests | superpowers.md | P1 | TBD | TBD |
| REQ-SP-025 | Rationalisations are a data file used by assets and by gates | superpowers.md | P1 | TBD | TBD |
| REQ-SP-026 | Session diagnosis with cited evidence and redaction | superpowers.md | P2 | TBD | TBD |
| REQ-SP-027 | Discipline settings live in `.foundry/config.json` with profiles | superpowers.md | P0 | TBD | TBD |
| REQ-SP-028 | Rulings made on the human's behalf reach the human and memory | superpowers.md | P1 | TBD | TBD |
| REQ-SP-029 | Visual companion for design decisions | superpowers.md | P2 | TBD | TBD |
| REQ-SP-030 | Optional transcript recall without runtime dependencies | superpowers.md | P2 | TBD | TBD |
| REQ-SP-031 | Discipline assets are harness-neutral in wording | superpowers.md | P2 | TBD | TBD |
| REQ-SP-032 | Test-quality checks (mirror assertions, mock assertions) | superpowers.md | P2 | TBD | TBD |
| REQ-SP-033 | Contribution policy for agent-authored PRs to Foundry | superpowers.md | P2 | TBD | TBD |
| REQ-SP-034 | Published limits name what the disciplines cannot enforce | superpowers.md | P0 | TBD | TBD |
| REQ-ECCA-001 | Language review packs on one review engine | ecc-agents-commands-rules.md | P1 | TBD | TBD |
| REQ-ECCA-002 | Bounded, stack-aware build and type-error repair | ecc-agents-commands-rules.md | P1 | TBD | TBD |
| REQ-ECCA-003 | Multi-dimension diff review with dedup and adversarial verification | ecc-agents-commands-rules.md | P0 | TBD | TBD |
| REQ-ECCA-004 | Gated lifecycle playbooks: plan, test-first, change, fix, refine, finish | ecc-agents-commands-rules.md | P0 | TBD | TBD |
| REQ-ECCA-015 | Brownfield comprehension: behaviour specs and codemaps | ecc-agents-commands-rules.md | P1 | TBD | TBD |
| REQ-ECCA-005 | Deterministic stack detection that drives selection and verification | ecc-agents-commands-rules.md | P1 | TBD | TBD |
| REQ-ECCA-006 | Installable, path-scoped rule packs with collision and drift checks | ecc-agents-commands-rules.md | P1 | TBD | TBD |
| REQ-ECCA-007 | Every mechanisable rule becomes an enforced, tested check | ecc-agents-commands-rules.md | P0 | TBD | TBD |
| REQ-ECCA-017 | Work modes enforced by tool policy | ecc-agents-commands-rules.md | P2 | TBD | TBD |
| REQ-ECCA-008 | Skills are the command layer; a generated, collision-checked command index | ecc-agents-commands-rules.md | P2 | TBD | TBD |
| REQ-ECCA-009 | Agent declaration audit: tools, triggers and harness changes | ecc-agents-commands-rules.md | P1 | TBD | TBD |
| REQ-ECCA-010 | Delegation completion contract, enforced | ecc-agents-commands-rules.md | P1 | TBD | TBD |
| REQ-ECCA-011 | Bounded autonomous loops with a scored evaluator | ecc-agents-commands-rules.md | P2 | TBD | TBD |
| REQ-ECCA-012 | Verified checkpoints | ecc-agents-commands-rules.md | P2 | TBD | TBD |
| REQ-ECCA-013 | Epic coordination across agents and people | ecc-agents-commands-rules.md | P2 | TBD | TBD |
| REQ-ECCA-014 | Specialist reviewers for regulated, network and text-processing domains | ecc-agents-commands-rules.md | P2 | TBD | TBD |
| REQ-ECCA-016 | Pre-publication sanitisation gate for open-sourcing a private codebase | ecc-agents-commands-rules.md | P2 | TBD | TBD |
| REQ-ECCS-001 | Trigger-collision detection across the installed catalogue | ecc-skills.md | P1 | TBD | TBD |
| REQ-ECCS-002 | Freshness of version-sensitive facts inside assets | ecc-skills.md | P1 | TBD | TBD |
| REQ-ECCS-003 | Asset lifecycle states and supersession | ecc-skills.md | P2 | TBD | TBD |
| REQ-ECCS-004 | Per-project asset selection from repository evidence | ecc-skills.md | P1 | TBD | TBD |
| REQ-ECCS-005 | Behavioural compliance measurement per asset | ecc-skills.md | P1 | TBD | TBD |
| REQ-ECCS-006 | Authoring lint extensions for catalogue hygiene | ecc-skills.md | P1 | TBD | TBD |
| REQ-ECCS-007 | Machine-readable external-dependency declaration | ecc-skills.md | P1 | TBD | TBD |
| REQ-ECCS-008 | Reuse-before-build search | ecc-skills.md | P2 | TBD | TBD |
| REQ-ECCS-010 | Change-type delivery playbooks with right-sized ceremony | ecc-skills.md | P1 | TBD | TBD |
| REQ-ECCS-011 | Stack-aware verification runner that feeds the Stop gate | ecc-skills.md | P0 | TBD | TBD |
| REQ-ECCS-012 | Code-level impact analysis and downstream regression ledger | ecc-skills.md | P2 | TBD | TBD |
| REQ-ECCS-015 | Bounded loop contract | ecc-skills.md | P1 | TBD | TBD |
| REQ-ECCS-016 | Measured improvement loop | ecc-skills.md | P2 | TBD | TBD |
| REQ-ECCS-017 | Post-deploy verification of a live target | ecc-skills.md | P2 | TBD | TBD |
| REQ-ECCS-026 | Defects and requirements linked to fixed test ids | ecc-skills.md | P1 | TBD | TBD |
| REQ-ECCS-014 | Project conventions captured and enforced | ecc-skills.md | P1 | TBD | TBD |
| REQ-ECCS-018 | Stack packs: extending stacks as data, with a published boundary | ecc-skills.md | P1 | TBD | TBD |
| REQ-ECCS-019 | Locale-file consistency check | ecc-skills.md | P2 | TBD | TBD |
| REQ-ECCS-020 | General cited research with a reproducible search log | ecc-skills.md | P2 | TBD | TBD |
| REQ-ECCS-021 | Competitive landscape analysis with bias controls | ecc-skills.md | P2 | TBD | TBD |
| REQ-ECCS-022 | Voice profile as data, plus outbound-copy lint | ecc-skills.md | P2 | TBD | TBD |
| REQ-ECCS-023 | Approval ledger for agent-drafted outbound messages | ecc-skills.md | P2 | TBD | TBD |
| REQ-ECCS-024 | Evidence-based failure report for an agent run | ecc-skills.md | P2 | TBD | TBD |
| REQ-ECCS-029 | Visual UI review with screenshot evidence | ecc-skills.md | P2 | TBD | TBD |
| REQ-ECCS-025 | Published limits for every declined domain | ecc-skills.md | P0 | TBD | TBD |
| REQ-ECCP-001 | Every hook and gate is listed from one registry with its effective state | ecc-platform.md | P1 | TBD | TBD |
| REQ-ECCP-002 | Users add their own mechanical rules as data, enforced by the kernel | ecc-platform.md | P1 | TBD | TBD |
| REQ-ECCP-003 | Commands that bypass the project's own checks are gated | ecc-platform.md | P1 | TBD | TBD |
| REQ-ECCP-004 | Each hook's failure policy and input bounds are declared, tested and stated consistently | ecc-platform.md | P1 | TBD | TBD |
| REQ-ECCP-005 | Hook latency has a budget, measured on three operating systems | ecc-platform.md | P1 | TBD | TBD |
| REQ-ECCP-006 | MCP servers that keep failing are visible, and calls to them can be held | ecc-platform.md | P2 | TBD | TBD |
| REQ-ECCP-007 | Repeated friction becomes a reviewable learning candidate, derived from Foundry's own events | ecc-platform.md | P1 | TBD | TBD |
| REQ-ECCP-008 | Fact usefulness is measured, and confidence changes only through the curator with that evidence | ecc-platform.md | P1 | TBD | TBD |
| REQ-ECCP-009 | The next session knows what the last one did, from a mechanical recap | ecc-platform.md | P1 | TBD | TBD |
| REQ-ECCP-010 | Episodic recall: search what earlier sessions did, with citations | ecc-platform.md | P1 | TBD | TBD |
| REQ-ECCP-011 | Opt-in recall over raw local transcripts | ecc-platform.md | P2 | TBD | TBD |
| REQ-ECCP-012 | Memory can be exported and imported between projects, landing as candidates | ecc-platform.md | P2 | TBD | TBD |
| REQ-ECCP-013 | A user-scope fact root, read into projects only by opt-in | ecc-platform.md | P2 | TBD | TBD |
| REQ-ECCP-014 | Recurring memory can be turned into an asset proposal, never installed automatically | ecc-platform.md | P2 | TBD | TBD |
| REQ-ECCP-015 | Skill and agent health is measured from their outcomes | ecc-platform.md | P2 | TBD | TBD |
| REQ-ECCP-016 | The install shows its full plan, including hooks, settings edits and token cost, before writing anything | ecc-platform.md | P1 | TBD | TBD |
| REQ-ECCP-017 | Foundry recommends plugins and a profile from what the repository shows | ecc-platform.md | P2 | TBD | TBD |
| REQ-ECCP-018 | Doctor checks the user's whole instruction surface, not only Foundry's | ecc-platform.md | P1 | TBD | TBD |
| REQ-ECCP-019 | Doctor output is machine-readable, as check results, without a composite score | ecc-platform.md | P2 | TBD | TBD |
| REQ-ECCP-020 | The office shows which gates stopped whom, and why | ecc-platform.md | P1 | TBD | TBD |
| REQ-ECCP-021 | The office shows tokens, cost and context pressure per session and per agent, labelled | ecc-platform.md | P1 | TBD | TBD |
| REQ-ECCP-022 | The office shows memory and handoff state | ecc-platform.md | P2 | TBD | TBD |
| REQ-ECCP-023 | The office shows what is installed and whether it is intact | ecc-platform.md | P2 | TBD | TBD |
| REQ-ECCP-024 | The office can replay a past session and export a redacted snapshot | ecc-platform.md | P2 | TBD | TBD |
| REQ-ECCP-025 | The user is told when an agent needs them | ecc-platform.md | P2 | TBD | TBD |
| REQ-ECCP-026 | An optional Foundry statusline | ecc-platform.md | P2 | TBD | TBD |
| REQ-ECCP-027 | Context pressure is signalled, and a checkpoint can be required at a threshold | ecc-platform.md | P1 | TBD | TBD |
| REQ-ECCP-028 | Skill discovery stays within the eager-token budget at catalogue scale | ecc-platform.md | P1 | TBD | TBD |
| REQ-ECCP-029 | A harness capability matrix and adapter record exist before any pilot harness | ecc-platform.md | P1 | TBD | TBD |
| REQ-ECCP-030 | Foundry assets are emitted for a pilot harness from a neutral form, with degradation stated | ecc-platform.md | P2 | TBD | TBD |
| REQ-ECCP-031 | The kernel MCP server works from any MCP-capable harness | ecc-platform.md | P2 | TBD | TBD |
| REQ-ECCP-032 | The agent-surface audit covers other harnesses' configuration | ecc-platform.md | P2 | TBD | TBD |
| REQ-ECCP-033 | Every blocking gate has a measured false-block rate and a regression corpus | ecc-platform.md | P1 | TBD | TBD |
| REQ-ECCP-034 | Eval runs carry receipts and can be re-scored offline | ecc-platform.md | P2 | TBD | TBD |
| REQ-ECCP-035 | Parallel agents are warned before they edit the same code | ecc-platform.md | P2 | TBD | TBD |
| REQ-ECCP-036 | Shipped assets contain no invisible Unicode, no personal paths and no unknown hook keys | ecc-platform.md | P1 | TBD | TBD |
| REQ-ECCX-001 | `foundry scan`: a deterministic, zero-dependency agent-surface scanner | ecc-security-scanner.md | P0 | TBD | TBD |
| REQ-ECCX-002 | Surface coverage: every place that executes, grants or instructs | ecc-security-scanner.md | P0 | TBD | TBD |
| REQ-ECCX-003 | Rule catalogue as data, with configurable rule sets | ecc-security-scanner.md | P1 | TBD | TBD |
| REQ-ECCX-004 | Source kind: separate "running now" from "shipped as an example" | ecc-security-scanner.md | P0 | TBD | TBD |
| REQ-ECCX-005 | Severity by what the finding enables; no grade as a gate | ecc-security-scanner.md | P1 | TBD | TBD |
| REQ-ECCX-006 | Output contracts: `finding` with rule identity, `check-result.v1`, `review.v1` | ecc-security-scanner.md | P0 | TBD | TBD |
| REQ-ECCX-007 | Exit codes 0 / 1 / 2 with an explicit precedence and threshold | ecc-security-scanner.md | P0 | TBD | TBD |
| REQ-ECCX-008 | Baseline and suppression file, owned, reasoned and expiring | ecc-security-scanner.md | P0 | TBD | TBD |
| REQ-ECCX-009 | SARIF 2.1.0 for GitHub code scanning | ecc-security-scanner.md | P1 | TBD | TBD |
| REQ-ECCX-010 | Provenance of plugins, marketplaces and MCP packages — offline first | ecc-security-scanner.md | P1 | TBD | TBD |
| REQ-ECCX-011 | Repository leak sweep (pre-release sanitisation) | ecc-security-scanner.md | P2 | TBD | TBD |
| REQ-ECCX-012 | Fix proposals with verify-after-fix; never apply permission changes unasked | ecc-security-scanner.md | P2 | TBD | TBD |
| REQ-ECCX-013 | Hook-script writability and a trust anchor for third-party hooks | ecc-security-scanner.md | P1 | TBD | TBD |
| REQ-ECCX-014 | Hidden content and instruction-shaped text in every instruction surface | ecc-security-scanner.md | P1 | TBD | TBD |
| REQ-ECCX-015 | False-positive discipline and a detection corpus with measured rates | ecc-security-scanner.md | P1 | TBD | TBD |
| REQ-ECCX-016 | CI and `doctor` integration | ecc-security-scanner.md | P1 | TBD | TBD |
| REQ-ECCX-017 | Git hook-bypass gate | ecc-security-scanner.md | P1 | TBD | TBD |
| REQ-ECCX-018 | Secret-bearing path reads | ecc-security-scanner.md | P1 | TBD | TBD |
| REQ-ECCX-019 | Outbound network commands from the shell | ecc-security-scanner.md | P1 | TBD | TBD |
| REQ-ECCX-020 | Unattended-run supervision: stop path and heartbeat | ecc-security-scanner.md | P2 | TBD | TBD |
| REQ-ECCX-021 | Security event log: decisions, not only blocks | ecc-security-scanner.md | P2 | TBD | TBD |
| REQ-ECCX-023 | Untrusted-content quarantine (extract, then act) | ecc-security-scanner.md | P2 | TBD | TBD |
| REQ-ECCX-024 | CI workflow security rules | ecc-security-scanner.md | P1 | TBD | TBD |
| REQ-ECCX-026 | User-defined gate rules, fail closed | ecc-security-scanner.md | P2 | TBD | TBD |
| REQ-ECCX-022 | One decision per category, four named levels, default = today | ecc-security-scanner.md | P0 | TBD | TBD |
| REQ-ECCX-025 | Presets and an at-a-glance view | ecc-security-scanner.md | P0 | TBD | TBD |
| REQ-ECCX-027 | Merge, floors and compatibility rules for levels | ecc-security-scanner.md | P0 | TBD | TBD |
| REQ-ECCX-028 | Disclosure at install and an audit trail of level changes | ecc-security-scanner.md | P1 | TBD | TBD |
| REQ-ECCX-029 | Every cell labelled enforced, partial or advisory — with its limit | ecc-security-scanner.md | P1 | TBD | TBD |
| REQ-ECCX-030 | Additions to the published limits (M89) | ecc-security-scanner.md | P1 | TBD | TBD |
| REQ-ECCX-031 | Release provenance for Foundry's own hooks: an anchor outside the plugin directory | ecc-security-scanner.md | P1 | TBD | TBD |
| REQ-ECCX-032 | Compatibility preflight: no gate silently inactive | ecc-security-scanner.md | P0 | TBD | TBD |
| REQ-K410E-001 | Activation eval runner for Foundry skills and agents | claude-skills-engineering.md | P0 | TBD | TBD |
| REQ-K410E-002 | Description-change gate on pull requests | claude-skills-engineering.md | P1 | TBD | TBD |
| REQ-K410E-003 | Published activation register | claude-skills-engineering.md | P0 | TBD | TBD |
| REQ-K410E-004 | Prompt-time routing hint for assets measured as silent | claude-skills-engineering.md | P1 | TBD | TBD |
| REQ-K410E-005 | Listing and description budget gate | claude-skills-engineering.md | P1 | TBD | TBD |
| REQ-K410E-006 | Asset self-test: bundled scripts, declared outputs and a periodic claims sweep | claude-skills-engineering.md | P1 | TBD | TBD |
| REQ-K410E-007 | Pre-install audit of third-party skills and plugins | claude-skills-engineering.md | P1 | TBD | TBD |
| REQ-K410E-008 | Authoring skill for Foundry assets, activation cases first | claude-skills-engineering.md | P1 | TBD | TBD |
| REQ-K410E-009 | Local asset usage ledger and evidence-backed retro | claude-skills-engineering.md | P2 | TBD | TBD |
| REQ-K410E-010 | Fail-first proof for bug fixes | claude-skills-engineering.md | P0 | TBD | TBD |
| REQ-K410E-011 | Session forensics: check a summary against the record | claude-skills-engineering.md | P1 | TBD | TBD |
| REQ-K410E-012 | Diff-discipline measurements for change review | claude-skills-engineering.md | P1 | TBD | TBD |
| REQ-K410E-013 | External API claims backed by the installed version | claude-skills-engineering.md | P1 | TBD | TBD |
| REQ-K410E-014 | Plans checked against accepted decisions and the glossary | claude-skills-engineering.md | P2 | TBD | TBD |
| REQ-K410E-025 | Enforced human sign-off record | claude-skills-engineering.md | P1 | TBD | TBD |
| REQ-K410E-027 | Release-readiness verdict from the checks that already exist | claude-skills-engineering.md | P2 | TBD | TBD |
| REQ-K410E-015 | Ladder from a correction to an enforced rule, with provenance | claude-skills-engineering.md | P0 | TBD | TBD |
| REQ-K410E-016 | Parallel attempts selected by an executable check | claude-skills-engineering.md | P2 | TBD | TBD |
| REQ-K410E-017 | Measured keep/revert loop with named end states | claude-skills-engineering.md | P1 | TBD | TBD |
| REQ-K410E-018 | Pilot-harness export with a published capability-loss matrix | claude-skills-engineering.md | P1 | TBD | TBD |
| REQ-K410E-019 | Write-time warning for insecure code patterns | claude-skills-engineering.md | P1 | TBD | TBD |
| REQ-K410E-020 | Feature-flag lifecycle check | claude-skills-engineering.md | P2 | TBD | TBD |
| REQ-K410E-021 | Resilience experiments with abort criteria and authorisation | claude-skills-engineering.md | P2 | TBD | TBD |
| REQ-K410E-022 | Internationalisation completeness checks | claude-skills-engineering.md | P2 | TBD | TBD |
| REQ-K410E-023 | Technical-debt register from code signals | claude-skills-engineering.md | P2 | TBD | TBD |
| REQ-K410E-024 | Data-pipeline engineering: research first, then an owner | claude-skills-engineering.md | P2 | TBD | TBD |
| REQ-K410E-026 | Behaviour inventory from existing code, never presented as intent | claude-skills-engineering.md | P2 | TBD | TBD |
| REQ-K410B-001 | Measured department routing | claude-skills-business.md | P1 | TBD | TBD |
| REQ-K410B-002 | Organisation profile with freshness and outbound redaction | claude-skills-business.md | P1 | TBD | TBD |
| REQ-K410B-003 | Isolated multi-role deliberation | claude-skills-business.md | P1 | TBD | TBD |
| REQ-K410B-004 | Pre-mortem and assumption register | claude-skills-business.md | P1 | TBD | TBD |
| REQ-K410B-005 | Decision cooling-off lock | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-006 | Metric registry | claude-skills-business.md | P1 | TBD | TBD |
| REQ-K410B-007 | Objective cascade and cadence | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-008 | Revenue metrics and forecast backtest | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-009 | Commercial policy, deal check and proposal trace | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-010 | Pricing analysis and versioned price book | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-011 | Evidence-backed questionnaire and RFP answers | claude-skills-business.md | P1 | TBD | TBD |
| REQ-K410B-012 | Customer health and retention signals | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-013 | Queue staffing model | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-014 | Experiment pre-registration and readout | claude-skills-business.md | P1 | TBD | TBD |
| REQ-K410B-015 | Campaign and channel performance from exports | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-016 | Tracking plan as data | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-017 | Built-site structure checks | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-018 | Outbound copy gate for company marketing | claude-skills-business.md | P1 | TBD | TBD |
| REQ-K410B-019 | Manipulative-design tripwire | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-020 | Channel copy limits as dated data | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-021 | Competitor evidence register | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-022 | User research plan and synthesis | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-023 | As-built requirement inventory from code | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-024 | Change-communication consistency | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-025 | Regulatory clocks beyond M39 | claude-skills-business.md | P1 | TBD | TBD |
| REQ-K410B-026 | Tamper-evident action ledger | claude-skills-business.md | P1 | TBD | TBD |
| REQ-K410B-027 | Access review campaigns | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-028 | Catalogue rows for unlisted sector schemes | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-029 | Governed unattended runs | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-030 | Offline single-file rendering of artefacts | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-031 | Systematic literature review mode | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-032 | Pay band register | claude-skills-business.md | P2 | TBD | TBD |
| REQ-K410B-033 | Spend aggregation and vendor scorecards | claude-skills-business.md | P2 | TBD | TBD |
| REQ-MKT-001 | Category-honest first screen against the nearest three alternatives | competitors-and-communication.md | P0 | TBD | TBD |
| REQ-MKT-002 | Comparator arm for first-party hookify-style completion rules in the M83 corpus | competitors-and-communication.md | P0 | TBD | TBD |
| REQ-MKT-003 | Evaluation reproducible with the platform's own `claude plugin eval` | competitors-and-communication.md | P1 | TBD | TBD |
| REQ-MKT-004 | Install friction measured against the competitor set, reduced to the measured minimum | competitors-and-communication.md | P1 | TBD | TBD |
| REQ-MKT-005 | A deterministic "which of my CLAUDE.md rules are enforced" audit | competitors-and-communication.md | P1 | TBD | TBD |
| REQ-MKT-006 | Published context cost, matching what the platform shows for official-marketplace plugins | competitors-and-communication.md | P0 | TBD | TBD |
| REQ-MKT-007 | Directory and list presence plan with preconditions | competitors-and-communication.md | P1 | TBD | TBD |
| REQ-MKT-008 | Launch artefact built around one falsifiable, numbered claim from Foundry's own run file | competitors-and-communication.md | P0 | TBD | TBD |
| REQ-MKT-009 | A dataset page about rule enforceability, from the M83 corpus | competitors-and-communication.md | P2 | TBD | TBD |
| REQ-MKT-010 | Published, testable no-network and no-telemetry inventory | competitors-and-communication.md | P1 | TBD | TBD |
| REQ-MKT-011 | Multi-harness stance decided with evidence, not promised | competitors-and-communication.md | P2 | TBD | TBD |
| REQ-MKT-012 | M66 agent office: prior-art table and a differentiated scope, with a stop condition | competitors-and-communication.md | P2 | TBD | TBD |
| REQ-MKT-013 | Affiliation, funding and commercial-layer disclosure rule | competitors-and-communication.md | P2 | TBD | TBD |
| REQ-MKT-014 | Quarterly competitor and communication watch as a repeatable script | competitors-and-communication.md | P2 | TBD | TBD |
| REQ-MKT-015 | Interoperate with other methods as an optional input, never a dependency | competitors-and-communication.md | P1 | TBD | TBD |
| REQ-BENCH-E-001 | Gate events are joinable | 2026-12-08-measurement-quality.md | P? (planner-assigned TBD) | TBD | TBD |
| REQ-BENCH-E-002 | Match context is recorded and text is not executed code | 2026-12-08-measurement-quality.md | P? (planner-assigned TBD) | TBD | TBD |
| REQ-BENCH-E-003 | Escalation outcomes are recorded | 2026-12-08-measurement-quality.md | P? (planner-assigned TBD) | TBD | TBD |
| REQ-BENCH-E-004 | `gates report` prints precision | 2026-12-08-measurement-quality.md | P? (planner-assigned TBD) | TBD | TBD |
| REQ-BENCH-E-005 | read-before-write agrees with the harness | 2026-12-08-measurement-quality.md | P? (planner-assigned TBD) | TBD | TBD |
| REQ-BENCH-E-006 | Format detection is structural | 2026-12-08-measurement-quality.md | P? (planner-assigned TBD) | TBD | TBD |
| REQ-BENCH-E-007 | Usage is attributed per subagent | 2026-12-08-measurement-quality.md | P? (planner-assigned TBD) | TBD | TBD |
| REQ-BENCH-E-008 | Ingest totals match a golden fixture and are idempotent | 2026-12-08-measurement-quality.md | P? (planner-assigned TBD) | TBD | TBD |
| REQ-BENCH-E-009 | Measured cost per wave | 2026-12-08-measurement-quality.md | P? (planner-assigned TBD) | TBD | TBD |
| REQ-BENCH-E-010 | Stop reason is recorded | 2026-12-08-measurement-quality.md | P? (planner-assigned TBD) | TBD | TBD |
| REQ-BENCH-E-011 | Checkpoint warning before the cap | 2026-12-08-measurement-quality.md | P? (planner-assigned TBD) | TBD | TBD |
| REQ-BENCH-E-012 | Partial results are salvageable | 2026-12-08-measurement-quality.md | P? (planner-assigned TBD) | TBD | TBD |
| REQ-BENCH-E-013 | B1 is Foundry only | 2026-12-08-measurement-quality.md | P? (planner-assigned TBD) | TBD | TBD |
| REQ-BENCH-E-014 | Envelope from measured tokens | 2026-12-08-measurement-quality.md | P? (planner-assigned TBD) | TBD | TBD |
| REQ-BENCH-E-015 | Pilot before M84 | 2026-12-08-measurement-quality.md | P? (planner-assigned TBD) | TBD | TBD |
| REQ-BENCH-E-016 | `receipt.v1` re-derived from the transcript | 2026-12-08-measurement-quality.md | P? (planner-assigned TBD) | TBD | TBD |
| REQ-BENCH-E-018 | Run records identify the arms | 2026-12-08-measurement-quality.md | P? (planner-assigned TBD) | TBD | TBD |
| REQ-BENCH-E-017 | Two-level scoring in eval reports | 2026-12-08-measurement-quality.md | P? (planner-assigned TBD) | TBD | TBD |
