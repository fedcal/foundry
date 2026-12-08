---
title: foundry-oss
description: Governance open source — diritti di decisione, processo RFC, triage delle issue, versionamento semantico, comunicazione dei rilasci e disclosure coordinata.
sidebar:
  order: 9
last_reviewed: "2026-12-08"
---

`foundry-oss` copre la parte di un progetto open source che non è codice: chi decide, come una
proposta diventa una decisione, come una casella di issue diventa un elenco di azioni ordinate per
priorità, come un numero di versione si deriva dal diff reale, e come si gestisce una segnalazione
di sicurezza senza improvvisare.

## Abilitarlo

<!-- gen:enable:start -->
Installalo e abilitalo con le tre righe qui sotto. Il plugin ha `defaultEnabled: false`: finché non esegui `/plugin enable` non carica nulla, e dipende da `foundry-core`, che l'installazione porta con sé. Poi riavvia Claude Code o esegui `/reload-plugins`.

```text
/plugin marketplace add fedcal/foundry
/plugin install foundry-oss@foundry
/plugin enable foundry-oss@foundry
```
<!-- gen:enable:end -->

## Quando installarlo

- Un progetto sta per diventare pubblico e non ha file CONTRIBUTING, CODE_OF_CONDUCT, SECURITY o
  GOVERNANCE.
- Nessuno sa dire chi decide, o quando un cambiamento richiede una RFC.
- Le issue arrivano più in fretta di quanto vengano smistate e il backlog ha smesso di essere
  informativo.
- Le versioni si scelgono in base all'intenzione anziché a ciò che è cambiato davvero.
- Arriva privatamente una segnalazione di sicurezza e non esiste un processo di disclosure.

## Quando non usarlo

- Su un progetto interno a codice chiuso gran parte di questo è inapplicabile. Il profilo
  `oss-library` esiste per il caso opposto.
- Non esegue i rilasci in CI — quello è `release-engineer` in `foundry-ops`. Questo plugin decide e
  comunica la versione; ops la spedisce.
- `triage-inbox`, `version-bump` e `security-advisory` operano su GitHub tramite `gh`. Senza un `gh`
  autenticato descrivono le azioni invece di applicarle.

## Agenti

<!-- gen:agents:start -->
| Agente | Modello | Effort | Turni max | Strumenti | Note |
|---|---|---|---|---|---|
| `community-manager` | `sonnet` | `medium` | 25 | tutti gli strumenti | memory: project |
| `governance-architect` | `opus` | `high` | 40 | tutti gli strumenti | memory: project |
| `issue-triager` | `sonnet` | `medium` | 30 | tutti gli strumenti | memory: project |
| `release-communicator` | `sonnet` | `medium` | 30 | tutti gli strumenti | memory: project |

| Agente | Quando usarlo | Scrive |
|---|---|---|
| `community-manager` | Use to design and repair the contributor funnel — good-first-issue curation that is genuinely completable, publicly stated response-time expectations, review etiquette, recognition, Code of Conduct enforcement as a written procedure with named handlers, and maintainer burnout controls. Measures the funnel with CHAOSS metrics computed from real repository data. Do not use for deciding governance rights, triaging a specific issue's technical validity, or writing release notes. | `plan.v1` → `.foundry/blackboard/<wave>/community-manager.json` |
| `governance-architect` | Use when an open source project must decide who decides — BDFL vs maintainer council vs consensus, when a change requires an RFC, how maintainers are onboarded and removed, how conflicts are resolved, CLA vs DCO, and who takes over when the lead disappears. Sizes governance to measured project scale (contributor count, bus factor, dependent count) instead of copying a foundation charter. Emits adr.v1 plus a bus-factor risk.v1. Do not use for triaging issues, writing release notes, or drafting the day-to-day CONTRIBUTING guide. | `adr.v1` → `.foundry/blackboard/<wave>/governance-architect.json` |
| `issue-triager` | Use to triage open issues and pull requests as a repeatable protocol — reproducibility check, label taxonomy, severity separated from priority, duplicate detection, converting a vague report into an actionable one, closing politely with a stated reason, and a stale policy with humane windows. Emits one finding.v1 per item plus a review.v1 roll-up and exact gh commands to apply. Do not use to design governance, curate the contributor funnel, or write release notes. | `review.v1` → `.foundry/blackboard/<wave>/issue-triager.json` |
| `release-communicator` | Use to decide and communicate a release — SemVer 2.0.0 applied to the real diff including behavioural and performance regressions, a changelog written for humans from Conventional Commits, upgrade and migration guides, deprecation notices with dated timelines, and security advisories published as GHSA. Reads the actual diff and tags, never the author's stated intent. Do not use to triage issues, design governance, or run the private phase of a vulnerability disclosure. | `handoff.v1` → `.foundry/blackboard/<wave>/release-communicator.json` |
<!-- gen:agents:end -->

## Skill

<!-- gen:skills:start -->
| Skill | Invocazione | Esempio |
|---|---|---|
| `bootstrap-oss` | `/foundry-oss:bootstrap-oss [repo-path] [--band B0\|B1\|B2\|B3] [--dry-run]` | `/foundry-oss:bootstrap-oss . --band B1 --dry-run` |
| `rfc` | `/foundry-oss:rfc <new\|discuss\|decide\|record> [rfc-number-or-slug]` | `/foundry-oss:rfc new retry-budget` |
| `security-advisory` | `/foundry-oss:security-advisory <intake\|score\|plan\|publish> [report-id]` | `/foundry-oss:security-advisory intake report-2026-014` |
| `triage-inbox` | `/foundry-oss:triage-inbox [--limit 100] [--since 30d] [--apply\|--dry-run] [--only issues\|prs]` | `/foundry-oss:triage-inbox --limit 50 --since 30d --dry-run --only issues` |
| `version-bump` | `/foundry-oss:version-bump [--from <tag>] [--to HEAD] [--write-changelog]` | `/foundry-oss:version-bump --from v0.2.8 --to HEAD --write-changelog` |

| Skill | Quando usarlo | Input → output |
|---|---|---|
| `bootstrap-oss` | Use when a repository is going public, when its community files are missing or stale, or when an audit reports a governance gap. Not for triaging issues or cutting a release. | repository state -> tailored community health files |
| `rfc` | Use when a change needs a major release, adds a dependency, changes a format or a default, or is too large to review as a pull request. Not for bug fixes, docs or refactors with no observable change. | proposal -> accepted/rejected RFC + adr.v1 + fact.v1 |
| `security-advisory` | Use when a vulnerability is reported privately, when one is found internally, or when a public issue turns out to contain an undisclosed flaw. Not for routine bug triage or for publishing a normal release. | private vulnerability report -> fix, GHSA advisory, credited disclosure |
| `triage-inbox` | Use for a backlog sweep, a triage rota shift, or before a release when the inbox must be cleared. Not for fixing the bugs, reviewing code, or changing policy. | open issues + PRs -> review.v1 + prioritised action script |
| `version-bump` | Use before tagging a release, when reviewing whether a change is breaking, or when a release-please style bot proposes a version you do not trust. Not for publishing, tagging or signing artifacts. | git diff -> version decision (review.v1) + CHANGELOG + migration guide |

| Skill | Modello | Effort | Invocata da | Strumenti | Agente dichiarato | Fork |
|---|---|---|---|---|---|---|
| `bootstrap-oss` | `sonnet` | `medium` | tu o Claude | Strumenti consentiti: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` |  | no |
| `rfc` | `sonnet` | `medium` | tu o Claude | tutti gli strumenti |  | no |
| `security-advisory` | `sonnet` | `medium` | solo tu | tutti gli strumenti |  | no |
| `triage-inbox` | `sonnet` | `medium` | tu o Claude | Strumenti vietati: `Edit` |  | no |
| `version-bump` | `sonnet` | `medium` | tu o Claude | tutti gli strumenti |  | no |

Claude Code legge `agent` insieme a `context: fork`. Dove la colonna Fork dice no, la skill nomina l'agente soltanto nel proprio testo.
<!-- gen:skills:end -->

## Hook

<!-- gen:hooks:start -->
Questo plugin non registra hook.
<!-- gen:hooks:end -->

## Che cosa contiene

Tredici template di governance in `templates/`, usati da `bootstrap-oss`:

| File | Scopo |
|---|---|
| `README.md` | scheletro del README di progetto |
| `CONTRIBUTING.md` | flusso di contribuzione |
| `CODE_OF_CONDUCT.md` | politica di condotta |
| `SECURITY.md` | percorso di segnalazione e versioni supportate |
| `GOVERNANCE.md` | diritti di decisione e ciclo di vita dei manutentori |
| `SUPPORT.md` | dove chiedere che cosa |
| `MAINTAINERS.md` | chi è responsabile di che cosa |
| `CODEOWNERS` | instradamento delle revisioni |
| `FUNDING.yml` | metadati di finanziamento |
| `PULL_REQUEST_TEMPLATE.md` | checklist per le PR |
| `ISSUE_TEMPLATE/bug_report.yml` | raccolta strutturata dei bug |
| `ISSUE_TEMPLATE/feature_request.yml` | raccolta strutturata delle proposte |
| `ISSUE_TEMPLATE/config.yml` | configurazione del selettore di issue |

`templates/labels.json` fornisce la tassonomia di label che `triage-inbox` e la skill `github-setup`
del PMO applicano entrambe, così i due plugin non sono in disaccordo sul significato di una label. <!-- count-exempt -->

## Limiti

- Specifico di GitHub. Template di issue, advisory GHSA, Projects v2 e ruleset non hanno qui
  equivalenti per GitLab o Codeberg.
- Il punteggio CVSS è un giudizio strutturato, non una consultazione. `security-advisory --score`
  produce un vettore e una motivazione che ci si aspetta tu riveda prima della pubblicazione.
- I template sono punti di partenza a una banda di maturità, non un artefatto di conformità. Un
  progetto con obblighi normativi dovrebbe usare anche `foundry-legal`.
