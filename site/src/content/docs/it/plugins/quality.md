---
title: foundry-quality
description: Strategia di test, contract testing ed end-to-end, ingegneria delle prestazioni, osservabilità e pratica SRE.
sidebar:
  order: 4
last_reviewed: "2026-09-03"
---

`foundry-quality` decide che cosa testare e che cosa lasciare deliberatamente non testato, tiene le
suite verdi per ragioni reali, imposta budget di performance che fanno fallire la build, e
trasforma i percorsi utente in SLO con una policy di error budget che ha conseguenze.

Non reimplementa il test-driven development. Foundry dichiara una dipendenza debole da
[superpowers](https://github.com/obra/superpowers) e gli delega la disciplina TDD, il debugging
sistematico e la verifica prima del completamento. Quando `superpowers` è assente vale la checklist
ridotta in `references/tdd-fallback.md`.

## Abilitarlo

<!-- gen:enable:start -->
Installalo e abilitalo con le tre righe qui sotto. Il plugin ha `defaultEnabled: false`: finché non esegui `/plugin enable` non carica nulla, e dipende da `foundry-core`, che l'installazione porta con sé. Poi riavvia Claude Code o esegui `/reload-plugins`.

```text
/plugin marketplace add fedcal/foundry
/plugin install foundry-quality@foundry
/plugin enable foundry-quality@foundry
```
<!-- gen:enable:end -->

## Quando installarlo

- Nessuno sa dire a che cosa *serve* la suite di test, oppure la copertura è inseguita come numero.
- La CI è rossa per motivi indipendenti dal cambiamento, e si rilanciano le build per farle
  diventare verdi.
- È andata in produzione una regressione di latenza o di dimensione del bundle perché nulla la
  misurava.
- L'affidabilità si discute con aggettivi invece che con un obiettivo, una finestra e un error
  budget.

## Quando non usarlo

- Non scrive codice di funzionalità. Scrive test, budget, strumentazione e policy.
- Se `superpowers` è installato, usalo per il ciclo rosso-verde-refactor vero e proprio: questo
  plugin decide *che cosa* testare, non *come* condurre un singolo cambiamento.
- Gli SLO senza telemetria di produzione sono ipotesi. `define-slo` richiede misure reali, altrimenti
  lo dichiara.

## Agenti

<!-- gen:agents:start -->
| Agente | Modello | Effort | Turni max | Strumenti | Note |
|---|---|---|---|---|---|
| `contract-tester` | `sonnet` | `medium` | 35 | solo `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit`, `WebFetch` | memory: project |
| `e2e-engineer` | `sonnet` | `medium` | 35 | solo `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` | memory: project |
| `observability-engineer` | `sonnet` | `medium` | 35 | solo `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit`, `WebFetch` | memory: project |
| `performance-engineer` | `opus` | `high` | 40 | solo `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit`, `WebFetch`, `Skill` | memory: project |
| `sre-planner` | `opus` | `high` | 40 | solo `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit`, `WebFetch`, `Skill` | memory: project |
| `test-strategist` | `opus` | `high` | 40 | solo `Read`, `Grep`, `Glob`, `Bash`, `Write`, `WebFetch`, `Skill`, `mcp:blackboard_write`; strumenti vietati: `Edit` | memory: project |

| Agente | Quando usarlo | Scrive |
|---|---|---|
| `contract-tester` | Use when two independently deployed components exchange data, when an API change is about to ship, when integration environments are the only place bugs surface, or when E2E tests are being used as a de-facto integration check. Not for end-to-end journeys and not for load testing. | `review.v1` → `.foundry/blackboard/<wave>/contract-tester.json` |
| `e2e-engineer` | Use when E2E tests are slow, flaky or distrusted, when adding a critical journey, or when a release is gated on browser tests. Not for unit or contract testing and not for load testing. | `review.v1` → `.foundry/blackboard/<wave>/e2e-engineer.json` |
| `observability-engineer` | Use when an incident could not be diagnosed from telemetry, when adding a service, when logs are unsearchable, when metric cardinality is exploding, or when alerts are being ignored. Not for SLO targets and not for load testing. | `review.v1` → `.foundry/blackboard/<wave>/observability-engineer.json` |
| `performance-engineer` | Use before a launch, when latency regressed, when capacity planning, or when someone proposes an optimisation. Not for frontend Core Web Vitals and not for functional testing. | `finding.v1` → `.foundry/blackboard/<wave>/performance-engineer.json` |
| `sre-planner` | Use when reliability is discussed without numbers, when alerts are noisy or ignored, when on-call is unsustainable, after an incident, or before committing to an availability figure. Not for instrumentation mechanics and not for load testing. | `plan.v1` → `.foundry/blackboard/<wave>/sre-planner.json` |
| `test-strategist` | Use before writing a test suite, when a suite is slow or distrusted, when coverage is being argued about, or when a bug class keeps escaping. Not for writing the tests themselves and not for TDD discipline. | `plan.v1` → `.foundry/blackboard/<wave>/test-strategist.json` |
<!-- gen:agents:end -->

## Skill

<!-- gen:skills:start -->
| Skill | Invocazione | Esempio |
|---|---|---|
| `define-slo` | `/foundry-quality:define-slo [journey-name] [--window 28]` | `/foundry-quality:define-slo checkout --window 28` |
| `perf-budget` | `/foundry-quality:perf-budget [--baseline] [--gate] [--service <name>]` | `/foundry-quality:perf-budget --baseline --service orders-service` |
| `postmortem` | `/foundry-quality:postmortem [incident-id] [--sev 1]` | `/foundry-quality:postmortem INC-142 --sev 1` |
| `quarantine-flaky` | `/foundry-quality:quarantine-flaky [--detect] [--quarantine <spec>] [--audit]` | `/foundry-quality:quarantine-flaky --detect` |
| `test-plan` | `/foundry-quality:test-plan [requirements-path] [--area src/billing]` | `/foundry-quality:test-plan docs/requirements.md --area src/billing` |

| Skill | Quando usarlo | Input → output |
|---|---|---|
| `define-slo` | Use when reliability is discussed without numbers, before promising an availability figure, when alerts are noisy or ignored, or when an SLA is being drafted. Produces docs/slo/<journey>.md plus alert definitions and runbook stubs. Do not use for component-level SLOs nobody's journey depends on. | requirement.v1 -> plan.v1 + docs/slo/<journey>.md |
| `perf-budget` | Use before a launch, after a latency regression, when performance work keeps being given back, or when someone asks "is this fast enough" without a number to answer it. Produces budgets.json, a measured noise floor, and a failing gate you can demonstrate. Do not use to profile or to design a load test. | measurements -> budgets.json + CI gate + finding.v1 |
| `postmortem` | Use after any SEV1, any SEV2 that ran long, any incident consuming more than 20% of an error budget, or any near miss worth learning from. Do not use to assign responsibility for an outage. | incident record -> docs/postmortems/<id>.md + .foundry/runbooks/<slug>.md + finding.v1 |
| `quarantine-flaky` | Use when CI is red for no reason, when people re-run builds to get them green, when retries are hiding instability, or before adding tests to a suite nobody trusts. Every quarantine entry gets a named owner, a 14-day deadline and one of exactly three exits. Do not use to make a build green by disabling tests. | ci history -> quarantine.json + finding.v1 |
| `test-plan` | Use when starting a test suite, when a release needs a defensible test scope, when coverage is being argued about without data, or when the suite is large but bugs still escape. Produces the not-tested list with a compensating control for every entry. Do not use for writing individual tests or for TDD discipline. | requirement.v1 -> plan.v1 |

| Skill | Modello | Effort | Invocata da | Strumenti | Agente dichiarato | Fork |
|---|---|---|---|---|---|---|
| `define-slo` | `opus` | `high` | tu o Claude | Strumenti consentiti: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` |  | no |
| `perf-budget` | `sonnet` | `medium` | tu o Claude | Strumenti consentiti: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` |  | no |
| `postmortem` | `opus` | `high` | tu o Claude | Strumenti consentiti: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` |  | no |
| `quarantine-flaky` | `sonnet` | `medium` | tu o Claude | Strumenti consentiti: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` |  | no |
| `test-plan` | `opus` | `high` | tu o Claude | Strumenti consentiti: `Read`, `Grep`, `Glob`, `Bash`, `Write` |  | no |

Claude Code legge `agent` insieme a `context: fork`. Dove la colonna Fork dice no, la skill nomina l'agente soltanto nel proprio testo.
<!-- gen:skills:end -->

## Hook

<!-- gen:hooks:start -->
Questo plugin non registra hook.
<!-- gen:hooks:end -->

## Che cos'altro contiene

`references/tdd-fallback.md` — la checklist ridotta usata **solo** quando `superpowers` non è
installato. Dichiara esplicitamente a quale skill di superpowers ciascuna voce avrebbe delegato,
così la degradazione è visibile e non silenziosa.

## Limiti

- Il rilevamento dei test instabili richiede uno storico di esecuzioni. Su un repository senza
  storico di CI non c'è nulla da quantificare.
- I budget di performance valgono quanto la baseline. `perf-budget --baseline` va eseguito su
  hardware rappresentativo, altrimenti il gate scatterà sul rumore.
- Il contract testing richiede che entrambe le parti partecipino. Un provider che non esegue la
  verifica nella propria CI trasforma le aspettative del consumatore in documentazione, non in un
  gate.
