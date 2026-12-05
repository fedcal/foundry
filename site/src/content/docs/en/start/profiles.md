---
title: Profiles
description: What each of the five profiles selects, exactly what applying one changes on disk, and how to write your own.
sidebar:
  order: 3
last_reviewed: "2026-11-30"
---

A profile answers one question: for this kind of project, which plugins, which permission rules and
which enforcement level? It is a single JSON file, applied with one command.

```bash
foundry profile              # list
foundry profile oss-library  # apply
```

## The five profiles

| Profile | Plugins | Enforcement | Index budget | Chosen because |
|---|---|---|---|---|
| `angular-spring-enterprise` | core, dev, quality, ops, pmo, legal | `gate` | 4000 | A full-stack enterprise product carries CI, database migrations and production config that must not change silently, plus GDPR and accessibility duties that are not optional. |
| `oss-library` | core, oss, research, quality, dev | `gate` | 3000 | A public library lives or dies on governance and documentation. `LICENSE` and `NOTICE` are protected because changing them has legal consequences for every downstream user. |
| `pa-italia` | core, legal, dev, quality, pmo, oss, economics | `gate` | 5000 | Italian public-sector software must produce an audit trail. Accessibility is a legal obligation, not a quality goal, and ADRs are evidence for procurement. The largest index budget of the five, because compliance context is worth carrying. |
| `startup-mvp` | core, dev, economics, research | `warn` | 2500 | Speed matters more than ceremony, but the mistakes that are not recoverable by moving fast — leaked secrets, destroyed history — still stop you. |
| `full` | all thirteen | `gate` | 6000 | For exploring Foundry. In a real project a narrower profile keeps routing cheap. |

### Permissions each profile sets

The **Pre-approved** column is what each profile suggests. `foundry profile` never adds `allow`
rules or a looser `defaultMode` itself: it prints them for you to add to `.claude/settings.json`.

| Profile | Pre-approved | Asks first | Denied |
|---|---|---|---|
| `angular-spring-enterprise` | `mvn`, `./mvnw`, `gradle`, `./gradlew`, `npm run`, `npx ng`, read-only git, `Read`/`Glob`/`Grep` | `git push`, `docker push`, `kubectl apply`, `terraform apply` | reading `.env*`, `**/secrets/**`, `*.pem`, `*.p12` |
| `oss-library` | `npm run`, `npm test`, `npx`, `gh issue`, `gh pr`, read-only git, `Read`/`Glob`/`Grep` | `npm publish`, `gh release`, `git push`, `git tag` | reading `.env*` |
| `pa-italia` | `Read`/`Glob`/`Grep`, read-only git | `git push`, `gh release` | reading `.env*`, `**/dati-personali/**` |
| `startup-mvp` | `npm`, `npx`, all of `git`, `Read`/`Glob`/`Grep`, `Write`, `Edit` — with `defaultMode: acceptEdits` (printed for you to add; see below) | `git push` | reading `.env*` |
| `full` | `Read`/`Glob`/`Grep` only | `git push` | reading `.env*` |

### Protected paths each profile adds

`protectedPaths` do not deny a write; they escalate it to you for confirmation.

| Profile | Protected |
|---|---|
| `angular-spring-enterprise` | `.github/workflows/**`, `**/*.lock`, `package-lock.json`, `**/src/main/resources/db/migration/**`, `**/application-prod.*` |
| `oss-library` | `.github/workflows/**`, `**/*.lock`, `package-lock.json`, `LICENSE`, `NOTICE` |
| `pa-italia` | `.github/workflows/**`, `**/*.lock`, `**/accessibility-statement*`, `docs/adr/**` |
| `startup-mvp` | `.github/workflows/**`, `**/*.lock` |
| `full` | the built-in default: `.github/workflows/**`, `**/*.lock`, `package-lock.json`, `db/migrations/**` |

:::note[What warn actually softens]
`warn` softens the Bash rules from a denial to a prompt, and nothing else. At `warn`,
`startup-mvp` still hard-denies secret writes, still escalates protected paths, still verifies
completion claims and still enforces the subagent context firewall — the last two are governed by
`verifyOnStop` and `handoffSummaryTokenBudget`, not by the enforcement level. The exact matrix is
in [Gates](/foundry/en/concepts/gates/).
:::

## Scale: solo, SME, enterprise

The five profiles above answer *what kind of project*. A second, independent axis answers *how big
an organisation stands behind it*. Pick one with `--scale`:

```bash
foundry profile startup-mvp --scale solo
foundry profile angular-spring-enterprise --scale enterprise
```

The scale is stored as `scale` in `.foundry/config.json`. The matrix is data, not code:
`profiles/scales.json`. It is the scale axis, not a context profile, so `foundry profile` never
lists or applies it.

| Dimension | `solo` | `sme` | `enterprise` | Read by |
|---|---|---|---|---|
| Domain checks | warn | gate on accounting, invoice and security; warn on marketing | gate everywhere | the kernel resolver; domain packs arrive with `pack.v2` (M12) |
| Tier 2 actions | per-action confirmation | confirmation and a mandatory ledger row | two-person rule: preparer is not the approver | ledger: `foundry-business`; confirmation and approver: the M17 gate |
| Packs loaded | home country plus the markets sold into | plus subdivision packs as nexus facts become known | every pack for every legal entity | `pack.v2` (M12) |
| Accounting | local-GAAP pointer | local GAAP, plus IFRS if the group requires it | IFRS or US GAAP with a performance-obligation register | M18 to M22 |
| HR checks | off unless hiring | job ads, onboarding, offboarding | plus the AI Act Annex III(4) screening flag and pay-transparency reporting | M28 |
| Vendor register | optional | required, with the renewal sweep | required, with DORA register fields when `org.financial-entity` | M29 |
| Security | engagement gate, host checks warn | plus detection linting | plus period-locked evidence and an audit-trail export | M34, M38, M40 to M42 |
| Merged roles | sales and support may share one owner | separate owners | separate owners with segregation of duties | M24, M27 |

What a scale does today, and what it does not:

- **It writes `scale` and nothing else** into `config.json`. It never changes `enforcement`,
  `verifyOnStop` or any other gate's own setting. `startup-mvp --scale enterprise` keeps
  `enforcement: "warn"`.
- **`sme` and `enterprise` also enable `foundry-business`**, because that plugin writes the action
  ledger these scales make mandatory. `foundry doctor` fails when such a scale is set and the ledger
  is off (`business.actionLedger: false`, `enforcement: "off"` or the plugin disabled).
- **The two-person rule is not enforced by any hook yet.** The kernel resolves it, and a test shows
  that a Tier 2 fixture action needs a distinct approver under `enterprise` and not under `solo`.
  The `PreToolUse` gate that applies it to MCP connector calls is M17.
- The other six dimensions are resolved from the key and shown by `foundry doctor`. The verticals
  named in the last column read them once they ship.
- **An unset scale** resolves to `solo`, which is what Foundry did before scales existed, and
  `doctor` says so in a `note`. **An unknown scale** (a typo) is treated as `enterprise`, the
  strictest, and `doctor` fails until it is fixed.
- `scales.json` may carry a per-scale `models` block that overrides a work class's model and effort.
  None ships. No entry may touch the adversarial-verification class: `foundry models audit` exits `1`
  and `doctor` fails if one does. See [Models and routing](/foundry/en/reference/models/).

## What applying a profile actually changes

`foundry profile <id>` touches exactly two files.

**`.claude/settings.json`** — merged, never replaced:

- `extraKnownMarketplaces.foundry` is set to the GitHub source `fedcal/foundry`.
- `enabledPlugins` gains `<plugin>@foundry` for each plugin in the profile, as a set union.
- `permissions.ask` and `.deny` gain the profile's entries, as set unions.
- `permissions.allow` is never changed, and `permissions.defaultMode` is set only when the profile's
  is strictly stricter than the one already there. The rest is printed for you to add yourself.

**`.foundry/config.json`** — rewritten as the current effective configuration merged with the parts
of the profile's `foundryConfig` that tighten or are neutral, plus `scale` when `--scale` is given
and it is not lower. A lower `enforcement` (the `warn` of `startup-mvp`, say) is printed, never
written: a fresh project starts at `gate`. Keys the profile does not mention keep their current
values, including an existing `scale`. See
[the CLI reference](/foundry/en/reference/cli/#foundry-profile-name) for the full rule.

Then it prints the plugin list and reminds you to restart or run `/reload-plugins`.

### What it does not do

- It does not install or download plugins. It records which plugins should be enabled; the
  marketplace still has to be reachable.
- It never removes anything. Permissions and enabled plugins are merged in, so switching from
  `full` to `startup-mvp` leaves the other eight plugins enabled. To narrow, edit <!-- count-exempt -->
  `.claude/settings.json` by hand.
- `foundry profile <id>` applies `plugins`, `permissions` and `foundryConfig`, then prints
  `notes`, `recommendedMcpServers` and `jurisdictionPacks` for you to act on. Those three are
  advice, not automation: no MCP server is installed and no jurisdiction pack is enabled for you.

## Write your own

Profiles are files under `profiles/` in a checkout of the Foundry repository. `foundry profile`
resolves that directory three levels above the CLI (`bin/../../../profiles`), so a custom profile
must live in the same checkout as the installed plugin. There is no user-level profile directory,
and no way to point the command elsewhere.

Create `profiles/data-platform.json`:

```json
{
  "id": "data-platform",
  "name": "Data platform",
  "description": "Batch and streaming pipelines: schema changes are the risk, not the UI.",
  "plugins": ["foundry-core", "foundry-dev", "foundry-quality", "foundry-ops"],
  "foundryConfig": {
    "enforcement": "gate",
    "indexTokenBudget": 3500,
    "protectedPaths": [
      ".github/workflows/**",
      "**/*.lock",
      "dbt/models/**/schema.yml",
      "airflow/dags/**"
    ]
  },
  "permissions": {
    "allow": ["Bash(dbt:*)", "Bash(python -m pytest:*)", "Read(**)", "Glob(**)", "Grep(**)"],
    "ask": ["Bash(dbt run:*)", "Bash(airflow dags trigger:*)", "Bash(git push:*)"],
    "deny": ["Read(./.env)", "Read(./.env.*)"],
    "defaultMode": "default"
  }
}
```

`id`, `description` and `plugins` are the three fields the CLI requires: `id` and `description` are
printed by `foundry profile` with no argument, and `plugins` is mapped over unconditionally, so a
profile without it throws rather than failing cleanly. `foundryConfig` and `permissions` are
optional.

Apply and verify:

```bash
foundry profile data-platform
foundry doctor
```

Two rules worth holding to when you design one. Put a path in `protectedPaths` when a wrong change
is expensive but sometimes correct — the gate asks, it does not refuse. Put a command in
`permissions.ask` when the action is irreversible outside the repository: publishing, tagging,
deploying, applying infrastructure.
