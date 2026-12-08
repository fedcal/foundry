# 0006. Resolve configuration from global, team and local layers; gate keys bind unless the team releases them

<!-- adr.v1: number + title -->

- **Status:** proposed
- **Date:** 2026-12-08
- **Deciders:** maintainer (decision D29 in `ROADMAP.md` §7.2; signs this record per M95)
- **Decision class:** one-way door (file names, the `locks` syntax and the default lock direction become things users write into tracked files; tightening a default later breaks working setups)
- **Supersedes:** —
- **Superseded by:** —
- **Review by:** M95, when the resolver slice (S3 below) and its tests land

## Context

<!-- adr.v1: context -->

A Foundry project has one configuration file, `.foundry/config.json`, tracked by git and read by
`readConfig` (`plugins/foundry-core/lib/foundry.mjs:247`) over the built-in defaults
(`configDefaults`, `:176`; validation in `CONFIG_RULES`, `:208`). Nothing personal exists: a
preference one person wants is a commit everyone receives. On 2026-12-08 the maintainer decided
(D29, memory fact-0036) that Foundry must work for teams, with three user-facing layers over the
framework defaults, and M95 requires this record before any code. In the maintainer's words, local
configurations "serve to override the framework's and must not be tracked", and Foundry "must also
carry global, team and local-per-user configurations".

What the code does today, read on 2026-12-08:

- **Governing directories.** `policyChain` (`foundry.mjs:41`) returns every `.foundry/` from the
  working directory up to the outermost repository; `gatePolicy` (`:86`) lets each one vote and takes
  the strictest value (memory fact-0026). It joins six settings: `enforcement`, `protectedPaths`,
  `secretScan`, `readBeforeWrite`, `connectors` and `scale`. `guard-bash`, `guard-write` and
  `connector-gate` use it. Running `policyChain` inside this record's own worktree returns two
  directories, the worktree and the main checkout above it.
- **Other readers.** `stop-verify` (`hooks/stop-verify.mjs:37`), `subagent-firewall` (`:21`),
  `strike-check` (`:39`), `session-start`, `prompt-context`, `lateral-inject`, `session-end` and the
  MCP server read `config(projectRoot(cwd))`: the nearest root alone, with no join. So
  `verifyOnStop`, `handoffSummaryTokenBudget` and `lateralStrike` are not joined across governing
  directories, although fact-0026 names `lateralStrike`. Two plugin hooks carry their own copy of
  the reader (`foundry-growth/hooks/guard-claims.mjs:399`, `foundry-business/hooks/action-ledger.mjs:163`).
- **Writes to the switchboard.** `guard-write` always asks for a write to `.foundry/config.json`,
  `overrides.json` or `approvals.json`, with no override (`hooks/guard-write.mjs:110`); `guard-bash`
  denies shell writes to them (`lib/switchboard-write.mjs:61`, which lists the forms it cannot
  see). Both run after two early exits: no governing `.foundry/`, and `enforcement: "off"`
  (`guard-write.mjs:65`, `:67`).
- **Writers.** `foundry init` writes the file and four `.gitignore` entries (`bin/foundry.mjs:96`,
  `:117`). `foundry profile` reads `config(ROOT)`, merges what tightens (`lib/profile-guard.mjs:160`)
  and writes the whole result back (`bin/foundry.mjs:779`, `:783`).
- **Strictness orders** live in three places: `STRICTNESS` (`foundry.mjs:58`), `ORDERS` and the
  allow-list in `profile-guard.mjs` (`:88`), and `profiles/scales.json`.

Claude Code's own layering, read from the official documentation on 2026-12-08
(`https://code.claude.com/docs/en/settings.md`, `permissions.md`, `managed-settings.md`):

| Claude Code scope | File | Foundry layer in this record |
|---|---|---|
| User | `~/.claude/settings.json` | global |
| Shared project | `.claude/settings.json`, committed | team |
| Project local | `.claude/settings.local.json`, kept out of git | local |
| Managed | `managed-settings.json` in a system directory, MDM, or server-managed | none (see Q38) |

Its precedence, highest first, is managed, command line, project local, shared project, user. Lists
merge instead of overriding. A permission denied at any scope cannot be allowed by another. For a
short list of keys a stricter value from a lower scope is honoured over a managed one.
`permissions.allow` rules from the committed file wait for workspace trust; `auto` and
`bypassPermissions` as a default mode take no effect from project or local settings. A local
settings file that is tracked in git, or whose `.claude` is a symbolic link, is treated as supplied
by the repository. Claude Code keeps the local file out of git through the user's global git
excludes, and in a worktree it uses the file at the main checkout's root.

Constraints treated as fixed (not decided here):

- D29 as recorded in `ROADMAP.md` §7.2: three layers over the defaults; the order defaults, then
  global, then team, then local; the team layer can lock keys; loosening is a human action; an
  inspection command; migration from the single file. Owner: maintainer.
- The CLI never widens permissions automatically, and no trust is placed in a TTY, a flag or an
  environment marker (fact-0025).
- An enforcement level never disables a gate whose own flag says it is on (fact-0009).
- The kernel has no runtime dependency (fact-0002). Gates fail closed. Gates stay silent in a project
  that never ran `foundry init` (`foundryInitialised`, `foundry.mjs:1154`); K7 proposes one
  exception to this, for the maintainer to confirm.
- The engagement gate is disabled only by one key "in `.foundry/config.json`" (ADR-0004).
- Shell-write coverage of the layer files depends on M82.

## Decision drivers

<!-- adr.v1: drivers[] -->

Weights are the author's assessment (solution-architect, 2026-12-08), not numbers set by the
maintainer; that is one reason this record is `proposed`.

| # | Driver (source → stimulus → response measure) | 25010 characteristic | Weight |
|---|---|---|---|
| D1 | An agent, or a person by accident, creates or edits the untracked local file or the machine-level global file, in a project whose team file says nothing about locks → no gate setting ends below the team layer's position → gate keys loosened without a tracked act: 0 keys | Security | 30 |
| D2 | A team lead shares policy and bounds personal change → the six statements of D29 (three layers; local untracked; nearest layer wins; per-key team locks; loosening only by a person; origin inspection) hold with no further component → statements satisfied: 6 of 6 | Functional suitability | 20 |
| D3 | One person changes a setting for themselves in one project → tracked files they must edit: 0 files for a preference key, at most 1 one-off team edit per released gate key | Interaction capability | 15 |
| D4 | A person or a lead asks why a value is in effect → one command shows the origin of 100% of effective keys and 100% of refused personal values with the reason, and the rules needed to predict a value number at most 4 rules | Interaction capability | 10 |
| D5 | A project holding only today's `.foundry/config.json` upgrades → keys whose effective value differs before and after, over the fixture corpus: 0 keys | Compatibility | 10 |
| D6 | The change lands in the reader every gate depends on → existing tests whose expectations must change: 0 tests; kernel modules that parse a layer file afterwards: 1 module | Maintainability | 10 |
| D7 | A gated tool call resolves its configuration → added wall time for reading the layer files: at most 5 ms at p95 | Performance efficiency | 5 |
| | | **Total** | **100** |

By characteristic: Security 30, Interaction capability 25, Functional suitability 20 (the three
above 15), Compatibility 10, Maintainability 10, Performance efficiency 5. Reliability, Flexibility
and Safety were considered and carry 0: no driver here is measured in availability, exit cost or a
fail-safe state distinct from D1.

## Considered options

<!-- adr.v1: options[] -->

The options differ on two of the structural axes: the consistency rule between layers (strictest
vote, or nearest layer wins) and the failure mode (what a new, unreviewed personal file can do in a
project that changed nothing).

### Option A — Keep one tracked file and "strictest wins" (extend what exists)

No global or local file. Everything stays in `.foundry/config.json`; personal needs are commits or
entries in the tracked, expiring `overrides.json`.

- **Pros:**
  - No new file an agent could write and nobody would review: the untracked surface stays at 0 files.
  - Nothing to build, migrate or explain; fact-0026 stays as written.
- **Cons:**
  - Structurally cannot satisfy D29: there is no personal layer, so 3 of its 6 statements fail.
  - Every personal preference is a commit for the whole team, or is not possible.
- **Cost:** build: none · run: none · reverse in 12 months: none. Person-days are not estimated in the
  repository.

### Option B — Three layers that all vote; the strictest wins; no locks

Global, team and local are read for every governing directory. For a gate setting the strictest of
the three wins, exactly as across governing directories today; for a preference the nearest layer
wins. There is no lock syntax: a personal layer can tighten a gate and can never loosen one.

- **Pros:**
  - Fail-closed by construction: no personal file can lower a gate, so D1 holds with no lock to forget.
  - The smallest build: the join `gatePolicy` already has, applied to two more files.
- **Cons:**
  - A team cannot release a gate key to its members and cannot pin a preference: no per-key lock.
  - The local layer cannot "override the framework's" for any gate setting, which is the maintainer's stated purpose for it.
- **Cost:** build: resolver, write guards, `init`, `doctor`, inspection command (slices S1 to S3 and
  S5 to S7 below, without the lock logic) · run: 3 file reads per governing directory per hook call ·
  reverse: low; adding locks later is additive and breaks no file.

### Option C — Nearest layer wins; locks are opt-in (D29 as recorded)

The order is defaults, global, team, local, key by key. The team file may carry `locks`; a key it
locks cannot be loosened by global or local. A key the team did not lock, gate keys included, is
overridden by any later layer.

- **Pros:**
  - Exactly the model recorded in D29 and described in M95; nothing to amend.
  - The most freedom for one person: any unlocked setting changes with 0 tracked edits.
- **Cons:**
  - On the day it ships, every existing project gains an untracked file that can lower every gate, and a machine-level file that can lower them in all projects at once, until each team writes locks (D1 holds only with a component the option does not contain).
  - A gate key added by a later Foundry release is unlocked in every project until each team notices it.
- **Cost:** build: as Option D · run: as Option D · reverse: high in one direction; locking by default
  later breaks every local file that relied on the open default.

### Option D — Nearest layer wins for preferences; gate keys bind unless the team releases them (recommended; amends D29's default)

Same files and order as Option C, and the same `locks` block, with the default reversed for gate
keys. Every key in the registry has a class. A **preference** key (budgets, retrieval settings) is
free unless the team locks it. A **gate** key (anything a gate reads) is locked unless the team
releases it: the strictest of global, team and local applies, so a personal layer can always
tighten. Only the **local** layer can go below the team's position, only for a key the team file
released, and never to `enforcement: "off"`. The global layer sets preferences and tightens gates;
it never loosens one. Section "The model in detail" specifies it.

- **Pros:**
  - A project that changes nothing is exactly as hard to loosen after the upgrade as before: the right to loosen personally is itself granted by a tracked, reviewable edit (D1).
  - One compromised or mistaken global file lowers 0 gate keys in any project.
  - Choosing Option C instead later is a one-line change of the class default and breaks no file.
- **Cons:**
  - A person cannot lower a gate for themselves until the team file releases that key: one tracked edit per key, once (D3).
  - One more rule to learn than Option C: the default depends on the key's class (D4).
- **Cost:** build: slices S1 to S9 below, about nine kernel modules touched and two new ones · run: 3
  file reads per governing directory per hook call, measured at 0.08 ms p95 · reverse: to Option C,
  one constant; to Option B, remove `locks` handling, which breaks team files that use it.

## Scoring

Scores 0–5 are the author's assessment. 4 and 5 carry an evidence pointer.

| Driver | Weight | A | B | C | D |
|---|---|---|---|---|---|
| D1 | 30 | 5 | 3 | 1 | 3 |
| D2 | 20 | 0 | 1 | 3 | 3 |
| D3 | 15 | 0 | 1 | 3 | 2 |
| D4 | 10 | 3 | 3 | 3 | 2 |
| D5 | 10 | 5 | 3 | 3 | 3 |
| D6 | 10 | 5 | 3 | 2 | 2 |
| D7 | 5 | 5 | 4 | 4 | 4 |
| **Weighted total** | **100** | **305** | **235** | **235** | **270** |

Evidence: D1/A, D5/A, D6/A, D7/A: the tree as it is; `readConfig` opens one path
(`foundry.mjs:247`) and no file under `plugins/` names a local or global layer (the first line of
the fitness function below prints nothing). D7/B, C, D: reading, `lstat` and parsing three copies
of this repository's `config.json` 2,000 times took 0.037 ms at p50, 0.081 ms at p95 and 0.196 ms
at p99 (Node v26.13.1, macOS, 2026-12-08; a `process.hrtime.bigint()` loop over
`fs.lstatSync` + `fs.readFileSync` + `JSON.parse`); not measured on Windows or Linux, hence 4 and
not 5. Every 1, 2 and 3 is unevidenced: nothing of B, C or D is built, and the tests of slices S1
to S3 are the spike. C scores 1 on D1 because it meets the measure only when every team adds a lock
block, which is not part of the option. B scores 1 on D2 and D3 because it has no per-key lock and
no way to lower a gate personally.

**Option A has the highest total and is not chosen.** It leads because it is the only option that
is already built and evidenced, and because not adding files adds no surface. It scores 0 on D2 and
D3: it structurally cannot provide the layers D29 decided. D29 is a fixed constraint, not a weight,
so A is disqualified; the 35 points between A and D are the measured price of the feature, and the
weights were not retuned to hide it.

**Sensitivity**, computed on C against D because that is the open choice:

- Top-weight flip by characteristic (Security 30 and Interaction capability 25 exchanged, so D1
  weighs 25, D3 18 and D4 12): D 265, C 245, B 229, with A at 286. C is at 92% of D, inside the
  10% tie band.
- Top-weight flip by driver, as ADR-0004 computed it (D1 at 20, D2 at 30): D 270, C 255, B 215,
  with A at 255. C is at 94% of D, again inside the tie band.
- In both flips D stays first among the options that satisfy D29, but only inside the tie band.
  The choice between C and D is therefore a **values decision** between a closed default and
  personal freedom, not a technical one. C overtakes D only when D3 and D4 together weigh more
  than twice D1.
- Score haircut (every unevidenced non-zero score lowered by one): A 295, D 175, B 140, C 140. The
  order among the options that satisfy D29 does not change.
- Tie rule: where C and D tie, reversibility decides, and D is the cheaper one to undo. Opening a
  default later breaks nothing; closing one later breaks every local file that relied on it.

## Decision outcome

<!-- adr.v1: decision -->

We will resolve Foundry configuration from four layers (built-in defaults, a global file per machine, the tracked team file `.foundry/config.json` and an untracked local file `.foundry/config.local.json`), with the nearest layer winning for preference keys and every gate key held at the strictest of the layers unless the team file releases it to the local layer, because a project that adds no file and no lock must have 0 gate keys loosened without a tracked act (D1).

This amends D29 in three points and one fixed constraint in one, and the maintainer must confirm
each (the numbers are the questions at the end of this record):

1. D29 as recorded leaves a key open unless the team locks it (Option C); this record closes gate
   keys unless the team releases them (question 1). If the maintainer prefers Option C, the rest of
   this record stands and the change is the class default named in decision K3.
2. D29's order lets the global layer override a default the team left alone; here the global layer
   never lowers a gate key (question 2).
3. D29's order lets a personal layer set any value of an unlocked key; here no personal layer can
   set `enforcement: "off"` (question 3).
4. "Gates stay silent in a project that never ran `foundry init`" gains one exception: a write to
   the global file is asked in every session (K7, question 5).

### The model in detail

**K1. Files.**

| Layer | Path | Tracked | Written by |
|---|---|---|---|
| defaults | `configDefaults()` in the kernel | n/a | Foundry releases |
| global | `HOME/.config/foundry/config.json` | no (outside every repository) | the person |
| team | `.foundry/config.json` (today's file, unchanged) | yes | the team, by commit; `foundry init`; `foundry profile` |
| local | `.foundry/config.local.json` | never | the person |

`HOME` is the account's home directory as the operating system reports it
(`os.userInfo().homedir`), on macOS, Linux and Windows alike; on Windows the path is
`C:\Users\NAME\.config\foundry\config.json`. No environment variable moves it (not `HOME`,
`USERPROFILE`, `XDG_CONFIG_HOME`, `APPDATA` or `CLAUDE_CONFIG_DIR`): the Node documentation states
that `os.homedir()` reads `HOME` or `USERPROFILE` first while `os.userInfo().homedir` "is provided
by the operating system" (`https://nodejs.org/api/os.html`, read 2026-12-08), and
`profile-guard.mjs:53` already relies on that difference. If the account has no home entry
(`os.userInfo()` throws), no global layer is read and the inspection command says so. Under WSL the
Linux account and the Windows account are different accounts with different global files. The
global directory is never named `.foundry`: `policyChain` would take `HOME/.foundry/` for the
governing directory of every directory under the home directory that is outside a repository. All four are strict JSON, as today.

**K2. Preference keys: the nearest layer wins.** Local, else team, else global, else the default.
A team lock pins the team's value (or the default when the team sets none).

**K3. Gate keys: the strictest wins, unless released.** The team layer's *position* for a key is
its value, or the default when it sets none. The effective value is the strictest of the position,
the global value and the local value. If the team file releases the key, the local value applies
as written, down to the released floor. The global layer never lowers a gate key. No personal
layer can produce `enforcement: "off"`: the master switch is off only in the tracked team file; a
person who wants no Foundry gates disables the plugin in Claude Code. A gate key that names
something only the team may decide is **team-only** and read from the team file alone:
`engagementGate` (ADR-0004), and plugin switches such as `growth.claimGuard` and
`business.actionLedger` until their hooks use the shared resolver.

**K4. Locks.** One reserved key, `locks`, valid in the team file only, maps a dotted key to one of
three values:

```json
{
  "enforcement": "gate",
  "indexTokenBudget": 4000,
  "locks": {
    "enforcement": { "min": "warn" },
    "readBeforeWrite": "free",
    "indexTokenBudget": "locked"
  }
}
```

- `"locked"`: for a key with a strictness order, a minimum (personal layers may only be stricter);
  for a key without one, a fixed value. This is the default for every gate key.
- `"free"`: the local layer may set the key. This is the default for every preference key. For
  `enforcement` it means down to `warn`.
- `{ "min": VALUE }`: only for a key with a strictness order; the local layer may go down to
  `VALUE` and no further. In the example the team runs at `gate` and lets a member choose `warn`.

Which of "fixed" and "minimum" applies is decided by the key registry, not by the lock's author, so
a minimum on a key that has no order cannot be written. An unknown key, an unknown value, or
`locks` in a personal layer is reported and counts as `"locked"`. The syntax cannot express a fixed
value that forbids tightening a gate; that is deliberate ("a stricter personal value is always
accepted", D29).

**K5. Lists.** A list whose entries restrict (`protectedPaths`, `connectors.toolClasses.outward`
and `.irreversible`) only grows: the base is the team's list, or the default list when the team
sets none (as today, a team list replaces the default list), and global and local entries are
added. A list whose entries exempt (`connectors.toolClasses.read` and `.local`) takes local
additions only when the team released that key. No personal layer removes an entry. This matches
Claude Code's "lists merge instead of overriding".

**Key classes** (from `CONFIG_RULES`, `profile-guard.mjs` and `gatePolicy`, to be held in one
registry):

| Key | Class | Stricter means |
|---|---|---|
| `enforcement` | gate | `off`, then `warn`, then `gate` |
| `lateralStrike` | gate | `off`, then `warn`, then `block` |
| `secretScan`, `readBeforeWrite`, `verifyOnStop`, `connectors.gate`, `lateral.enabled` | gate | `true` |
| `handoffSummaryTokenBudget` | gate | a smaller number |
| `scale` | gate | later in `profiles/scales.json` `order`; an unknown id ranks strictest |
| `protectedPaths`, `connectors.toolClasses.outward`, `.irreversible` | gate, restricting list | more entries |
| `connectors.toolClasses.read`, `.local` | gate, exempting list | fewer entries |
| `engagementGate`, `growth.*`, `business.*` | gate, team-only | read from the team file |
| `indexTokenBudget`, `memoryRetrieval.*`, `tokenBudgets` | preference | no order |

**K6. Nested governing directories (fact-0026).** The two mechanisms compose in a fixed order:
first each governing directory resolves its own layers (K2 to K5) with its own team and local file
and the one global file; then `gatePolicy` joins those effective values exactly as today, strictest
wins, union of `protectedPaths`. fact-0026 therefore stays in force unchanged across directories,
and across layers it holds for every gate key that is not released. Worked example: in this
worktree, `policyChain` returns the worktree and the main checkout. A local file in the main
checkout that lowers a released key does not reach the worktree, because the worktree's own vote
(no local file, so the team value) is stricter; a local file that tightens does reach it. The local
layer belongs to one working tree; a new git worktree starts without one. An override or approval
still counts only when every governing directory carries it. The hooks that read
`config(projectRoot(cwd))` get the layered value of that one root; that they do not join across
directories is today's behaviour and is not changed here (see "New defects").

**K7. Loosening stays a human action.**

- An agent write to any layer file is handled as a write to `.foundry/config.json` is today:
  `guard-write` asks, with no override; `guard-bash` denies the shell forms M82's corpus covers.
  The match is on the path, so creating a local file that does not exist yet is covered. The names
  are defined once, in the resolver module, and both guards import them.
- The global file's guard does not depend on the project the session is in: it applies when no
  `.foundry/` governs and when `enforcement` is `off`, because the file acts on other projects.
  It is the only path for which a gate gives an opinion in a project that never ran `foundry init`.
- A local file that is a symbolic link is not read and is reported as unreadable; a link's target
  is a path no guard protects. The global file may be a link (dotfile managers) and is protected at
  its resolved target as well.
- The write guards have documented blind spots (`switchboard-write.mjs`: a name assembled inside an
  interpreter, a script file, an archive). For the tracked team file git shows such a write; for an
  untracked file nothing does. K3 is the answer: a local file an agent managed to write lowers no
  gate key the team did not release, and every key it does lower is printed at each session start.
- No CLI command writes a personal layer or a `locks` entry that releases (fact-0025). `foundry
  profile` and every other writer read the **team layer alone** and write the team file alone, so
  a personal value is never copied into the tracked file.
- No shipped module reads an environment variable to find a layer. Tests supply a global file to a
  hook subprocess with a test-only `node --import` preload that replaces `os.userInfo`.

**K8. Git.** `foundry init` adds `.foundry/config.local.json` to the project's `.gitignore`
(tracked, so every clone is covered; Claude Code uses the user's global excludes instead) and
never creates the local file. `foundry doctor` fails (exit 1) when the local file exists and is
tracked or not ignored, with the fix `git rm --cached .foundry/config.local.json`; it reports
could-not-measure (exit 2) when git cannot answer in a repository. `session-start`, which already
runs git, prints the same line. Gates do not run git and keep reading a tracked local file; K3
bounds what it can do, exactly as for an untracked one.

**K9. Inspection.** `foundry config show [--origin] [--strict] [--json] [--global-file PATH]`:

```text
layers
  global  /home/ada/.config/foundry/config.json   ok
  team    .foundry/config.json                    ok
  local   .foundry/config.local.json              ok
governing directories: 1

key                       value    origin      lock        note
enforcement               "warn"   local       min "warn"  loosened: team "gate"
secretScan                true     team        locked      shadowed: global false
readBeforeWrite           true     default     locked      refused: local false (not released by the team file)
protectedPaths            7 globs  team+local  locked      2 added by local
indexTokenBudget          4000     team        locked      refused: local 9000 (locked by the team file)
memoryRetrieval.maxFacts  12       local       free        shadowed: global 20

loosened: 1   refused: 2   shadowed: 2   unreadable layers: 0
```

One line per registry key. Three words describe a personal value that is not in effect or that
lowers something:

- **loosened**: the effective value is less strict than the team layer's position, which only a
  local value on a released key can cause.
- **refused**: a value the person wrote for this project, or an entry that is invalid, and that
  Foundry will not apply: a local value below the floor of a gate key, a local value for a
  preference the team locked, a team-only key or `locks` in a personal layer, `enforcement: "off"`
  in a personal layer, a wrong type, an unknown key. A refusal is a disagreement between a file and
  the policy, so it fails the command.
- **shadowed**: a value that loses by the ordinary rules and needs no action: a global preference
  the team or the local layer also sets, a global gate value less strict than the team's position.
  It is shown and never fails anything; otherwise one line in a person's global file would turn
  `doctor` red in every project.

`origin` is `default`, `global`, `team`, `local`, or a `+` list for
merged lists; with more than one governing directory the directory is appended after `@`.
`--json` prints `{ "format": 1, "layers": [], "governing": [], "keys": [], "summary": {} }`, each
key carrying `key`, `class`, `value`, `origin`, `lock`, `loosened`, `refused[]` and `shadowed[]`; it is a CLI
output with a format number, not a contract schema. `--global-file` inspects a named file as the
global layer and says so in the first line; no hook honours it. Exit codes:

| Code | Meaning |
|---|---|
| 0 | every layer file that exists was read and no personal value was refused; loosened keys are listed and do not change this without `--strict` |
| 1 | a personal value was refused, as defined above, or `--strict` and at least one key is loosened; a shadowed value never causes 1 |
| 2 | a layer file exists and could not be read (invalid JSON, not an object, a linked local file, a permission error); 2 wins over 1, and missing input never yields 0 |

`foundry doctor` prints one line per loosened key (reported, not a failure), fails on every refused
value, and reports an unreadable layer as could-not-measure. `session-start` prints one line when
any key is loosened or any layer is unreadable.

**K10. Overrides, approvals, profiles, scales.** `overrides.json` and `approvals.json` are not
layered: both stay single, tracked team files, and no personal variant is read. An override is
already the reviewed, expiring exception; an untracked approval would let one person attest alone.
Locks bind personal layers, not overrides. `foundry profile` keeps writing only what tightens, to
the team file; a profile never writes a release. `scale` is a gate key ranked by `scales.json`, so
a personal layer can choose a stricter scale. Security levels (M97, ADR-0005) will be gate keys in
the same registry.

**K11. Migration.** `.foundry/config.json` is the team layer, at the same path, unchanged. A project
that adds no file resolves to the configuration it has today, key for key, including the issues
`foundry doctor` prints. An unreadable team file falls back to the defaults, as today. An
unreadable personal file contributes nothing. An older Foundry reading a team file with `locks`
reports one unknown setting and ignores personal files, which is the stricter reading.

**Where Foundry differs from Claude Code, and why.**

| Claude Code | Foundry | Why |
|---|---|---|
| Names: user, shared project, project local | global, team, local, in the same order and with the same tracked or untracked status | the maintainer's words in D29; "team" says who owns the file, and "project" in Foundry already means a governing directory |
| Managed layer above everything | none; locks live in the team file | no administrator channel exists for a plugin; Q38 |
| Local overrides shared project for nearly every key | local lowers a gate key only when released | the local file is untracked, and Foundry's settings are gates |
| User scope can be overridden by the project for most keys | global tightening of a gate always holds | "a stricter personal value is always accepted" (D29) |
| Capability from the repository waits for a trust dialog | no dialog; a repository's team file applies | a hook cannot show one; an uninitialised repository has no gates either |
| Local file ignored through the user's global git excludes | entry in the project's `.gitignore` | protects every clone, including people who never ran `init` |
| In a worktree, the main checkout's local file | the local file of the working tree | no `.git` parsing in a gate; loosening does not travel to new worktrees |
| `CLAUDE_CONFIG_DIR` moves the user directory | no environment variable moves the global file | an environment a repository can set must not hide a layer |

### Threat model of the new surface

| Threat | What it can do under this record | What stops or shows it |
|---|---|---|
| A repository ships a team file that loosens (`enforcement: "off"`, everything released) | lower the gates inside that repository only | not new: today's file can do the same, and a repository with no `.foundry/` has no gates at all; `session-start` states the level; the person's global tightening still holds for gate keys |
| A repository ships a tracked `.foundry/config.local.json`, or a symbolic link in its place | nothing beyond what its own team file releases; a link is not read | K3, K7; `doctor` exit 1 and the `session-start` line |
| An agent creates or edits the local file | lower only released keys, never to `off` | `guard-write` ask and `guard-bash` deny on the path; K3; one line per loosened key each session |
| A compromised or mistaken global file | change preferences; tighten gates (a nuisance: for example `protectedPaths: ["**"]`); lower 0 gate keys | K3; origin column; the global write guard in every session |
| An agent in an uninitialised or switched-off project writes the global file | as the row above, for every other project | the global guard is independent of the project's policy (K7) |
| An environment variable redirects a layer | nothing: none is read | K1, K7 |
| A planted nested `.foundry/` with its own local file | tighten only | K6: its vote is joined strictest-wins |
| Path aliases on Windows (8.3 short names, alternate data streams, junctions) for the layer files | not verified | to be checked by `appsec-reviewer` against the existing alias tests before S2 merges |

## Consequences

<!-- adr.v1: consequences.positive / .negative / .risks -->

**Positive**

- D1: in a project that adds no file and no lock, gate keys a personal file can lower: 0 keys; a
  compromised global file lowers 0 gate keys in any project.
- D2: all 6 statements of D29 hold, with the default of the fourth reversed for gate keys.
- D3: a preference changes for one person with 0 tracked edits.
- D4: one command prints the origin of every effective key and every refused value; four rules
  predict a value (K2, K3, K4, K5).
- D5: a single-file project resolves to the same configuration as today (0 keys differ), checked by
  an oracle test.
- D6: one kernel module parses layer files, and slices S1 and S3 are built to change 0 existing test
  expectations; as a side effect one key registry replaces the three places that hold a strictness
  order today.

**Negative**

- We accept Interaction capability at "a person cannot lower a gate for themselves until the team
  file releases that key, one tracked edit per key" in exchange for Security at "0 gate keys
  loosened without a tracked act".
- The matrix scores doing nothing higher (305 against 270): the feature adds two files, a lock
  syntax and a class rule to the reader every gate depends on, and that surface is the price of D29.
- An unreadable personal file drops that person's own tightening until it is fixed; it is reported,
  not enforced.
- Gates cannot tell a tracked local file from an untracked one; only `doctor` and `session-start` can.
- `foundry config show` and the hooks disagree with an older Foundry on a teammate's machine, which
  ignores personal layers.

**Risks**

| Risk | Detection signal | Mitigation | Owner |
|---|---|---|---|
| A team releases keys broadly and a local file lowers them unseen by the team (R33) | only on the member's own machine: the `session-start` line, the `doctor` line, and `foundry config show --origin --strict` exiting 1. A clean CI checkout has no local file and cannot see it; CI can only catch a tracked local file (K8) | the bound is what the team released: release few keys, and prefer `{ "min": VALUE }` to `"free"`; nothing reports one member's loosening to the team | maintainer |
| The plugin hooks with their own reader (`guard-claims`, `action-ledger`) read the team file while the kernel reads layers, so one gate is on and another off | the parity test of slice S8 fails | their keys are team-only until S8; S8 gives them the shared resolver | maintainer |
| `foundry profile` copies a personal value into the tracked file | the K7 writer test fails | writers read the team layer alone | maintainer |
| A new key ships without a class and defaults open | the registry test fails: every key `CONFIG_RULES` accepts has a class | a key with no class is treated as a locked gate key | maintainer |
| The class default (K3) is disputed after release | issues asking why a local value is ignored | the refused line names the fix; switching to Option C is one constant | maintainer |
| A shell form outside M82's corpus writes a layer file | a loosened line at session start that the person did not make | K3 bounds the effect; the limit is published with M89 | maintainer |

## Fitness function

The check that fails when this decision is silently violated (run from the repository root). It
exits 0 on today's tree (run on 2026-12-08):

```bash
test -z "$(grep -rlE 'config\.local\.json' plugins scripts --include='*.mjs' | grep -v '/test/' | grep -vE '^plugins/[^/]+/lib/config-layers\.mjs$')" \
  && ! grep -nE 'process\.env' plugins/foundry-core/lib/config-layers.mjs 2>/dev/null \
  && node --test --test-name-pattern='config layers' 'plugins/*/test/*.test.mjs'
```

The first line fails if any module other than the resolver names the local file (the guards import
the name). The second fails if the resolver reads an environment variable. The third runs every
test whose name starts with `config layers`. Before M95 the resolver and those tests do not exist,
so lines two and three pass trivially; that is expected, not evidence that the decision is
implemented. One named test per decision, each written before its code:

| Decision | Test (name starts with `config layers:`) | It fails when |
|---|---|---|
| K1 | `layer paths on posix and win32; never under .foundry; no environment variable` | a layer moves, or `policyChain` can return the global directory |
| K2 | `preference key: local, then team, then global, then default` | the order changes |
| K3 | `every gate key: an unreleased local or global value never lowers the team position` (loops over the registry) | any gate key opens by default |
| K3 | `no personal layer yields enforcement off` | a local or global `off` takes effect |
| K4 | `locks: locked, free, min; invalid entries read as locked; locks outside the team file ignored` | a lock is misread open |
| K5 | `restricting lists only grow; exempting lists grow only when released` | a personal layer removes an entry |
| K6 | `gatePolicy is never weaker than any governing directory's own effective value` (generated cases) | layers weaken the join of fact-0026 |
| K7 | `Write, Edit and the M82 shell corpus on each of the three files, existing or not` and `global file asked with no .foundry and with enforcement off` | an agent write goes unasked |
| K7 | `foundry profile with global and local present writes neither into config.json` | a writer reads the layered value |
| K8 | `init ignores the local file; git status never lists it; doctor exits 1 when it is tracked` | the local file can be committed unnoticed |
| K9 | `config show: exit 0, 1 and 2; origin of every registry key; --strict; --json format 1` | the output contract drifts |
| K10 | `a personal overrides or approvals file opens nothing` | overrides become layered |
| K11 | `single-file corpus: resolved configuration and issues equal the frozen legacy reader` | an existing project changes behaviour |

Wired into: not yet in CI; the third line becomes part of `node --test 'plugins/*/test/*.test.mjs'`
as the tests land. Failure means: restore the violated rule, or supersede this record.

## Implementation notes

- Affected components: new `plugins/foundry-core/lib/config-keys.mjs` (registry) and
  `lib/config-layers.mjs` (resolver); `lib/foundry.mjs` (`config`, `readConfig`, `gatePolicy`,
  `DEFAULT_PROTECTED_PATHS`); `lib/profile-guard.mjs`; `lib/switchboard-write.mjs`;
  `hooks/guard-write.mjs`, `guard-bash.mjs`, `session-start.mjs`; `bin/foundry.mjs` (`init`,
  `doctor`, `profile`, new `config show`); the two plugin hooks with their own reader;
  `hooks/integrity.json`; docs and `CHANGELOG.md`.
- Slice plan, each slice test first (write the named test, see it fail for the stated reason, then
  implement), each one a commit that leaves the suite green:

  | Slice | Tests first | Then | Done when |
  |---|---|---|---|
  | S1 | registry covers every key `CONFIG_RULES` accepts plus `business.*` and `growth.*`; each gate key has an order | `config-keys.mjs`; `gatePolicy` and `profile-guard` consume it | the existing suite passes with 0 changed expectations |
  | S2 | K7 hook tests for the local and global paths (fail: today's `SWITCHBOARD` does not match them) | extend both guards; global guard ahead of the early exits; regenerate `integrity.json` | no later slice reads a file the guards do not protect |
  | S3 | K11 oracle (a frozen copy of today's `readConfig` in `test/fixtures`), then K2, K3, K4, K5 | `config-layers.mjs`; `config()` delegates to it | K11 passes with no personal file present |
  | S4 | K6 generated cases over two and three governing directories | `gatePolicy` joins the layered values | the fact-0026 tests pass unchanged |
  | S5 | K7 writer test | `profile` and every writer read the team layer alone | the profile tests pass unchanged |
  | S6 | K8 | `init` ignore entry; `doctor` and `session-start` lines | on the three operating systems in CI |
  | S7 | K9 | `foundry config show` | exit codes proven on fixtures with all four layers |
  | S8 | parity test: both plugin hooks agree with the kernel on `enforcement` under every layer fixture | give them the shared resolver | their keys may leave the team-only class by a later record |
  | S9 | docs-versus-registry check | docs pages, `CHANGELOG.md`, site generation; fact-0026 and fact-0036 superseded through `memory-curator` | this record is `accepted` |

  S2 comes before S3 on purpose: the guards protect the new files before anything reads them.
  S3 to S8 land in one release: between S3 and S8 the two plugin hooks read `enforcement` from the
  team file while the kernel reads the layers, so no release is cut in that interval.
- Exit path if we are wrong: with no personal file present the resolver is today's reader (K11), so
  reversal is deleting the two personal files' handling; team files that carry `locks` would then
  report one unknown setting.

### Decisions the maintainer must make

Each with the recommended answer; none is assumed until this record is `accepted`.

1. Is a gate key the team file does not mention locked (Option D) or open (Option C, D29 as recorded)? **Locked.**
2. May the global layer ever lower a gate key? **No: it sets preferences and tightens; only the local layer lowers a released key.**
3. May a personal layer set `enforcement: "off"`? **No: `warn` is the lowest personal value; `off` is the team file's, or disable the plugin.**
4. Where does the global file live: `HOME/.config/foundry/config.json` from the account home with no environment override, or under `~/.claude/`? **The former, on all three operating systems.**
5. Is a write to the global file asked in every session, including projects that never ran `foundry init` and projects at `enforcement: "off"`? **Yes, for that one path only.**
6. Under a team `enforcement: "off"`, do agent writes to the team and local files stay unasked, as today? **Decide with Q44 in M97 ("switchboard always asked" as an absolute floor); this record does not change it.**
7. Is the lock syntax `"locked"`, `"free"` and `{ "min": VALUE }` in a `locks` block of the team file only? **Yes.**
8. A tracked local file: `doctor` exit 1 and a `session-start` line, while gates keep reading it under the locks? **Yes; gates must not run git.**
9. In a git worktree, is the local layer the working tree's own (a new worktree starts without one), unlike Claude Code? **Yes.**
10. Do `overrides.json` and `approvals.json` stay single, tracked team files with no personal variant? **Yes.**
11. Does Foundry need a managed layer now (Q38)? **No: team locks first.**
12. Does a legitimately loosened key leave `doctor` green (reported) and fail only under `--strict`? **Yes.**
13. Are the weights of this record (Security 30, Functional suitability 20, Interaction capability 25) the maintainer's? **Confirm or replace; the choice between C and D depends on them.**

### New defects found while reading the code (not fixed here)

- fact-0026 says `lateralStrike` is joined strictest-wins across governing directories; `gatePolicy`
  does not join it, and `strike-check`, `stop-verify` and `subagent-firewall` read the nearest
  `projectRoot` alone, so `verifyOnStop`, `handoffSummaryTokenBudget` and `lateralStrike` are not
  protected by the join. `projectRoot` also stops at the first `.git`, the case `policyChain` was
  written to close for the three gates.
- `foundry profile` writes the whole effective configuration, defaults included, back into
  `.foundry/config.json` (`bin/foundry.mjs:779`), which K7 has to change before a second layer exists.

## Related

- Supersedes / superseded by: —
- Depends on: ADR-0004 (the engagement gate key is team-only); ADR-0005 (reserved for security levels, M97) reads this model
- Requirements: REQ-EXT-CFG-001; `ROADMAP.md` §5.14 M95, D29 in §7.2, R33, Q38 and Q44; M82 for the shell-write forms
- Memory fact: none written while `proposed`; on acceptance, fact-0026 and fact-0036 are superseded through `memory-curator`
