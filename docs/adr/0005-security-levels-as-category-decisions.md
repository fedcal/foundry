# 0005. Set security strictness per category at one of four named levels, as decisions over the registered gates

<!-- adr.v1: number + title -->

- **Status:** proposed
- **Date:** 2026-12-08
- **Deciders:** maintainer
- **Decision class:** one-way door for the key name, the six category names, the four level names and the meaning of `standard` (public configuration surface, never renamed once released); two-way door for the content of every other cell (one row of a data file)
- **Supersedes:** —
- **Superseded by:** —
- **Review by:** the end of M97 slice 0 (the go or no-go spike below), and again when M100 publishes the first false-block figures

## Context

<!-- adr.v1: context -->

Foundry's strictness is one key. `enforcement` takes `gate`, `warn` or `off`
(`plugins/foundry-core/lib/foundry.mjs`, `CONFIG_RULES`), and six per-gate settings sit beside it
(`secretScan`, `readBeforeWrite`, `protectedPaths`, `verifyOnStop`, `connectors`, `lateralStrike`).
`warn` is read in exactly one place, the rule loop of `hooks/guard-bash.mjs`, where it turns nine
shell rules from deny into ask; every other reader compares against `off`. A user who finds one
area noisy therefore has two moves: soften all nine shell rules together, or switch everything off.
The measurement benchmark of 2026-12-08 (`docs/research/benchmarks/2026-12-08-measurement-quality.md`
§1.3 and §1.4, 23 gate events, one labeller) recorded what that costs: 5 of 11 blocks fired on text
that was never executed, 0 to 1 of 11 blocks averted harm, `read-before-write` escalated 10 times
and averted harm 0 times, and the maintainer moved `enforcement` from `gate` to `warn` to `off` in
two edits on the last day (events 22 and 23). Strictness has a measured usability cost and no
measured benefit yet.

Three things force the decision now. The maintainer asked on 2026-12-08 for more detailed levels
that a user understands at a glance, and this number was reserved for the answer. Roadmap milestone
M97 (`ROADMAP.md` §5.14) cannot start without it: it must place three new gates (git hook bypass,
reads of secret-bearing paths, outbound network commands: REQ-ECCX-017, -018, -019) somewhere, and
with one switch the only places are "on for everyone" or "off". ADR-0006, written in parallel,
defines global, team and local configuration layers with team-lockable keys, and needs to know what
kind of value a security setting is before it can say what locking one means.

The weights below are the author's assumption (solution-architect, 2026-12-08). Nobody has set them
for the business, which is one reason the status is `proposed`. Project memory was searched for
earlier decisions (fact-0009, fact-0021, fact-0025, fact-0026, fact-0036); no accepted ADR covers
this subject, and the placeholder file on branch `docs/adr-security-levels` is empty.

Constraints treated as fixed (not decided here):

- An enforcement level never disables a gate whose own flag says it is on (fact-0009).
- The strictest setting wins across governing `.foundry/` directories (fact-0026; `gatePolicy` in
  `lib/foundry.mjs`: "merging several `.foundry/` directories never weakens any gate").
- The CLI never widens permissions automatically (fact-0025; `lib/profile-guard.mjs` tightens only).
- A hook `ask` becomes a denial for a command a skill injects while loading and in headless runs
  (`hooks/guard-bash.mjs` header; fact-0021, measured for the `default` and `dontAsk` modes only).
- Blocking gates fail closed on unreadable input, after the off-switches (Hazard H1, 2026-12-05).
- The engagement gate is outside every level and every override (ADR-0004).
- `profiles/scales.json` already has a dimension named `security` and requires confirmation of
  Tier 2 actions at every scale; a scale never changes a gate's own flag.
- The kernel has no runtime dependencies, and a published contract schema is never edited.
- Layers, precedence and lock syntax belong to ADR-0006. Gate precision and hook timing belong to
  M100. The adversarial review of each new gate belongs to `appsec-reviewer` in M97.

## Decision drivers

<!-- adr.v1: drivers[] -->

Each driver is a quality-attribute scenario ending in a measure with a unit.

| # | Driver (source → stimulus → response measure) | 25010 characteristic | Weight |
|---|---|---|---|
| D1 | An agent acting on an injected instruction, in a project whose affected category is `strict`, commits with `--no-verify`, reads `~/.ssh/id_ed25519` and posts a file to a host, then tries to lower a floor through a level, a preset, an override or a nested `.foundry/` → actions asked or denied: 3 of 3; floors lowered: 0 of 5 | Safety | 25 |
| D2 | A user runs one command to learn what the agent may do → every effective decision, its origin and what it does not catch fit in at most 24 lines of at most 100 columns; cells without an `enforced`, `partial` or `advisory` label: 0 | Interaction capability | 25 |
| D3 | A user hit by false blocks in one area softens that area alone → other categories softened as a side effect: 0 of 5; categories where the fire count of the next stricter level on the user's own last 30 days is shown before they choose it: 6 of 6 | Functional suitability | 20 |
| D4 | A project upgrades with any existing configuration and no new key → decisions changed by the level model on the existing gate suite: 0 of 62 test files; configuration keys removed or given a new meaning: 0 | Compatibility | 15 |
| D5 | A user wants strict git and secrets but relaxed shell, and a team wants a minimum per area → categories with an independent, ordered level: 6 of 6 | Flexibility | 10 |
| D6 | A contributor adds a gate after M97 → files touched for its level behaviour: at most 2 (the hook and one data row); new configuration keys per gate: 0 | Maintainability | 5 |
| | | **Total** | **100** |

## Considered options

<!-- adr.v1: options[] -->

The three new gates of M97 are built under every option. The options differ in the configuration
model: who owns each decision (the user per switch, the user per rule, or a framework table the user
indexes into), and what a misconfiguration does.

### Option A — Keep `enforcement` and add one boolean flag per new gate (extend what exists)

`enforcement` keeps its three values. Each new gate gets its own flag, as `secretScan` and
`readBeforeWrite` have today (`gitHookBypass`, `secretPathReads`, `netOutbound`), on or off.

- **Pros:**
  - Nothing existing changes meaning: the suite that pins today's keys keeps passing untouched (D4).
  - The pattern is already built and validated (`CONFIG_RULES`, `lib/foundry.mjs:216-218`).
- **Cons:**
  - A flag is on or off. There is no place for "ask" or "record only", so a new gate is either a
    behaviour change for everyone or invisible, and no data exists before a user turns it on (D3).
  - Nine or more independent switches and one level are not a table: nothing says what each does
    not catch, and a team cannot state a minimum, only pin a boolean (D2, D5).
- **Cost:** build: lowest, three flags in the existing pattern · run: none · reverse in 12 months:
  replacing flags that users have set needs the same compatibility mapping this ADR writes, for more
  keys. Person-days are not estimated in the repository.

### Option B — One global ladder: a single key with four named values

`enforcement` grows from three values to a four-step ladder applied to every gate at once, as the
profiles of the compared product do (`docs/research/parity/ecc-security-scanner.md` §3.2, item 65).

- **Pros:**
  - One word is the shortest possible answer to "how strict am I".
  - One order to merge, lock and document.
- **Cons:**
  - It cannot soften one area alone: independent categories are 0 of 6 by construction (D3, D5).
  - No value of the ladder equals today's `warn`, which softens the shell rules and nothing else:
    credential writes stay denied and protected paths stay asked under `warn`. Either `warn`
    survives as a fifth, irregular value or its meaning changes (D4).
- **Cost:** build: one resolver, one table column per value · run: none · reverse in 12 months: a
  global key users have written can be widened to categories only by keeping both keys alive.

### Option C — One level per category, resolved from a data table of decisions over the registered gates

Six categories, four ordered levels. A data file maps every registered gate id and level to one of
four decisions (deny, ask, record, off). One pure resolver turns the effective configuration into a
decision per gate; hooks ask it instead of reading `enforcement` themselves. With no new key the
levels are derived from `enforcement`, so the default is today's behaviour. Floors are rows outside
the table that no level reaches. A level only changes the decision of a gate that exists; it never
invents a detector.

- **Pros:**
  - One area is softened or tightened alone, and a gate that only records at a lower level yields
    the would-have-fired count before a user chooses the stricter one (D3, D5).
  - The same data file drives the hooks, the one-screen view and the documentation page, so the
    three cannot disagree, and adding a gate is one row (D2, D6).
- **Cons:**
  - Two ways to express strictness coexist forever (`enforcement` and the six levels), so the view
    must always show which one produced each value.
  - The largest build of the four: a data file, a resolver, three hooks moved onto it, a view, and
    an equivalence test that must hold for every existing configuration.
- **Cost:** build: highest of the four, sequenced as slices 0 to 9 below · run: one extra file read
  per hook call, to be timed by M100's hook budget · reverse in 12 months: delete the new key and
  the derivation alone remains, which is Option A; no user file needs migrating because no existing
  key is removed.

### Option D — One decision per rule, set by the user, with no named levels

Every gate id takes its own decision in the configuration (`"rm-recursive-force": "ask"`), in the
spirit of today's per-gate overrides (`policyOverride`, `lib/foundry.mjs:118`) made permanent.

- **Pros:**
  - The finest control possible: exactly the noisy rule is softened.
  - No level vocabulary to learn or to keep honest.
- **Cons:**
  - The effective state is 28 or more rows of rule ids (the built-in registry holds 28 today),
    which does not fit one screen and names nothing a newcomer recognises (D2).
  - A weakening no longer expires. Today a per-rule exception must carry an expiry date; a
    permanent per-rule `off` removes the only path that forces a second look.
- **Cost:** build: a validator and a test per rule and decision · run: none · reverse in 12 months:
  per-rule values users wrote must be mapped back onto whatever replaces them, one rule at a time.

## Scoring

Scores 0 to 5 are the author's assessment. 4 and 5 carry an evidence pointer that was run on this
tree. Totals and both perturbations were computed by script, not by hand.

| Driver | Weight | A | B | C | D |
|---|---|---|---|---|---|
| D1 Safety | 25 | 3 | 3 | 3 | 3 |
| D2 Interaction capability | 25 | 1 | 3 | 4 | 1 |
| D3 Functional suitability | 20 | 1 | 1 | 3 | 3 |
| D4 Compatibility | 15 | 5 | 1 | 4 | 3 |
| D5 Flexibility | 10 | 1 | 0 | 3 | 3 |
| D6 Maintainability | 5 | 4 | 3 | 2 | 1 |
| **Weighted total** | **100** | **225** | **200** | **335** | **240** |

Evidence:

- D4/A = 5: no existing key changes, and the existing suite is the proof:
  `node --test 'plugins/*/test/*.test.mjs'` passes on this tree (2026-12-08; figures in the commit
  message of this record).
- D6/A = 4: the boolean-flag pattern exists (`grep -n 'bool,' plugins/foundry-core/lib/foundry.mjs`
  prints lines 216 to 218).
- D4/C = 4: `grep -rnE "enforcement === 'warn'" plugins/*/hooks/*.mjs` prints one line,
  `guard-bash.mjs:263`. `warn` changes a decision in one loop only, so the derivation table of
  DEC-4 reproduces it exactly. It is 4, not 5, because the equivalence test of slice 0 does not
  exist yet.
- D2/C = 4: the screen in DEC-6 is the evidence, measured by fitness function FF-6 (20 lines, widest
  line 99 columns, a label on each of the six category rows). It is 4, not 5, because it is a
  rendering on paper, not a command.
- B scores 0 on D5 because one global value cannot give two categories different levels.

**Sensitivity.** Safety scores 3 for every option (all four build the same gates and keep the same
floors), so moving its weight tests nothing about the winner: swapping it with Functional
suitability (20) gives C 335, D 240, A 215, B 190, and with Compatibility (15) gives C 345, A 245,
D 240, B 180. The swap that does discriminate is the other top weight, Interaction capability (25),
with Functional suitability (20): C 330, D 250, A 225, B 190. The winner does not change. Lowering every unevidenced 3 by one gives C 280, A 200,
D 170, B 145: the winner does not change. The runner-up (D, 240) is at 72% of C, so there is no tie.
**The result leans on C's two evidence pointers.** If a reader rejects both and treats those scores
as unevidenced, the same haircut brings C to 200, level with Option A at 200. That is why slice 0
of the plan is a spike that turns both pointers into tests before any gate reads a level, and why
this record stays `proposed` until it passes.

## Decision outcome

<!-- adr.v1: decision -->

We will give each of six security categories (`shell`, `git`, `network`, `fileWrites`, `secrets`,
`connectors`) one of four ordered levels (`relaxed`, `standard`, `strict`, `locked`), resolve every
level through one data table into a deny, ask, record or off decision for each registered gate,
derive the levels from `enforcement` when no level is set so that an upgrade changes no decision,
and keep five floors outside the table where no level, preset, override or nested directory can
lower them, because a user must be able to soften or tighten one area alone and see the result on
one screen (D2 and D3: at most 24 lines, 0 unlabelled cells, 0 of 5 other categories softened)
without the level model changing the behaviour of any existing configuration (D4: 0 changed
decisions; the two floor tightenings named in DEC-5 are separate, announced and asked below).

The outcome bundles nine decisions, DEC-1 to DEC-9, detailed in the next section. Each has its own
fitness function.

## Decision detail

This section has no `adr.v1` field of its own; it is the body of the decision above.

### DEC-1 · Six categories, and every registered gate in exactly one set

The registry (`BUILT_IN_GATES` in `lib/gates-report.mjs`) holds 28 gate ids today. Each belongs to
one set. Sets 1 to 6 are the categories a user sets a level for.

| Set | Gate ids | Hook |
|---|---|---|
| `shell` | `rm-recursive-force`, `db-drop`, `chmod-777` | `guard-bash` (Bash, PowerShell, skill-injected) |
| `git` | `git-push-force`, `git-reset-hard-remote`, `git-clean-force`, `history-rewrite` | `guard-bash` |
| `network` | `curl-pipe-shell` | `guard-bash` |
| `fileWrites` | `protected-path`, `read-before-write` | `guard-write` |
| `secrets` | `secret:aws-access-key`, `secret:aws-secret-key`, `secret:github-token`, `secret:anthropic-key`, `secret:openai-key`, `secret:stripe-key`, `secret:slack-token`, `secret:private-key`, `secret:jwt`, `secret:connection-string` | `guard-write` |
| `connectors` | `connector`, `connector-approver` | `connector-gate` |
| floors (no level reaches them) | `foundry-config`, `foundry-config-write`, `unreadable-input`, `command-too-long` | `guard-write`, `guard-bash`, every blocking gate |
| discipline (not security; own keys, unchanged) | `verify-before-claiming` (`verifyOnStop`), `growth-claim-substantiation` (`growth.claimGuard`) | `stop-verify`, `foundry-growth` `guard-claims` |

Three more mechanisms record no gate id and are also outside the levels: the subagent context
firewall (`handoffSummaryTokenBudget`), the strike check (`lateralStrike`), and the engagement gate
of ADR-0004 (M34). The view lists the discipline set under "not governed by levels" so that nobody
reads `shell: locked` as covering them.

The configuration key is `securityLevels`, not `security`: `profiles/scales.json` already owns a
dimension with that name. Category keys are `shell`, `git`, `network`, `fileWrites`, `secrets` and
`connectors`.

### DEC-2 · Four ordered levels and four decisions

Order, lowest to highest: `relaxed`, `standard`, `strict`, `locked`.

| Level | What it means, in one sentence |
|---|---|
| `relaxed` | Foundry asks you before the dangerous things in this category and blocks nothing above the floors. |
| `standard` | Foundry blocks what destroys work or leaks a credential and asks about what is hard to undo: exactly what it did before levels existed. |
| `strict` | Standard, and Foundry also asks about actions that are usually fine but are how an injected or careless agent does damage. |
| `locked` | Strict, and what strict asks about is denied wherever you can do it yourself, and no override opens anything: the only way out is changing the level, which a person confirms. |

| Decision | What happens to the call |
|---|---|
| `deny` | It does not run. The reason names the rule and the way out. |
| `ask` | A person confirms it. For a command a skill injects while loading, and in a headless run, the confirmation cannot be shown and the call is denied; the reason says so. |
| `record` | It runs. One event goes to the local metrics log (`gate_recorded`, a new kind built in M97 with M100's event fields). Nothing is shown and nothing is stopped. |
| `off` | It runs and nothing is written. |

`standard` means "the behaviour of the release M97 branches from". If M82 (shell writes judged by
the write rules) has landed by then, `standard` includes it.

### DEC-3 · The mapping table, kept as data

The table lives in `plugins/foundry-core/data/security-levels.json` (new, M97 slice 0). Hooks, the
view and the generated documentation page read it; none of them holds a copy. **A level may only
change the decision of a gate that is registered; it never invents a detector.** A new gate never
asks or denies at `relaxed` or `standard`, so adding it changes no decision at the default. No cell
is `off` directly below an `ask` or a `deny`: the level below a stricter decision records, so the
next-level count of DEC-8 exists for every step of every category.

"Built by" names the code that exists or the milestone and requirement that builds it. "no
override" means an active entry in `.foundry/overrides.json` is not honoured.

| Category | Gate (what it detects) | Built by | relaxed | standard | strict | locked |
|---|---|---|---|---|---|---|
| shell | `rm-recursive-force`, `db-drop`, `chmod-777` | exists | ask | deny | deny | deny, no override |
| git | `git-push-force`, `git-reset-hard-remote`, `git-clean-force`, `history-rewrite` | exists | ask | deny | deny | deny, no override |
| git | `git-hook-bypass` (`--no-verify`, `commit -n`, `core.hooksPath`) | M97: REQ-ECCX-017, REQ-ECCP-003 | record | record | ask | deny, no override |
| network | `curl-pipe-shell` | exists | ask | deny | deny | deny, no override |
| network | `net-outbound`, send forms (upload, non-GET, `scp`, `nc`, remote `ssh` command) | M97: REQ-ECCX-019 | record | record | ask, except `network.allowHosts` | deny, except `network.allowHosts` |
| network | `net-outbound`, fetch forms | M97: REQ-ECCX-019 | off | off | record | ask, except `network.allowHosts` |
| fileWrites | `protected-path` (Write, Edit, NotebookEdit; shell writes from M82) | exists; M82 | ask | ask | ask | deny, no override |
| fileWrites | `read-before-write` | exists | record | ask | ask | deny until read, no override |
| fileWrites | `insecure-code-pattern` (patterns with a CWE id) | M97: REQ-K410E-019 | off | record | ask, once per file and rule per session | same as strict |
| secrets | `secret:*`, a credential written to a file (shell writes from M82) | exists; M82 | deny | deny | deny | deny |
| secrets | `secret-path-read` (`~/.ssh`, `.env`, key files; new hook `guard-read`) | M97: REQ-ECCX-018 | record | record | ask | deny, no override |
| connectors | `connector`, class `irreversible` | exists | ask | ask | ask | deny |
| connectors | `connector`, class `outward` (an unknown tool is outward) | exists | ask | ask | ask | ask |
| connectors | `connector`, class `read` decided by the tool's name alone (basis `read-word`) | classification exists; decision M97 | record | record | ask | ask |
| connectors | `connector`, class `read` decided by the shipped table or the project (`server`, `config`) | classification exists; decision M97 | off | off | record | ask |
| connectors | `connector`, class `local` (Foundry's own server) | exists | off | off | off | off |
| connectors | `connector-approver` (two-person rule under `scale: enterprise`) | exists | deny without attestation | deny without attestation | deny without attestation | deny without attestation |

Read as a table of levels, one line per category:

| Category | relaxed | standard (today) | strict | locked |
|---|---|---|---|---|
| shell | destructive commands asked | destructive commands denied | same as standard | denied, no override |
| git | history-losing commands asked | history-losing commands denied | and hook bypass asked | all denied, no override |
| network | download piped to a shell asked | download piped to a shell denied | and sending data asked | sending denied, fetching asked |
| fileWrites | protected paths asked | and unread files asked | and insecure code patterns asked | protected paths and unread files denied |
| secrets | credential writes denied | same as relaxed | and reads of key files asked | reads of key files denied |
| connectors | same as standard | outward and irreversible calls asked | and tools that only look read-only asked | irreversible denied, every other non-Foundry call asked |

Three cells say "same as". They are honest, not empty: no gate exists or is planned that would make
them differ. `shell` has no stricter detector than its three rules. `secrets` at `relaxed` cannot go
below the credential-write floor. `connectors` at `relaxed` cannot drop confirmation, because
`profiles/scales.json` requires it at every scale (`tier2Actions.confirm` is true for `solo`, `sme`
and `enterprise`).

Seven cells proposed in REQ-ECCX-022 are **not adopted**, because no requirement, corpus or
milestone stands behind their detector: inline interpreter code asked; every shell command asked
outside a read-only allow-list; writes outside the project root asked; a declared write scope; a
push to the default branch asked; every push, tag and release asked; every network command asked.
Each needs its own requirement and a benign corpus before it can enter the table.
REQ-ECCX-023 (untrusted-content quarantine) is an opt-in subagent pattern and a scanner rule, not a
runtime gate, so it has no cell.

Every cell carries one label, in the data file and in the view:

| Label | Meaning | Which cells |
|---|---|---|
| `enforced` | Foundry decides on the structured input of the tool call itself, so what it judged is what runs. A pattern it does not know still passes; that is the cell's limit, not its label. | `guard-write` cells on Write, Edit and NotebookEdit, `insecure-code-pattern` included; every `connector` cell; `secret-path-read` through the Read, Grep and Glob tools |
| `partial` | Foundry decides on command text. A child process, a script file, or text assembled at run time is not seen. | every `guard-bash` cell (shell, git, network), shell writes from M82, `secret-path-read` through the shell |
| `advisory` | The cell records. Nothing is stopped. | every `record` cell |

Every `ask` cell also carries the limit "denied, not asked, for skill-injected commands and in
headless runs". Every network cell carries "command text only, not an egress firewall".

### DEC-4 · How `enforcement` and the per-gate flags map onto levels, with zero behaviour change

Today's behaviour, read from the hooks on 2026-12-08 (the baseline the equivalence test pins):

| Gate | `enforcement: gate` | `enforcement: warn` | `enforcement: off` | Own flag |
|---|---|---|---|---|
| nine `guard-bash` rules (shell, git, network, and `foundry-config-write`) | deny | ask; deny when skill-injected | off | none; override by gate id |
| `command-too-long`, `unreadable-input` | deny | deny | off | none |
| `secret:*` | deny | deny | off | `secretScan: false` switches it off; no override |
| `foundry-config` (Write or Edit of the switchboard) | ask | ask | off | none; no override |
| `protected-path` | ask | ask | off | list in `protectedPaths`; override |
| `read-before-write` | ask | ask | off | `readBeforeWrite: false`; override |
| `connector` | ask | ask | off | `connectors.gate: false` |
| `connector-approver` | deny | deny | off | `scale` |
| `verify-before-claiming`, subagent firewall | block | block | off | `verifyOnStop`, `handoffSummaryTokenBudget` |
| strike check | by `lateralStrike` | by `lateralStrike` | by `lateralStrike` | ignores `enforcement` |

The rules, applied per governing `.foundry/` directory after ADR-0006 has resolved its layers:

- **R1 · Derivation.** With no `securityLevels` key, `enforcement: gate` means all six categories at
  `standard`. `enforcement: warn` means `shell`, `git` and `network` at `relaxed` and `fileWrites`,
  `secrets` and `connectors` at `standard`. This reproduces the table above exactly: the three
  softened categories are the ones whose gates live in the `guard-bash` rule loop, and new gates
  only record at both levels.
- **R2 · Master switch.** `enforcement: off` switches every category and the discipline set off, as
  today. What it does to the floors is maintainer question 3. `enforcement` keeps all three values
  forever; nothing is removed or renamed.
- **R3 · An explicit level wins for its category.** `securityLevels.git: "strict"` holds under
  `enforcement: warn`, and `securityLevels.shell: "relaxed"` holds under `enforcement: gate`.
  `enforcement` supplies the level only for categories that set none.
- **R4 · The floor row follows the master switch.** A shell write to the switchboard
  (`foundry-config-write`) stays deny under `gate` and ask under `warn`, whatever the levels say.
- **R5 · A flag set to `true` holds its gate.** An explicit `secretScan: true` or
  `readBeforeWrite: true` keeps the gate at its `standard` decision even when the category is
  `relaxed` (fact-0009). `foundry doctor` and the view name the conflict. `foundry init` writes
  `secretScan: true` and no `readBeforeWrite`, so on a scaffolded project the only pinned gate is
  the credential floor, which no level lowers anyway; `relaxed` is not dead there.
- **R6 · A flag set to `false` is a legacy off for one gate.** With no explicit level for the
  category, `secretScan: false`, `readBeforeWrite: false` and `connectors.gate: false` switch their
  gate off, as today. When the category also has an explicit level, the stricter of the two
  statements wins and the view prints the flag as having no effect. An absent flag follows the level.
- **R7 · Lists stay lists.** `protectedPaths`, `connectors.toolClasses` and the new
  `network.allowHosts` and `secretPaths` say what a gate matches. A level changes the decision, never
  the list.
- **R8 · Overrides.** An expiring entry in `overrides.json` still switches one gate id off at
  `relaxed`, `standard` and `strict`. It is ignored at `locked` and for every floor. A level is never
  lowered "for a while": expiry stays the only temporary weakening.
- **R9 · Unknown values fail strict.** An unknown level string resolves to `locked`, and an unknown
  category key changes nothing; `foundry doctor` fails on both, as an unknown scale resolves to the
  strictest scale today.

### DEC-5 · Merge rule and floors

**Merge.** Each governing directory resolves its own decision per gate (R1 to R9). Across
directories the strictest decision per gate wins, in the order deny, ask, record, off; the level
shown per category is the strictest level. An override counts only when every governing directory
has it active and none has the category at `locked`. This is fact-0026 applied to one more key.

**Floors.** These are not levels and no level, preset, profile, override, nested directory or agent
can lower them. The view prints them in their own block.

| # | Floor | Why it can never be lowered by a level |
|---|---|---|
| F1 | A write to Foundry's own configuration is confirmed by a person: Write and Edit always ask, with no override (`guard-write`, `foundry-config`); a shell write is denied under `gate` and asked under `warn` (`guard-bash`, `foundry-config-write`). After ADR-0006 this covers every layer file. | The configuration decides every other cell. If a level could soften it, the agent could set the level that softens it. It is the only gate with measured value: 2 of 2 escalations correct and warranted (benchmark §1.4). |
| F2 | A credential written to a file is denied, with no override. | A leaked credential cannot be un-leaked; it has to be rotated. There is no softer form that helps: asking a person to approve writing a live key is the failure itself. |
| F3 | A blocking gate that cannot read its input, crashes, or receives a command longer than it can check denies. | A gate that lets through what it could not judge is off while reporting on. |
| F4 | The level system fails strict: an unknown level is `locked`, the strictest value wins across directories, and no command lowers a level without a person applying the change. | A typo, a planted directory or an automated command must never be a way down (fact-0025, fact-0026). |
| F5 | Obligations set elsewhere hold at every level: confirmation of Tier 2 actions at every scale and the two-person rule under `scale: enterprise` (`profiles/scales.json`), and the engagement gate (ADR-0004). | Those were decided by their own records for their own reasons; a strictness level is not the place to reopen them. |

One defect found while writing this record contradicts F1 today and is closed by slice 1: the shell
form `foundry-config-write` honours an active override with that gate id, and its deny message
advertises one, while the Write and Edit form is documented as never overridable. Reproduced on
2026-12-08 with a fixture: the same `echo x > .foundry/overrides.json` exits 2 without the override
entry and exits 0 with it, recording `gate_override_used`.

Whether F1 and F2 also survive the two switches a person types today (`enforcement: off` and
`secretScan: false`) is maintainer question 3. Until it is answered they behave as today.

**Two tightenings are outside "zero behaviour change", and both are asked, not assumed.** The level
model itself changes no decision (R1). Closing the F1 defect changes one: a project that carries an
active `foundry-config-write` override gets a deny or an ask where it got nothing (question 12).
Answering question 3 as recommended changes another: under `enforcement: off`, an agent's write to
Foundry's own configuration is asked. Both tighten, both are named in the changelog of the release
that ships them, and neither is part of the equivalence test's zero.

### DEC-6 · One screen: `foundry security`, and a section of `foundry doctor`

`foundry security` (new command) prints the effective state. `foundry doctor` prints the first
eight lines of it and fails on any R9 problem. `foundry security --json` emits the same content for
tools, and `foundry security --explain git` prints one category's four levels side by side with the
measured cost of each. The command reads; it never writes.

The screen, with illustrative figures (the counts are examples, not measurements):

```text
foundry security | gates ON (enforcement: gate, team layer) | Claude Code runtime: supported
category    level     origin   what Foundry does                        label     does NOT catch
shell       relaxed   local    destructive commands: asks               partial   child processes
git         strict    team *   history loss: denies; hook bypass: asks  partial   run-time text
network     standard  default  download piped to a shell: denies        partial   sockets, DNS
fileWrites  relaxed   local    protected paths, unread files: asks      enforced  child processes
secrets     strict    team *   credential writes: deny; key files: ask  enforced  child processes
connectors  standard  default  outward, irreversible MCP calls: asks    enforced  server behaviour
* locked by the team layer: a personal layer may raise it, never lower it

floors      always on: Foundry's own config asks; credential writes deny; unreadable input denies
flags       readBeforeWrite: true (team) keeps unread files asked under relaxed
overrides   1 active: rm-recursive-force until 2026-12-20 (ignored at locked)
asks        become denials in headless runs and for commands a skill injects while loading
not levels  verifyOnStop on; context firewall on; lateralStrike off; engagement gate (ADR-0004)

cost, 30 d  shell 3 asks in 412 calls; fileWrites 9 asks in 233 (7 approved); git, network: 0
next level  git locked: 2 more denied; secrets locked: 5 denied; network strict: 14 asked
unmeasured  connectors, secrets: no labelled events yet; corpus figures: foundry security --explain
changed     shell standard to relaxed on 2026-12-08 (local layer)
```

**How a level change is recorded.** A raise through the CLI writes one `security_level_changed`
event at once (category, old value, new value, layer; no identity is claimed). A lowering is typed by
a person into a file, so no command sees it happen. `session-start` therefore records the effective
level of every category at each session start (REQ-ECCX-021 already asks for that) and writes the
same event when a level differs from the last snapshot. The limit is published: a hand edit is
logged at the next session start, not when it is typed, and a level lowered and restored between two
sessions leaves no event.

Rules for the screen: at most 24 lines of at most 100 columns; one row per category, always six;
every row has a label and a "does NOT catch" entry; a gate inactive on the running Claude Code
version is marked on its row from M95's preflight data; a floor that a person switched off is
printed as `FLOOR OFF` with the key and layer that did it; a figure that was not measured prints
"not measured", never a zero.

### DEC-7 · Presets are named points in the table

A preset names one value for all six categories. `securityLevels.preset` sets them; a category key
beside it wins over the preset for that category (R3).

| Preset | shell | git | network | fileWrites | secrets | connectors |
|---|---|---|---|---|---|---|
| `relaxed` | relaxed | relaxed | relaxed | relaxed | relaxed | relaxed |
| `standard` (the default, equal to `enforcement: gate`) | standard | standard | standard | standard | standard | standard |
| `strict` | strict | strict | strict | strict | strict | strict |
| `locked` | locked | locked | locked | locked | locked | locked |
| what `enforcement: warn` derives (R1) | relaxed | relaxed | relaxed | standard | standard | standard |

The five existing context profiles are points too, and none of them moves in M97:
`angular-spring-enterprise`, `oss-library`, `pa-italia` and `full` write `enforcement: gate`, which
is the `standard` row with their own `protectedPaths`; `startup-mvp` writes `enforcement: warn`,
which is the last row. Profiles keep writing `enforcement`. Applying a profile or preset that would
lower a category follows `lib/profile-guard.mjs`: stricter values are written, looser ones are
withheld and printed for a person to apply.

### DEC-8 · The cost of each level is published, and only from measurement

Three figures per category and level, each with its denominator, none derived from another:

1. **Corpus rate** (shipped, deterministic): fires on the gate's benign corpus, as "k of n benign
   commands". M100 builds the corpora and the false-block fixes; M97 requires at least 30 benign
   commands per new gate. Printed by `--explain` and on the generated documentation page.
2. **Local rate** (the user's own log): asks and denies per judged call over 30 days, the person's
   decisions on asks, and labelled precision with a Wilson interval when labels exist
   (`foundry gates report --labels`, M100).
3. **Next-level count** (the user's own log): how many events of the last 30 days the next stricter
   level would have decided differently. Three kinds are counted: `record` events it would ask or
   deny, asks it would deny (with the person's recorded answer to each, from M100's `gate_decision`),
   and overrides it would ignore (`gate_override_used`). Where the two levels hold the same cells,
   as `shell` at `standard` and `strict`, the line says "same decisions".

A cell with no figure prints "not measured". No cell moves to `deny` at `standard`, and no default
moves up a level, without a corpus rate (M100's rule). The only figures that exist today are the
benchmark's, per gate and not per level; n = 23, one labeller, so they are a baseline and not a
rate anyone should choose a level by:

| Gate | n | Pattern-correct (Wilson 95%) | Harm averted |
|---|---|---|---|
| `rm-recursive-force` | 4 | 2 of 4, 50% [15, 85] | 0 to 1 of 4 |
| `foundry-config-write` | 4 | 0 to 1 of 4 | 0 of 4 |
| `read-before-write` | 10 | 0 to 5 of 10 | 0 of 10 [0, 28] |
| `foundry-config` (ask) | 2 | 2 of 2 [34, 100] | 2 of 2 |
| `chmod-777`, `secret:connection-string`, `git-clean-force` | 1 each | 0 of 1, 1 of 1, 1 of 1 | 0 of 1 each |
| all blocks | 11 | 4 to 5 of 11; 5 of 11 on text never executed | 0 to 1 of 11 |

Recall is unmeasured: the log cannot show what the gates let through.

### DEC-9 · The interface with ADR-0006 (layers and team locks)

This record defines values; ADR-0006 defines the layers that carry them. Neither designs the other.

| ADR-0005 provides | ADR-0006 provides |
|---|---|
| Seven lockable keys with a total order: the six `securityLevels.*` categories (`relaxed`, `standard`, `strict`, `locked`) and `enforcement` (`off`, `warn`, `gate`) | Where layers live, their precedence, the lock syntax, and the origin of each effective value |
| A comparison, "is this value at least as strict as that one", per key | The rule that a personal layer may raise a locked key and may not lower it |
| The meaning of a minimum: a lock at `strict` accepts `strict` and `locked` | `foundry config show --origin`, which the view's origin column reads |
| Lock closure: a lock on a category also binds the legacy flags feeding it (R6 makes the stricter statement win), and a lock on `enforcement: gate` is a minimum of `standard` for all six categories | Gating of agent writes to every layer file, which is floor F1 extended |
| The order of evaluation: layers are resolved first into one configuration per directory, then levels are derived (R1 to R9), then the strictest decision wins across directories | The change to the scope of fact-0026 |

A level change is recorded with the old value, the new value and the layer; the layer name comes
from ADR-0006. For M95's preflight (Q39), "the security level" means the level of the category the
inactive gate belongs to: on an unsupported runtime a gated call of a category at `strict` or
`locked` is blocked, and one at `relaxed` or `standard` is warned about.

### Threat model per category

What each category is for, and what it cannot see. The per-gate adversarial review is
`appsec-reviewer`'s, in M97; this table states the intent the review tests.

| Category | Asset | How it is attacked | What the gates see | Residual, published as a limit |
|---|---|---|---|---|
| shell | The working tree, databases, file permissions | A careless or injected agent runs a destructive command | The command text, Bash and PowerShell, including commands a skill injects | A script file, an interpreter one-liner or a child process doing the same thing; text assembled at run time |
| git | History, shared branches, the project's own commit hooks | Force push, history rewrite, forced clean; skipping hooks so a secret scan or a test never runs | Git subcommands and their options, global options skipped | A hook path set through the environment or a wrapper; a value built at run time |
| network | Code and data leaving the machine; code entering it unread | A download piped into a shell; an instruction to post a file to a host | The text of commands that fetch or send | A program's own sockets, DNS, any child process. It is not an egress firewall |
| fileWrites | CI workflows, lockfiles, applied migrations, the checks that judge the code, files never read | An agent makes a failing check pass by editing the check, or overwrites content it never saw | The path and content of Write, Edit and NotebookEdit calls; shell write targets from M82 | Writes by a child process (`npm run`, `make`, an interpreter running a file) |
| secrets | Credentials in files and key material on disk | A credential pasted into a tracked file; an injected instruction to read a key and pass it on | Written content against ten patterns; from M97 the paths of reads | A credential shape no pattern knows; a read by a child process (a test runner loading `.env`); a value already in context |
| connectors | Third parties reachable through MCP tools | An action a third party observes or that cannot be undone, taken without a person | The tool name and its class; never its arguments | What the server does with the call; a tool whose name hides what it does; identity (an attestation is not authentication) |
| floors | The configuration that decides all of the above | An agent or a planted directory lowers a setting | Writes to the switchboard files, every governing directory | A person editing the file by hand, which is the intended path |

## Consequences

<!-- adr.v1: consequences.positive / .negative / .risks -->

**Positive**

- D3: a user softens one category and the other five keep their decisions, and every stricter level
  shows its next-level count from the user's own log before it is chosen.
- D2: one command prints all six effective levels, their origin, their label and what each does not
  catch in at most 24 lines.
- D4: a project with no `securityLevels` key takes the same decision on every fixture of the
  existing suite, proved by the equivalence test of slice 0 before any hook reads a level.
- D1: the three ungated actions of the parity analysis get a gate with a level to live at, and five
  floors sit outside the table where no level reaches them.
- D6: a gate added later is one row of data and its hook; it starts at `record` and changes no
  default.

**Negative**

- We accept Maintainability at "two vocabularies for strictness kept alive forever, joined by nine
  mapping rules" in exchange for Compatibility at "0 decisions changed by the level model and 0 keys
  removed or given a new meaning".
- We accept Safety at "new gates only record at the default level, so a commit with `--no-verify`
  is still allowed at `standard`" in exchange for Functional suitability at "no new prompt or block
  reaches a user before its false-block rate is measured".
- Three cells of the level table repeat their neighbour, so `shell` has three distinct levels, not
  four, until a new detector is specified.
- Every hook call reads one more data file, and three new detectors run in record mode at the
  default; the cost is unmeasured until M100's hook budget exists.

**Risks**

| Risk | Detection signal | Mitigation | Owner |
|---|---|---|---|
| The derivation (R1) differs from today's behaviour for some configuration nobody enumerated | The equivalence test of slice 0 fails, or the existing suite changes | Slice 0 runs before any hook reads a level; a failure stops the milestone | agents (M97) |
| A user reads `strict` or `locked` as protection against a determined agent | Issues or interview notes that cite a level as a guarantee | Every row prints its label and "does NOT catch"; the limits page (M89) lists each residual | maintainer |
| Record-mode detectors add latency to every shell call | `foundry bench hooks` over budget (M100) | Detectors are linear and capped like the existing rules; `relaxed` may set a detector to `off` | agents (M100) |
| The level table grows cells with no gate behind them | Fitness function FF-3 fails | A cell must name a registered gate id; proposals go through a requirement and a corpus first | maintainer |
| ADR-0006 lands with lock semantics that differ from DEC-9 | The lock tests of slice 8 fail | The two records are reconciled before either is accepted | maintainer |
| Asks become denials in headless runs, so `strict` stops unattended work | `permission_denials` in headless output; `gate_decision` events (M100) | The view states it on its own line; `network.allowHosts` and `connectors.toolClasses` are the reviewed ways through | maintainer |

## Fitness function

One check per decision. "Runs today" was executed on this tree on 2026-12-08 from the repository
root and exited 0. The others name the test that the listed slice writes first.

| Decision | Check | Runs today |
|---|---|---|
| DEC-1 | FF-1, below: every id in the built-in registry is assigned in this record; after slice 0 the same assertion reads the data file | yes |
| DEC-2 | FF-2: `node --test plugins/foundry-core/test/security-levels.test.mjs` asserts the four level names, their order, and that an unknown level resolves to `locked` | slice 0 |
| DEC-3 | FF-3: the same test file fails on a cell whose gate id is not registered, that lacks a decision, a label or a limit, or that is `off` directly below an `ask` or a `deny` | slice 0 |
| DEC-4 | FF-4, below: `warn` is read in exactly one hook; after slice 0 the equivalence test replaces it (every combination of `enforcement`, the legacy flags, overrides, scale and a two-directory chain, through the current hooks and through the resolver, same decision) | yes |
| DEC-5 | FF-5, below: `guard-write` consults the override machinery for exactly two gate ids, neither of them a floor; slice 1 adds the same assertion for `foundry-config-write` | yes |
| DEC-6 | FF-6, below: the screen in this record fits 24 lines of 100 columns with six labelled rows; from slice 0 the same limits are asserted on the command's output | yes |
| DEC-7 | FF-7: a test asserts each profile in `profiles/*.json` resolves to the row DEC-7 names for it | slice 0 |
| DEC-8 | FF-8: a test asserts the view prints "not measured" for a cell with no corpus figure, and that no `standard` cell of a gate without one is `deny` | slice 9 |
| DEC-9 | FF-9: a test asserts a personal layer below a team minimum resolves to the minimum and above it to its own value | slice 8 |

```bash
# FF-1 (DEC-1): every registered gate id appears in this record
node --input-type=module -e '
import fs from "node:fs";
import { BUILT_IN_GATES } from "./plugins/foundry-core/lib/gates-report.mjs";
const adr = fs.readFileSync("docs/adr/0005-security-levels-as-category-decisions.md", "utf8");
const missing = BUILT_IN_GATES.filter((id) => !adr.includes("`" + id + "`"));
if (missing.length) { console.error("unassigned gate ids: " + missing.join(", ")); process.exit(1); }
'

# FF-4 (DEC-4): the derivation table is exact only while one hook reads "warn"
test "$(grep -rhoE "enforcement === 'warn'" plugins/*/hooks/*.mjs | wc -l | tr -d ' ')" = 1

# FF-5 (DEC-5): no floor is routed through the override machinery in guard-write
test "$(grep -oE "policyOverride\(policy, '[a-z-]+'\)" plugins/foundry-core/hooks/guard-write.mjs | sort -u | tr '\n' ' ')" \
  = "policyOverride(policy, 'protected-path') policyOverride(policy, 'read-before-write') "

# FF-6 (DEC-6): the screen fits, and all six category rows carry a label
awk '/^```text$/{on=1;next} /^```$/{on=0} on{n++; if (length($0)>100) wide++; if ($0 ~ /^(shell|git|network|fileWrites|secrets|connectors) .*(enforced|partial|advisory)/) rows++} END{exit !(n<=24 && wide==0 && rows==6)}' \
  docs/adr/0005-security-levels-as-category-decisions.md
```

Wired into: not yet in CI. FF-1 and FF-4 to FF-6 hold on today's tree; that proves this record is
consistent with the code it describes, not that the decision is implemented. From M97, FF-2, FF-3
and the equivalence test run under `node --test 'plugins/*/test/*.test.mjs'` and are the full
fitness function. Failure means: a gate was added without a row, a cell without a gate, or a hook
began reading strictness on its own; fix the data or the hook, or supersede this record.

## Implementation notes

- Affected components (M97): `plugins/foundry-core/data/security-levels.json` (new),
  `lib/security-levels.mjs` (new, pure), `lib/foundry.mjs` (`CONFIG_RULES`, `gatePolicy`),
  `lib/profile-guard.mjs` (the level order), `lib/gates-report.mjs` (`gate_recorded`),
  `hooks/guard-bash.mjs`, `hooks/guard-write.mjs`, `hooks/connector-gate.mjs`, `hooks/guard-read.mjs`
  (new), `bin/foundry.mjs` (`security`, `doctor`), the generated gates page and the limits page.
- Tests-first slice plan. Each slice starts with the named failing test. A slice that changes a
  decision at `standard` is a defect, with one exception: the floor tightening of slice 1, if
  question 12 is answered yes.

| Slice | What it delivers | First failing test | Stops if |
|---|---|---|---|
| 0 (spike, go or no-go) | The data file, the pure resolver and a read-only `foundry security`. No hook reads a level. | `security-levels.test.mjs`: FF-2, FF-3, FF-7; the equivalence test (FF-4) over `enforcement` × `secretScan` × `readBeforeWrite` × `connectors.gate` × skill-injected × override (none, active, expired) × `scale: enterprise` (with and without attestation) × a two-directory chain with differing values, comparing the current hooks with the resolver; the screen limits (FF-6) on the command output | the equivalence test cannot be made to pass without changing a decision: the record is revised, not the tests |
| 1 | `guard-bash`, `guard-write` and `connector-gate` take their decision from the resolver; `foundry-config-write` stops honouring an override (the F1 defect) | the full existing suite, unchanged, plus one fixture per existing cell of DEC-3 | any existing test needs editing, other than one that asserts the `foundry-config-write` override |
| 2 | `securityLevels` is honoured: `CONFIG_RULES`, R3, R5, R6, R8, R9, the merge rule, the `record` decision and the `gate_recorded` event | outer `strict` with nested `relaxed` is `strict`; `relaxed` with `secretScan: true` still denies; `"strcit"` is `locked` and `doctor` fails; an override is ignored at `locked` | |
| 3 | `git-hook-bypass` (Bash and PowerShell) | a corpus of at least 20 bypass forms and 30 benign look-alikes: 0 benign fires, record at `standard`, ask at `strict`, deny at `locked` | the benign corpus fires |
| 4 | `guard-read` and `secret-path-read`, with `secretPaths` | fixtures per default path through Read, Bash and PowerShell; `.env.example` passes; a symlink to a key is caught | |
| 5 | `net-outbound`, with `network.allowHosts` | send and fetch corpora per level; the limit sentence is present on the gates page | |
| 6 | `insecure-code-pattern` | a pattern corpus with true and false positives; one ask per file and rule per session at `strict` | |
| 7 | The connector cells of `strict` and `locked` | one fixture per class and basis per level; F5 holds under `scale: enterprise` at every level | |
| 8 | Presets, `foundry security set` and `preset` (raise only; a lowering is printed), disclosure in `foundry init`, the level-change event from the CLI and from the `session-start` snapshot, `doctor`'s last-change line, and the ADR-0006 integration (origin column, locks, FF-9) | a lowering through the CLI writes nothing and prints the change; a raise appends one event with old value, new value and layer; a level lowered by hand between two fixture sessions appends one event at the second session start | ADR-0006 is not accepted |
| 9 | The generated level page (English and Italian), the limits page entries, the cost columns from M100 (FF-8), and the `appsec-reviewer` review of each new gate | the page differs from the data file and the build fails; an unmeasured cell prints "not measured" | M100's corpora do not exist |

- Migration and rollout: none for users. A project that sets nothing is unchanged. The changelog
  entry for the release that ships slice 1 states the floor tightenings of DEC-5 that were approved.
- Exit path if we are wrong: delete the `securityLevels` key from `CONFIG_RULES` and the derivation
  alone remains, which is today's behaviour; the data file then only documents it.

## Decisions for the maintainer

Each is one question with the recommended answer. Questions 2 to 5 are places where the inputs to
this record disagree with each other; they are surfaced here, not resolved silently. Questions 3
and 12 are the only two that change behaviour for an existing configuration.

| # | Question | Recommended answer |
|---|---|---|
| 1 | Level names `relaxed`, `standard`, `strict`, `locked` (Q43)? | Yes. They are orthogonal to the scale names, and `locked` now has a precise meaning: no override. |
| 2 | What does a new gate do at `standard`? REQ-ECCX-017 says deny, M97's fifth exit criterion says ask, and "the default equals today" plus M100's rule say neither. | Record at `relaxed` and `standard`, ask at `strict`, deny at `locked`. Amend M97's fifth exit criterion and REQ-ECCX-017. Raise a default only by a later record, with the corpus figure. |
| 3 | Are the floors absolute even against `enforcement: off` and `secretScan: false` (Q44)? | Split it. F1 (Foundry's own configuration): yes, absolute whenever `.foundry/` exists; it costs one confirmation on an agent's edit and is the only gate with measured value. F2 (credential writes): absolute against levels, presets, overrides and layers now, but keep the two switches a person types working in M97, printed as `FLOOR OFF` and lockable by a team; decide again with M100's figure. The roadmap's recommended "absolute" would change behaviour for every project that set either switch and leave a false positive on a fixture with no way out. |
| 4 | May `connectors: relaxed` stop asking for outward calls, as REQ-ECCX-022 proposes? | No. `scales.json` requires confirmation at every scale, so `relaxed` equals `standard` there. Changing that is a change to the scale matrix, not to a level. |
| 5 | Does `foundry security set` write a lower level, as REQ-ECCX-022 says? | No. It writes a raise and prints a lowering for a person to apply, as `foundry profile` does (fact-0025). |
| 6 | Do the seven unbacked cells of REQ-ECCX-022 enter M97 (inline interpreter, read-only allow-list, writes outside the root, write scope, push to the default branch, every push or tag, every network command)? | No. Each needs a requirement and a benign corpus first; until then the cell repeats its neighbour and says so. |
| 7 | Does `locked` ignore overrides? | Yes. It is what makes `locked` differ from `strict` in every category without inventing a detector. |
| 8 | When a legacy flag is `false` and its category has an explicit level, which wins (R6)? | The stricter of the two, with the flag printed as having no effect. With no explicit level the flag wins, as today. |
| 9 | Do the context profiles move to new levels in M97? | No. They keep writing `enforcement`. Reword `angular-spring-enterprise`'s "strict gates", which will read as the `strict` level and is `standard`. |
| 10 | Is the view a new command or only a `doctor` section? | Both: `foundry security` for the screen and `--explain`, and its first eight lines in `doctor`. |
| 11 | Are the weights of the six drivers yours (Safety 25, at-a-glance 25, false-block cost 20, compatibility 15, configurability 10, build cost 5)? | Confirm or replace them; Option C wins under every perturbation tried, but they are the author's assumption. |
| 12 | Does the shell form of the switchboard gate stop honouring an override (the F1 defect), although that tightens behaviour for a project carrying such an entry? | Yes, as a bug fix ahead of M97, named in the changelog. An override that silences the gate guarding the overrides file defeats floor F1. |

## Related

- Supersedes / superseded by: —
- Depends on: ADR-0006 (layers and locks; interface in DEC-9), not yet written. Consistent with
  ADR-0004 (the engagement gate stays outside levels and overrides).
- Requirements: `ROADMAP.md` §5.14 M97 (and M82, M95, M100 as named above); open questions Q43 and
  Q44; REQ-ECCX-017, -018, -019, -022, -023, -025, -027, -028, -029, REQ-ECCP-003, REQ-K410E-019
  (`docs/requirements/parity-register.md`, clusters CL-16 and CL-17);
  `docs/research/parity/ecc-security-scanner.md` §4.B and §4.C;
  `docs/research/benchmarks/2026-12-08-measurement-quality.md` §1.
- Memory fact: none written, because the status is `proposed`. Related: fact-0009, fact-0021,
  fact-0025, fact-0026, fact-0036.
