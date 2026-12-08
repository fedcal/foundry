---
title: foundry-data
description: Data science e machine learning classico — analisi esplorativa che arriva a un verdetto, baseline prima dei modelli, valutazione oltre l'accuratezza, e notebook trasformati in sistemi di produzione.
sidebar:
  order: 2.2
last_reviewed: "2026-09-03"
---

`foundry-data` copre il lavoro che accade prima e dopo l'addestramento di un modello: profilare un
dataset fino a poter dire se è in grado di rispondere alla domanda posta, rifiutare di addestrare
un modello complesso prima che esista una baseline banale, valutare oltre la singola metrica di
copertina, e trasformare un notebook in qualcosa che continua a funzionare quando nessuno lo
guarda.

Rileva lo stack invece di presupporlo. Il data mining in questo ecosistema è tanto spesso Java
scritto a mano — alberi di decisione, alberi di regressione, pattern miner — quanto un notebook
pandas, e ogni agente esegue un controllo dell'ecosistema prima di scegliere strumenti e
terminologia. Anche le pipeline R e quelle solo-SQL vengono riconosciute.

## Abilitarlo

<!-- gen:enable:start -->
Installalo e abilitalo con le tre righe qui sotto. Il plugin ha `defaultEnabled: false`: finché non esegui `/plugin enable` non carica nulla, e dipende da `foundry-core`, che l'installazione porta con sé. Poi riavvia Claude Code o esegui `/reload-plugins`.

```text
/plugin marketplace add fedcal/foundry
/plugin install foundry-data@foundry
/plugin enable foundry-data@foundry
```
<!-- gen:enable:end -->

## Quando installarlo

- Arriva un dataset senza documentazione e qualcuno vuole un modello costruito sopra entro la
  settimana.
- Un notebook riporta un'accuratezza che nessuno riesce a riprodurre, o così alta da essere
  sospetta.
- È stata riportata solo l'accuratezza, su un problema sbilanciato, senza confronto con una
  baseline e senza suddivisione per sottogruppo.
- Un modello sta per passare dal portatile di qualcuno a un job schedulato o a un endpoint di
  servizio, e niente versiona i dati su cui è stato addestrato.

## Quando non usarlo

- Non costruisce sistemi LLM o di retrieval. Quelli sono `foundry-ai`: pipeline RAG, topologie di
  agenti, hardening dei prompt e valutazione con giudice.
- Non costruisce la piattaforma dati sottostante. Modellazione del warehouse, ingestion e
  performance delle query appartengono a `foundry-dev`.
- La domanda è una metrica di business che qualcuno può calcolare con una query SQL. Un modello
  non è la risposta a ogni domanda, e questi agenti lo dicono.

## Agenti

<!-- gen:agents:start -->
| Agente | Modello | Effort | Turni max | Strumenti | Note |
|---|---|---|---|---|---|
| `data-analyst` | `sonnet` | `medium` | 40 | tutti gli strumenti | memory: project |
| `ml-engineer` | `sonnet` | `medium` | 40 | tutti gli strumenti | memory: project |
| `mlops-engineer` | `sonnet` | `medium` | 40 | tutti gli strumenti | memory: project |
| `model-evaluator` | `sonnet` | `medium` | 40 | tutti gli strumenti | memory: project |

| Agente | Quando usarlo | Scrive |
|---|---|---|
| `data-analyst` | Use before any feature engineering or model is proposed, when a dataset is new or has changed, when a stakeholder asks "what does the data show", or when a result is about to be reported as significant. | `review.v1` → `.foundry/blackboard/<wave>/data-analyst.json` |
| `ml-engineer` | Use when a model is about to be trained, when a notebook trains a model with no baseline or no held-out set, or when a reported accuracy cannot be reproduced. | `review.v1` → `.foundry/blackboard/<wave>/ml-engineer.json` |
| `mlops-engineer` | Use when a notebook or a one-off training script is about to become a service, when nobody can say which model version is currently serving, when a production model has no monitoring, or when a bad deployment has no way back. | `review.v1` → `.foundry/blackboard/<wave>/mlops-engineer.json` |
| `model-evaluator` | Use before a model is approved for deployment, when only accuracy has been reported, when a model's error rate might differ by subgroup, or when a live model's inputs may have shifted since training. | `review.v1` → `.foundry/blackboard/<wave>/model-evaluator.json` |
<!-- gen:agents:end -->

## Skill

<!-- gen:skills:start -->
| Skill | Invocazione | Esempio |
|---|---|---|
| `evaluate-model` | `/foundry-data:evaluate-model [model-card] [--subgroup column]` | `/foundry-data:evaluate-model models/churn-v3.md --subgroup region` |
| `explore-dataset` | `/foundry-data:explore-dataset [dataset-path] [--question "..."]` | `/foundry-data:explore-dataset data/orders.csv --question "does the refund rate differ by channel?"` |
| `productionise-notebook` | `/foundry-data:productionise-notebook [notebook-or-script-path] [--target batch\|service\|scheduled\|jar]` | `/foundry-data:productionise-notebook notebooks/churn.ipynb --target batch` |
| `train-model` | `/foundry-data:train-model [dataset-profile] [--task classification\|regression\|forecasting\|ranking]` | `/foundry-data:train-model data/orders.profile.md --task classification` |

| Skill | Quando usarlo | Input → output |
|---|---|---|
| `evaluate-model` | Use before a model is approved for production, before a stakeholder repeats an accuracy or R² number in a meeting, when a metric was picked before the problem was understood, or when subgroup or fairness performance has never been checked. Produces docs/models/<model>.evaluation.md. | plan.v1 (from train-model) -> review.v1 + docs/models/<model>.evaluation.md |
| `explore-dataset` | Use when starting a new analysis or ML project, when someone hands over a dataset with no documentation, before any modelling pipeline is built on top of it, or when a model's suspiciously high accuracy needs an explanation. Produces docs/data/<dataset>.profile.md and a leakage checklist. | requirement.v1 -> plan.v1 + docs/data/<dataset>.profile.md |
| `productionise-notebook` | Use when a notebook produces a result someone wants to rely on repeatedly, before a model or analysis moves from "someone's laptop" to a shared or scheduled environment, when a notebook cannot be re-run top-to-bottom and reproduce its own output, or when there is no plan for noticing when a shipped model goes stale. Produces src/<module>/, tests, a pinned environment manifest, and a monitoring checklist. | docs/models/<model>.card.md -> src/<module>/ + .foundry/runbooks/<model>-monitoring.md |
| `train-model` | Use when a dataset has already been explored and judged sufficient, before writing "the model achieves X%" anywhere, when someone proposes adding model complexity without a baseline comparison, or when a Java data-mining pipeline (regression trees, pattern mining) needs the same rigour as a Python one. Produces docs/models/<model>.card.md and a versioned training run. | plan.v1 (from explore-dataset) -> plan.v1 + docs/models/<model>.card.md |

| Skill | Modello | Effort | Invocata da | Strumenti | Agente dichiarato | Fork |
|---|---|---|---|---|---|---|
| `evaluate-model` | `sonnet` | `medium` | tu o Claude | Strumenti consentiti: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit`, `mcp:blackboard_read` | `foundry-data:model-evaluator` | sì |
| `explore-dataset` | `sonnet` | `medium` | tu o Claude | Strumenti consentiti: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` | `foundry-data:data-analyst` | sì |
| `productionise-notebook` | `sonnet` | `medium` | tu o Claude | Strumenti consentiti: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` | `foundry-data:mlops-engineer` | no |
| `train-model` | `sonnet` | `medium` | tu o Claude | Strumenti consentiti: `Read`, `Grep`, `Glob`, `Bash`, `Write`, `Edit` | `foundry-data:ml-engineer` | no |

Claude Code legge `agent` insieme a `context: fork`. Dove la colonna Fork dice no, la skill nomina l'agente soltanto nel proprio testo.
<!-- gen:skills:end -->

## Hook

<!-- gen:hooks:start -->
Questo plugin non registra hook.
<!-- gen:hooks:end -->

## Cos'altro contiene

Ogni skill porta con sé una cartella `references/` con ricette concrete: file marker per il
riconoscimento dell'ecosistema e una tabella di equivalenza fra strumenti pandas/Weka/Smile/R, un
catalogo di dodici pattern di leakage con sintomo, verifica e correzione, ricette per valori
mancanti e outlier per famiglia di colonne, strategie di validazione per i tre casi di split,
ricette di baseline per tipo di task (con i corrispettivi `ZeroR` e `Dummy*` nominati), famiglie
di metriche con una tabella «quando ingannano», procedure di calibrazione e per sottogruppo, un
playbook di error analysis, una checklist da notebook a moduli, riproducibilità e packaging per
ecosistema (pip, Maven, Gradle, renv), e i controlli minimi di monitoraggio.

## Limiti

- Baseline e split sono verificabili; la conoscenza di dominio no. Questi agenti possono provare
  statisticamente che una feature perde il target, ma non possono dirti che una colonna non è
  disponibile al momento della predizione nel tuo processo di business. Quell'informazione è tua.
- La misura di equità richiede le etichette di sottogruppo. Dove un attributo protetto non è
  registrato — spesso per buone ragioni legali — la valutazione dichiara che la suddivisione è
  impossibile invece di riportare un numero che non può calcolare.
- Il rilevamento del drift confronta distribuzioni, non le spiega. Uno scostamento segnalato è un
  invito a indagare, non una conclusione.
- Nessuna versione di libreria, dataset o benchmark pubblico viene asserita in questo plugin. Ogni
  ricetta prescrive il rilevamento a runtime da lockfile, `dependency:tree` o file marker, perché
  una versione scritta dentro un asset è obsoleta la settimana dopo il rilascio.
