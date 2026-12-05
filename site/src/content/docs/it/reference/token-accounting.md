---
title: Contabilità dei token e budget
description: Come Foundry registra l'uso misurato dei token, etichetta ogni cifra stimata o misurata, riporta il rapporto di cache-read e avvisa quando un'ondata supera il suo budget di token.
sidebar:
  order: 10
last_reviewed: "2026-11-30"
---

Foundry stampava un solo tipo di numero: una stima a circa quattro caratteri per token. Da M69 ogni
cifra è etichettata `[estimated]` o `[measured]`, e `foundry usage ingest` è il modo in cui entra un
numero misurato. Il denaro non si calcola qui: resta in `foundry-economics` e in `pricing.json`.

## Che cosa conta come misurato, e da dove

| Fonte | Stato al 30/11/2026 | Che cosa dà |
|---|---|---|
| Metriche OpenTelemetry `claude_code.token.usage`, scritte su file | Documentata da Claude Code (pagina monitoring-usage, letta il 30/11/2026) e letta dal binario 2.1.332 | input, output, `cacheRead`, `cacheCreation`, per modello, agente, skill e plugin |
| Trascrizioni di sessione in `~/.claude/projects` | **Osservata, non documentata.** Verificata su una macchina il 30/11/2026: le righe dell'assistente hanno `message.usage` con `input_tokens`, `output_tokens`, `cache_read_input_tokens` e `cache_creation_input_tokens`, e una risposta occupa più righe che ripetono lo stesso uso | per sessione e modello, senza nome di agente |
| `/cost` e `/usage` | Solo interattivi | non leggibili da macchina qui |

La forma della trascrizione può cambiare a ogni release. Preferisci la fonte OpenTelemetry e usa le
trascrizioni come ripiego. Se entrambe coprono una sessione, Foundry conta le righe OpenTelemetry e
ignora quelle della trascrizione di quella sessione: nulla è contato due volte.

## Raccogliere le metriche OpenTelemetry su file

Foundry legge solo file e non ascolta sulla rete. Serve un collector che scriva OTLP/JSON su disco.
Le variabili di Claude Code qui sotto sono documentate; l'exporter `file` del collector è descritto
nella documentazione dell'OpenTelemetry Collector. **I test di questo repository girano su fixture
della forma OTLP/JSON, non su un export di un collector reale**: controlla il primo export prima di
fidarti.

```bash
export CLAUDE_CODE_ENABLE_TELEMETRY=1
export OTEL_METRICS_EXPORTER=otlp
export OTEL_EXPORTER_OTLP_PROTOCOL=http/json
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
# I contatori devono arrivare come delta. L'output cumulativo verrebbe sommato di nuovo a ogni intervallo.
export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta
```

```yaml
# collector.yaml: riceve OTLP su HTTP, scrive una richiesta JSON per riga
receivers:
  otlp:
    protocols:
      http: {}
exporters:
  file:
    path: ./otel-metrics.jsonl
service:
  pipelines:
    metrics:
      receivers: [otlp]
      exporters: [file]
```

L'exporter console stampa un dump specifico del linguaggio, non OTLP/JSON, e non viene letto.

I nomi oscurati prima di Claude Code 2.1.273 non danno attribuzione ad agente, skill o plugin, e le
richieste `plugin_model_*` sono contate solo da 2.1.324: i totali salgono a quella release.

## Ingestione

```bash
foundry usage ingest otel-metrics.jsonl --wave audit-2026-12
foundry usage ingest ~/.claude/projects/<progetto>/<sessione>.jsonl
foundry tokens
```

Il formato è riconosciuto dal contenuto. `--wave` e `--workflow` etichettano le righe perché un
budget le trovi. Ingerire due volte lo stesso contenuto non scrive nulla la seconda volta.

**Conteggi, mai contenuto.** Ogni riga è un evento `usage` in `.foundry/metrics/events.jsonl`
costruito da una lista di chiavi ammesse: `session`, `agent`, `skill`, `plugin`, `model`, `source`,
`wave`, `workflow`, `input`, `output`, `cacheRead`, `cacheCreation` e `batch`. I campi nome devono
sembrare identificatori, quindi una frase in un campo nome viene scartata. I lettori non aprono mai
testo dei messaggi, input o output degli strumenti. Un test inserisce testo di prompt in entrambe le
fixture e fallisce se ne arriva nel file.

## Etichette e rapporto di cache-read

`foundry tokens` e l'MCP `token_report` marcano ogni cifra `estimated` o `measured`
(`"basis": "estimated"` in `token_report`). Senza ingestione tutte le cifre sono stime e l'output lo
dice.

Il rapporto di cache-read è i token di cache-read divisi per tutti i token di input
(`input + cacheRead + cacheCreation`). Se la fonte non espone i conteggi di cache stampa
`could-not-measure`, mai `0`.

## Costo

```bash
node plugins/foundry-economics/skills/ai-spend-report/scripts/aggregate-events.mjs
```

Il report aggiunge una tabella di uso misurato: uso per la voce corrispondente di `pricing.json`. Un
modello senza prezzo, o con segnaposto a zero, mostra `<<UNPRICED>>`, mai zero. Un `pricing.json` con
`asOf` più vecchio di 90 giorni è segnalato come scaduto. Cache-write e cache-read usano
`cacheWritePerMTok` e `cacheReadPerMTok`; se manca una delle due e quei token esistono, il modello
resta senza prezzo.

## Budget di token

```json
{ "tokenBudgets": { "audit-2026-12": { "tokens": 2000000, "scope": "wave" } } }
```

`scope` è `wave` (predefinito) o `workflow`. A `SessionEnd` Foundry confronta il totale misurato
delle righe etichettate con quel nome; se non ce ne sono, stima dagli artefatti in
`.foundry/blackboard/<nome>/`. Oltre il budget stampa una riga su stderr e registra `budgetWarnings`
sull'evento `session_end` esistente, dichiarando `measured` o `estimated`. Non esiste un terzo tipo
di evento.

**I budget avvisano soltanto.** Nessun hook è verificato nel fermare un'ondata o un workflow in corso,
in modalità interattiva e headless. `"mode": "stop"` è quindi rifiutato dalla validazione della
configurazione con un messaggio (lo mostra `foundry doctor`) e la voce non viene applicata. Non viene
mai accettato e poi ignorato.

## Cambi di modello

`PostModelSwitch` scrive un evento `model_switch` con `session`, `from`, `to` e l'origine del cambio
quando Claude Code ne riporta una fra `command`, `picker`, `sdk`, `auto` o `resume`. Se un cambio
invalidi la cache del prompt non è stabilito, quindi Foundry non stampa alcun avviso sulla cache.
