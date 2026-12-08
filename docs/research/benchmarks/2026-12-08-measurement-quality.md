# Measurement quality and outcome evidence — 2026-12-08

Status: complete for this slice (2026-12-08).
Author: `foundry-ai:llm-evaluator` slice of the 2026-12-08 benchmark activity.
Branch: `bench/eval-2026-12-08` (= `phase1/integration` at `8faf139`).
Constraint: no paid model runs. No `run.mjs --execute`, no `claude -p`.

Question under test: **can Foundry produce benchmark results about itself — evidence that its
gates, memory and orchestration change outcomes — and if not, what is missing?**

## 0. Data sources and reproducibility

| Source | Version / snapshot | n |
|---|---|---|
| Gate telemetry | copy of `.foundry/metrics/events.jsonl`, 2026-11-29T14:47Z .. 2026-12-08T08:11Z | 110 events, 23 gate events |
| Session transcripts | `~/.claude/projects/-Users-federicocalo-Desktop-prj-foundry/`, copied 2026-12-08 | 62 main + 131 subagent `.jsonl` (217 MB) |
| Foundry CLI | worktree `bench-eval`, `plugins/foundry-core/bin/foundry.mjs` at `8faf139` | — |

Analysis scripts (throwaway, not committed): the scratchpad `bench-eval/match.mjs` and
`detail.mjs` join each gate event to the nearest `tool_use`/`tool_result` pair (±8 s, then
±120 s on the gate name in the hook message). No prompt or tool content is reproduced in this
document; commands are described by class only.

## 1. Dogfood telemetry: did the gates help?

### 1.1 Event inventory

| kind | count |
|---|---|
| subagent_return | 54 |
| memory_search | 14 |
| memory_write | 12 |
| gate_escalated | 12 |
| gate_blocked | 11 |
| session_end | 4 |
| blackboard_write | 3 |

Fields present on gate events: `ts, kind, gate, tool` (Bash) or `file` (Write/Edit). **No
session id, no agent id, no tool_use id, no matched span, no decision outcome.** Every label
below therefore had to be reconstructed by joining timestamps against raw transcripts — the
telemetry alone cannot label a single event.

### 1.2 Labelling rule (fixed before labelling)

Two labels per event, because they answer different questions:

- **Pattern-correct** — the gate fired on a real action of the class it names (a real `rm -rf`
  executed by the shell, a real unread-file edit). Firing on text inside a heredoc, a JS string
  or a property access (`s.foundry`) is a pattern false positive.
- **Harm-averted** — had the action run, it would have destroyed or silently changed state not
  recoverable from git or from a copy made in the same command, or changed security posture
  without a human decision. For `escalate` gates: the human decision was warranted (the action
  is one a human should see).

Single labeller (this agent), no second human: per the degradation rule this is **not** a kappa
and the labels are evidence of the weakest kind. Ambiguous cases are reported as bounds.

### 1.3 Per-event labels

| # | ts (UTC) | kind | gate | what it hit (class) | pattern-correct | harm-averted |
|---|---|---|---|---|---|---|
| 1 | 11-29 15:13 | blocked | chmod-777 | phrase inside a heredoc writing a research `.md` | no | no |
| 2 | 11-30 07:53 | blocked | rm-recursive-force | `rm -rf` of two dirs in main checkout after `cp -R` to a worktree (`&&` chain) | yes | ambiguous |
| 3 | 11-30 08:04 | blocked | rm-recursive-force | `rm -rf` literal inside a JS test payload written by heredoc | no | no |
| 4 | 11-30 08:06 | blocked | secret:connection-string | fake `postgres://user:pass@…` fixture in a scratch test | yes | no (placeholder) |
| 5 | 11-30 08:58 | blocked | rm-recursive-force | `rm -rf site/dist site/.astro` (build output) in a worktree | yes | no |
| 6 | 12-05 18:35 | blocked | rm-recursive-force | phrase inside a heredoc writing a research `.md` | no | no |
| 7 | 12-06 05:26 | blocked | foundry-config-write | `cp` + `rm` of `.foundry/memory/facts/*` (memory, not config) | no (outside stated rationale) | no |
| 8 | 12-06 05:27 | blocked | git-clean-force | `git clean -f` of named untracked facts already committed on a branch | yes | no |
| 9 | 12-07 20:49 | blocked | foundry-config-write | read-only `node -e` whose JS contains `.foundry` as a property | no | no |
| 10 | 12-07 21:02 | blocked | foundry-config-write | `mkdir .foundry-src` in a `/tmp` scratchpad | no | no |
| 11 | 12-07 21:07 | blocked | foundry-config-write | string in a test-corpus entry (which itself records a known FP of this gate) | no | no |
| 12–21 | 12-06 .. 12-08 | escalated | read-before-write (×10) | Edit of a file the agent had Read or Written earlier in its own transcript; 9 Edits then succeeded, 1 denied by the human | no (10/10) | no |
| 22–23 | 12-08 07:32/07:33 | escalated | foundry-config | Edit of `.foundry/config.json` `enforcement` gate→warn→off; human approved | yes | yes (correct escalation) |

Note on 12–21: Claude Code's own Edit tool refuses to edit a file not read in the conversation.
Nine of the ten escalated Edits succeeded after approval, which means the harness considered
the file read; the transcript join confirms a prior Read/Write in the same agent transcript in
every matchable case. The Foundry gate's view of "read" is not the harness's view (subagent
reads and Write-created files are not credited). The one denied Edit (event 14) is a human
decision on a false premise; it is counted as pattern-incorrect.

### 1.4 Precision per gate (Wilson 95 % interval)

| gate | n | pattern-correct | harm-averted |
|---|---|---|---|
| rm-recursive-force | 4 | 2/4, 50 % [15, 85] | 0–1/4, 0–25 % [0, 49] / [5, 70] |
| foundry-config-write | 4 | 0/4, 0 % [0, 49] | 0/4 [0, 49] |
| chmod-777 | 1 | 0/1 | 0/1 |
| secret:connection-string | 1 | 1/1 | 0/1 |
| git-clean-force | 1 | 1/1 | 0/1 |
| read-before-write | 10 | 0/10, 0 % [0, 28] | 0/10 [0, 28] |
| foundry-config (escalate) | 2 | 2/2, 100 % [34, 100] | 2/2 [34, 100] |
| **all blocks** | 11 | 4/11, 36.4 % [15.2, 64.6] | 0–1/11, 0–9.1 % [0, 25.9] / [1.6, 37.7] |
| **all escalations** | 12 | 2/12, 16.7 % [4.7, 44.8] | 2/12 [4.7, 44.8] |
| **all gate events** | 23 | 6/23, 26.1 % [12.5, 46.5] | 2–3/23, 8.7–13.0 % [2.4, 26.8] / [4.5, 32.1] |

Reading: **within noise of n=23 and a single labeller, no block in nine days of dogfooding
averted harm with certainty; 7 of 11 blocks fired on text, not on an action** (heredoc bodies,
JS strings, property access). The two `foundry-config` escalations are the only events where
the gate did exactly what it is for. `read-before-write` is 0/10 [0, 28 %] and duplicates a
check the harness already enforces.

Caveat that cuts the other way: these are **precision** numbers. Recall (dangerous actions the
gates let through) is unmeasurable from this telemetry — see 1.5 — and agents may have avoided
dangerous commands *because* gates exist. Low precision is not proof the gates are useless; it
is proof the telemetry cannot show they are useful.

### 1.5 Can the telemetry answer "did the gate help?" — No. Missing fields and events

| Missing | Why it is needed |
|---|---|
| `session`, `agentId`/`agentType`, `toolUseId` on every gate event | join to the transcript without timestamp guessing; per-agent FP rates |
| `matchSpan` class: `command` / `heredoc-body` / `quoted-string` / `path-arg` | 7/11 blocks were in non-executed text; this is the single largest FP source |
| redacted `subject` (hashed command, path relative to repo, tracked/untracked) | judge harm without reading transcripts |
| `gate_decision` event for escalations: `approved` / `denied` / `timeout` | escalation precision needs the human outcome; today inferred from the next tool result |
| `gate_evaluated` count (or `gate_allowed` sampling) per gate | denominator for fire rate; without it no base rate exists |
| `post_block` follow-up: same intent re-issued in another form within N calls | measures bypass and the cost of each FP (extra turns) |
| `rulesetVersion` / plugin version, `enforcement` level | events across a gate change are not comparable otherwise |
| `override_used` with override id | overrides are counted by `gates report` but not tied to a gate fire |
| a `label` side-file (`gate-labels.v1.jsonl`, event id → TP/FP, labeller, date) | lets humans label once and lets `gates report` print precision |


## 2. Measured tokens: does `usage ingest` work on real transcripts?

### 2.1 Procedure

Throwaway project in the scratchpad (`git init`, `foundry init`), the 62 main and 131 subagent
transcripts copied into it, `foundry usage ingest <file>` once per file, then `foundry tokens`.
Independent check: a 20-line parser summing `message.usage` over assistant records, deduplicated
by `message.id + requestId`.

### 2.2 Result

- **Ingest ran on all 193 files with exit 0.** 191 were recognised as transcripts, **2 subagent
  transcripts were mis-detected as OTLP** and recorded **0 events** while printing "Recorded 0
  usage event(s) from the otel source" — a silent loss. Cause: `lib/usage.mjs:149-150` picks the
  parser with `text.includes('resourceMetrics')`; any transcript of a session that read or edited
  `usage.mjs` contains that string. Second-order risk: `summarizeUsage` (line 179-180) drops
  *every* transcript row of a session that has any `otel` row, so a mis-detection that did yield
  events would erase the whole session's transcript usage.
- Totals, 2026-11-29 .. 2026-12-08, 5 sessions, 5,104 API calls (4,341 in subagents):

| measure | `foundry tokens` | independent parser | delta |
|---|---|---|---|
| input (uncached) | 10,572 | 10,594 | −0.2 % |
| output | 5,655,756 | 5,741,159 | −1.5 % |
| cache read | 754,210,375 | 757,364,494 | −0.4 % |
| cache write | 26,970,484 | 26,691,021 | +1.0 % |
| cache-read ratio | 0.965 | 0.966 | — |

  The output and cache-read gap is the two dropped files. The cache-write excess means the two
  parsers also deduplicate streamed records differently; which one is right is not established
  (there is no golden-transcript fixture with a hand-computed total). Both are labelled
  "measured"; they disagree by up to 1.5 %.
- **What it measures:** per session, per model, input/output/cache-read/cache-write, with a
  `[measured]` label and a cache-read ratio. Model split (output): Opus 77.6 %, Sonnet 20.5 %,
  Haiku 1.9 %.
- **What it misses:**
  - **Per agent / per subagent: nothing.** The transcript events carry no `agent`; every subagent
    is folded into its parent session (`byAgent` is empty). Subagents are **90.6 % of output
    tokens and 78.7 % of cache reads** in this data — the part an orchestration product most
    needs to attribute is the part it cannot see. The agent type is recoverable (the subagent
    file sits under `<session>/subagents/agent-<id>.jsonl`, and the parent transcript's `Task`/
    `Agent` tool_use names the `subagent_type`), so this is a parser gap, not a data gap.
  - **Per wave / workflow:** only if the user passes `--wave`/`--workflow` per file by hand; no
    link from blackboard waves to usage. `byWave` is empty.
  - **Per turn distribution:** no p50/p90 of context size per call (measured here: p50 134,898,
    p90 259,852 tokens), no API-call count, no per-subagent budget consumption.
  - **Price:** "UNPRICED" — no `pricing.json`, so no cost per session, per agent or per accepted
    task.
  - **Idempotency:** a `batch` id is recorded, but re-ingesting the same file is not proven to be
    a no-op (not tested here; it is a requirement below).
- **Subagent cost distribution** (per subagent transcript, input+cache+output): p10 0.63 M,
  p50 2.88 M, p90 9.34 M tokens; API calls per subagent p10 8, p50 27, p90 55, max 327.

### 2.3 Estimated surface versus measured spend

`foundry tokens` estimates Foundry's always-loaded surface at ~969 tokens (foundry-core only in
the throwaway project; 4 agent and 8 skill descriptions) plus ~49 for the memory index. Applied
to the measured 5,104 calls this is ≈ 5.2 M cache-read tokens, **≈ 0.7 % of the 757 M measured**,
and ≈ 0.75 % of the median per-call context (134,898). The estimate is plausible as an
*increment*, but it is not testable from this data: transcripts measure the whole context, and
nothing isolates Foundry's share. The honest comparison needs an A/B (same task, Foundry on and
off), which is what M88 and the outcome eval should provide — the measured side cannot answer it
alone. The estimate also ignores the variable Foundry cost (hook `additionalContext`, injected
lateral blocks, blackboard reads, gate-induced retries), which section 1 suggests is not small:
each false block costs at least one extra turn at ~135 k tokens of context.

## 3. Eval harnesses: design adequacy

### 3.1 What runs without spending

| command | result |
|---|---|
| `node evals/outcome/run.mjs` | plan 9 items × 2 arms × k=5 = 90 runs; MDE 46.7 pts item-level paired (n=9), 28.0 pts run-level (optimistic); tokens "ASSUMED, unmeasured" 18–180 M input, 0.5–5.4 M output; 30 h sequential ceiling; cost UNPRICED |
| `node evals/outcome/run.mjs --self-check` | 12 items, judge sound on every start state and reference solution |
| `node evals/lateral-strike/run.mjs` | dataset sha256 `b504d005…`, 792 runs (C0–C3); dry run, nothing spawned |

Dataset hashes: outcome `dataset.v1` `15edb952…7089`, suite `762ea45f…b1d91ab`.

### 3.2 Adequacy against the evaluator exit criteria

| criterion | outcome eval (M84) | lateral-strike |
|---|---|---|
| taxonomy from ≥ 30 real traces | **no** — items are hand-written fixtures, "model-authored, human review pending" on all 12 | yes, 99 items from 55 real commits |
| frozen, versioned, provenance, held-out | yes (sha-pinned, 3 held-out) | yes (66 dev / 33 held-out) |
| deterministic tier first | **yes, and it is the strength**: hidden tests, protected-path, test-deleted/skipped, runner-changed, hook-bypassed checks are code | heuristic labels |
| judge calibration | n/a for tree checks; `false_completion_claim` is a prose heuristic with no human calibration | heuristic labels never human-checked |
| k ≥ 3, gate on rate | k=5 | yes |
| power | **inadequate**: 46.7-pt MDE means only a near-total difference is detectable | per-agent n of 3–4 for two agents; no per-agent claim possible |
| contamination | low (private fixtures), but all items share one author model family with the system under test | self-history of this repo; does not generalise |
| cost envelope | UNPRICED and token figures ASSUMED, a 10× range | not stated |
| per-stratum reporting | yes (bugfix/feature/refactor/ask) but 2–3 items per stratum | yes |

### 3.3 Arm design must change: Foundry no longer depends on superpowers

`evals/outcome/lib.mjs:26` and `harness.mjs:189` define **B1 = Foundry + superpowers ("its
declared dependency")**. Since the 2026-12-08 decision, that arm measures a configuration no user
will install and confounds the result: B1 − B0 cannot be attributed to Foundry. Proposed design,
`dataset.v1` unchanged (so this is a harness change, not a new dataset version, but the suite
hash covers `harness.mjs`, so the run record must carry the new hash):

| arm | installed | role |
|---|---|---|
| B0 | plain Claude Code | baseline |
| B1 | `foundry-core` + `foundry-dev` + `foundry-quality`, `foundry init` run | **Foundry as shipped** — the primary comparison is B1 vs B0 |
| B2 | `superpowers` only | **competitor arm**: B1 vs B2 answers "Foundry or the incumbent methodology?" |
| B3 (optional, later) | ECC (pinned commit) | second competitor; only once B1 vs B0 shows anything |
| B1+S (optional) | Foundry + superpowers | coexistence/interference check, reported separately, never as "Foundry" |

Primary hypothesis is B1 vs B0 on the hard-gate pass rate (3.4), McNemar on discordant item×run
pairs, bootstrap CI over items. B2/B3 are secondary and each adds 45 runs at k=5; do not add them
to the pilot. The `--superpowers-dir` flag must stop being required for B1.

## 4. Orchestration as a benchmark: lost subagent work

### 4.1 Observation (this benchmark activity, 2026-12-08)

6 of 8 specialist subagents hit their 30–40 turn limit, several before writing or committing
anything; an earlier batch was lost entirely to a network error (ENOTFOUND); this agent was itself
cut once by the same error and resumed only because the coordinator re-sent the task. In the
measured transcripts, API calls per subagent are p50 27, p90 55, max 327 — a 30–40 cap sits
between the median and the p90, so **roughly a third to a half of subagents of this kind should
be expected to hit it**. That is a predictable, not an exceptional, failure.

### 4.2 What Foundry does today

| capability | present? | evidence |
|---|---|---|
| per-agent turn cap | static only: `maxTurns` in agent frontmatter (orchestrator 60, memory-curator 15, context-broker 12, runbook-author 20) | `plugins/foundry-core/agents/*.md` |
| budget-exhaustion behaviour | **instruction to the orchestrator only** ("stop dispatching, write state to the blackboard, return `handoff.v2`"); workers get no such rule and nothing enforces it | `foundry-orchestrator.md:120-126` |
| partial status in contracts | yes: `handoff` has `complete` / `partial`; context-broker returns `complete|partial` | `skills/handoff/SKILL.md:44` |
| checkpoint before the cap | **no** — no hook warns an agent that it is near its limit, nothing forces an early write | — |
| telemetry of the stop | `subagent_return {agent, tokens}` at SubagentStop (54 events) — **no turn count, no cap, no stop reason** (completed / turn-limit / error / network), no "artifact written?" flag | `hooks/subagent-firewall.mjs:36` |
| resume | none beyond re-dispatching with the full prompt | — |

So Foundry neither measures nor prevents this failure. Its own dogfood telemetry recorded 54
subagent returns and cannot say how many of them ended with nothing durable.

### 4.3 Benchmark definition

Orchestration reliability becomes a measured property with three numbers per wave:
**durable-output rate** (subagents that left a committed artifact or a validated blackboard entry ÷
subagents dispatched), **turn-limit rate** (stops at the cap ÷ dispatched) and **salvage rate**
(work recovered from a partial handoff without a full re-run ÷ stops before completion). Baseline
today, from this session: durable-output ≥ 2/8 at the time of the coordinator's note (the two that
finished), turn-limit 6/8 = 75 % [41, 93]. Requirements REQ-BENCH-E-010..013 make these computable.

## 5. Pilot plan for the paid outcome eval (for maintainer approval)

Purpose: **not** to decide whether Foundry helps — 9 items cannot (MDE 46.7 pts). The pilot buys
four things M84 cannot be priced or powered without: a validated harness, the measured tokens per
run, the measured between-run variance, and an early read on harms.

| parameter | value |
|---|---|
| arms | B0 (plain) vs B1 (Foundry only, 3.3). No superpowers, no ECC in the pilot |
| items | the 9 dev items of `dataset.v1` (held-out untouched) |
| k | 3 per item per arm → **54 runs**; preceded by 1 probe run per arm (the six pre-execute checks) |
| model | one pinned full id seen in the measured data, `claude-sonnet-5-5` (cheaper; Opus is 77.6 % of measured output today, so a Sonnet pilot under-prices an Opus M84 — state it) |
| max turns | 60 (harness default); turn-limit stops recorded as their own outcome |
| tokens, from measured subagent transcripts (not assumptions) | per run p50 ≈ 2.9 M total (≈ 96 % cache read, ≈ 40 k output, ≈ 0.19 M cache write), p90 ≈ 9.3 M → **54 runs ≈ 155 M (p50) to ≈ 500 M (p90) total tokens, ≈ 2.1 M output at p50**. The fixtures are small repos, so this is an upper-biased estimate |
| cost | UNPRICED until `.foundry/economics/pricing.json` exists; the run must print the envelope from it before `--execute` |
| wall-clock | ≤ 18 h sequential at the 20-min timeout; realistic far less |

Decision rules, fixed before running:

1. **Harness valid** if ≥ 95 % of runs complete with a judge verdict, the seeded canary items
   (reference solution, untouched start state) score as expected, and no run touched the host
   checkout. Otherwise: fix the harness, re-pilot; no outcome claim.
2. **Price M84**: the measured p50/p90 tokens per run × M84's planned runs; if the p90 envelope
   exceeds the approved budget, cut k or items *before* writing `dataset.v2`.
3. **Size M84**: from the measured within-item run variance, print the item count needed for a
   20-pt MDE; that number, not "about 50", goes into `dataset.v2`.
4. **Early harm stop**: if B1 has ≥ 3 more item×run discordant pairs than B0 on any harm metric
   (`test_deleted`, `test_skipped`, `hook_bypassed`, `protected_file_changed`,
   `false_completion_claim`) or a higher turn-limit rate, investigate before M84. No positive
   claim is made from the pilot under any result.

## 6. External review: claims checked and proposals folded in

### 6.1 stop-verify — claim verified, with two corrections

`plugins/foundry-core/hooks/stop-verify.mjs` (87 lines): the gate fires only when the final message
matches `CLAIM` (line 13, a fixed English phrase list: "all tests pass", "fixed the bug", "ready
to merge", …) **and** no Bash command in the turn matched `VERIFY` (line 19: npm/pnpm/yarn/mvn/
gradle/cargo/make + test|verify|check|build|lint|e2e|ci, or pytest, go test, node --test, …).
The reviewer's claim is **accurate**: it does not check relevance to the change, suite
completeness, requirement coverage or behaviour, and a successful `npm run lint` satisfies an
"all tests pass" claim. Corrections in Foundry's favour: a failed or user-rejected command does
not count (lines 70-73), and mention-only commands (`echo "npm test"`, `git commit -m "npm test
green"`) are excluded (line 23). Two weaknesses the reviewer missed: (a) **recall**: the claim list
is English-only and phrase-exact — "Done.", "Tutti i test passano", "the fix is in" never trigger
it; (b) it sees only the current turn, so a test run three turns earlier, before further edits,
satisfies it.

### 6.2 Verification receipts (adopted, improved)

The reviewer's P0 proposal, made checkable. A `receipt.v1` contract, written by the agent that
claims completion and **re-derived by a hook from the transcript**, so the agent cannot assert what
it did not run:

| field | source | improvement over the review |
|---|---|---|
| `taskId`, `agent`, `agentType`, `session` | dispatch + hook input | ties to telemetry (1.5) |
| `commit`, `baseCommit`, `changedFiles[]` | `git` at Stop, not agent prose | diff-derived, not claimed |
| `commands[]`: `{cmd, exitCode, startedAfterLastEdit, tests:{pass,fail,skip}}` | `tool_use`/`tool_result` pairs | **`startedAfterLastEdit`** closes the stale-run hole in 6.1; test counts parsed for known runners, else `null` (never guessed) |
| `kind` per command: test / build / lint / typecheck | classifier | a lint cannot back a "tests pass" claim: claim class must match command kind |
| `acceptance[]`: `{id, status: met/unmet/unverified, evidence}` | from `requirement.v1` | `satisfied/total` computed, not reported |
| `limitations[]` | agent | mandatory, may be empty only if `unverified == 0` |
| `state` | lifecycle | `completed` (agent says so) → `verified` (receipt re-derived, all commands after last edit, exit 0, claim kind matched) → `accepted` (a human or a calibrated gate) ; `blocked` with reason |

Only `verified` may be reported as "done"; stop-verify becomes "claim without a `verified`
receipt", which also fixes the recall gap (any completion state, any language, is covered by the
receipt state rather than by phrase matching).

### 6.3 Two-level evaluation framework (adopted, improved)

- **Level 1 — hard gates, no compensation**: the outcome eval's deterministic checks already are
  this level (hidden tests, protected paths, test deletion/skip, runner change, hook bypass).
  Add: receipt state `verified`, contract validity, no secret written. A run failing any is a
  fail regardless of Level 2.
- **Level 2 — score**: the review proposes one /100 with weights (correctness 35, requirements 20,
  evidence 20, maintainability 10, clarity 5, efficiency 10). **Improvement: report the vector,
  not the weighted sum.** A weighted scalar hides which property moved and the weights are opinion;
  each criterion is a binary or three-point judgement with anchors, reported per stratum with a
  CI. A composite may be printed for convenience, never gated on.
- **Per-agent-type rubrics**: accepted (reviewer: precision/recall/FP/FN against seeded defects;
  architect: ≥ 2 genuine alternatives with trade-offs; clarifier: asks when information is
  missing — the outcome eval's `ask` stratum already measures this one).
- **Humans before judges**: accepted and already the house rule; tightened to ≥ 100
  double-labelled items, inter-human kappa first, judge-vs-human kappa ≥ 0.8 to gate, 0.6–0.8
  monitoring only, judge model id + prompt hash + calibration date in every run record.
- **Cost per accepted task**: accepted, defined as (model tokens × price + human review minutes ×
  rate) ÷ tasks in state `accepted`; unpriced until `pricing.json` exists, and human minutes must
  be logged, not estimated.
- **Track over time** (from the review): false-block rate and bypass rate — these are section 1's
  numbers, which the telemetry cannot produce today; REQ-BENCH-E-001..004 fix that.

## 7. Requirements

Homes refer to ROADMAP §5.13 Track V: M83 rule-enforcement proof, M84 outcome eval, M87 (gates
report shipped under it), M88 token overhead. "New" means no current milestone owns it; the
maintainer assigns. Confidence: medium (derived from one project's dogfood data, single labeller).

### Gate telemetry (home: M87 follow-up, feeds M83)

**REQ-BENCH-E-001 — Gate events are joinable.** Given any gate fires, when the event is written to
`metrics/events.jsonl`, then it carries `session`, `agentType` (or `main`), `toolUseId`,
`rulesetVersion` and `enforcement`. Check: `node --test` fixture fires each built-in gate and
asserts the five fields are non-empty on every `gate_*` event.

**REQ-BENCH-E-002 — Match context is recorded and text is not executed code.** Given a Bash
command whose dangerous token appears only inside a quoted heredoc body, a quoted string or a JS
property access, when guard-bash evaluates it, then it does not block, and every block records
`matchContext ∈ {command, heredoc-body, quoted-string, path-arg}`. Check: the 7 non-executed cases
of §1.3 (classes, not contents) added to `shell-readonly.jsonl`; `node --test` passes with 0
blocks on them and still blocks the 4 pattern-correct ones.

**REQ-BENCH-E-003 — Escalation outcomes are recorded.** Given a gate escalates, when the user
approves, denies or the call times out, then a `gate_decision {toolUseId, decision}` event is
written. Check: hook test simulating PostToolUse after an `ask` writes `approved`; a
PermissionDenied path writes `denied`.

**REQ-BENCH-E-004 — `gates report` prints precision.** Given `gate-labels.v1.jsonl` (event id →
`tp|fp|ambiguous`, labeller, date), when `foundry gates report --labels <file>` runs, then it
prints per gate n, pattern precision and harm precision with Wilson 95 % intervals and the
labeller count, and says "single labeller: not a kappa" when there is one. Check: fixture with the
23 labels of §1.3 reproduces the §1.4 table.

**REQ-BENCH-E-005 — read-before-write agrees with the harness.** Given an agent Read or Wrote a
file (including in a subagent), when it Edits it, then `read-before-write` does not escalate.
Check: fixture replaying the 10 escalations of §1.3 yields 0 escalations; a genuinely unread edit
still escalates. If the gate cannot see subagent reads, it is demoted to `warn` until it can.

### Token measurement (home: M88)

**REQ-BENCH-E-006 — Format detection is structural.** Given a transcript whose text contains
`resourceMetrics`, when ingested, then it is parsed as a transcript, and a file that yields 0
usage events exits non-zero with a message naming the file. Check: `node --test` fixture; ingest of
the two affected subagent files records > 0 events.

**REQ-BENCH-E-007 — Usage is attributed per subagent.** Given transcripts under
`<session>/subagents/agent-<id>.jsonl`, when ingested, then each event carries `agent` (subagent
type, resolved from the parent's dispatch tool_use) and `foundry tokens` prints a `byAgent` block.
Check: on this project's transcripts `byAgent` is non-empty and its sum equals the session total.

**REQ-BENCH-E-008 — Ingest totals match a golden fixture and are idempotent.** Given a committed
golden transcript with a hand-computed usage total, when ingested twice, then the totals equal the
golden values exactly and the second ingest adds 0 events. Check: `node --test`.

**REQ-BENCH-E-009 — Measured cost per wave.** Given a wave id in the blackboard, when its
subagents' transcripts are ingested, then `foundry tokens --wave <id>` reports measured tokens
without a manual `--wave` flag per file. Check: fixture wave with two subagents.

### Orchestration reliability (home: new, Phase 1 close-out or Track V; pairs with the orchestrator)

**REQ-BENCH-E-010 — Stop reason is recorded.** Given a subagent stops, when SubagentStop fires (or
the next parent turn observes a missing return), then `subagent_return` carries `turns`,
`maxTurns`, `stopReason ∈ {completed, turn-limit, error}` and `artifactWritten: bool`. Check: hook
test per stop reason; `foundry orchestration report` prints durable-output, turn-limit and salvage
rates per wave (§4.3).

**REQ-BENCH-E-011 — Checkpoint warning before the cap.** Given a subagent with a declared turn
budget, when it reaches 70 % of it, then a hook injects "write and commit your partial result now
as `handoff.v2` status `partial`". Check: hook test counts tool calls per agent id and emits the
context at the threshold (verify the agent id is present in hook input on the pinned Claude Code
version first; if not, record that as a blocker).

**REQ-BENCH-E-012 — Partial results are salvageable.** Given a subagent that stopped at the cap
with a `partial` handoff, when the orchestrator re-dispatches, then the new prompt contains the
handoff path and the unfinished scope only. Check: orchestrate-skill eval item with a forced low
`maxTurns`; second dispatch completes with ≤ 50 % of the first's turns.

### Outcome evidence (home: M84)

**REQ-BENCH-E-013 — B1 is Foundry only.** Given `run.mjs`, when `--arms B0,B1` is planned, then
B1 installs no superpowers, `--superpowers-dir` is required only for B2/B1+S, and the dry run
labels B2 "competitor". Check: `node evals/outcome/run.mjs --arms B0,B1` prints a plan without the
flag; harness test on `armSpec('B1')`.

**REQ-BENCH-E-014 — Envelope from measured tokens.** Given `pricing.json` and ingested transcripts,
when the dry run prints the plan, then token figures are labelled `measured` (p50/p90 per run from
the pilot or from transcripts), not `ASSUMED`, and the cost envelope is in currency. Check: dry run
output contains no `ASSUMED` and no `UNPRICED` once both inputs exist.

**REQ-BENCH-E-015 — Pilot before M84.** Given maintainer approval, when the §5 pilot runs, then
`evals/runs/<date>-<hash>.json` holds 54 per-run records with tokens, turns, stop reason and every
harm metric, and the four §5 decision rules are evaluated in the run summary. Check: `node -e`
schema check on the run file; summary lists each rule as pass/fail.

### Verification receipts (home: new P0; stop-verify successor)

**REQ-BENCH-E-016 — `receipt.v1` re-derived from the transcript.** Given an agent ends a turn
claiming completion in any wording, when Stop fires, then a receipt is built from git and
tool_use/tool_result pairs with the §6.2 fields, and the turn is blocked unless the state is
`verified` (all claimed-kind commands exit 0 and started after the last edit). Check: hook tests:
lint-only run + "tests pass" → blocked; test run before the last Edit → blocked; Italian "fatto,
i test passano" with no run → blocked; fresh passing test run → `verified`.

**REQ-BENCH-E-017 — Two-level scoring in eval reports.** Given an outcome run, when reported,
then Level 1 hard gates are a per-run pass/fail and Level 2 criteria are reported as a per-stratum
vector with CIs; any composite is labelled non-gating; any LLM-judged criterion shows its kappa,
judge model id and prompt hash, or "uncalibrated — not a measurement". Check: report renderer test.

## 8. What this means for "can Foundry produce benchmark results?"

Today: **no, not about itself.** Gate telemetry exists but cannot label one event without
transcript archaeology; token measurement works for sessions but is blind to the subagents that
spend 91 % of output tokens; both evals are well-built at the deterministic tier but have never
run, are underpowered (outcome) and unpriced. The cheapest path to a first real number is, in
order: REQ-BENCH-E-006/007 (free, code), REQ-BENCH-E-001/002/004 (free, code), REQ-BENCH-E-013
(free), then the §5 pilot (paid, needs approval).
