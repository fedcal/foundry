---
title: CLI
description: Ogni sottocomando di foundry, con i suoi flag e argomenti reali e la forma esatta di ciò che stampa.
sidebar:
  order: 1
last_reviewed: "2026-11-30"
---

`foundry` è uno script Node.js distribuito in `plugins/foundry-core/bin/foundry.mjs`. Claude Code
aggiunge la directory `bin/` di un plugin al PATH, quindi il comando è disponibile appena
`foundry-core` è installato. Ha zero dipendenze a runtime e ogni sottocomando è sicuro da rieseguire.

## Risoluzione della radice di progetto

Ogni sottocomando risolve la radice allo stesso modo: parte da `CLAUDE_PROJECT_DIR` se impostata,
altrimenti dalla directory di lavoro corrente, e risale finché non trova una directory che contiene
`.foundry/` o `.git/`. Se non trova nessuna delle due, ricade sulla directory di partenza.

`foundry help` stampa la radice risolta: è il modo più rapido per verificare di operare sul progetto
che credi.

## Comandi

```
foundry init                  create or repair .foundry state in this project
foundry doctor                check state, memory, runbooks and artifacts
foundry memory index          rebuild the memory index
foundry memory search <q>     search stored facts
foundry memory prune          list expired, superseded and malformed facts
foundry tokens                report what this project's memory costs per session, labelled estimated or measured
foundry usage ingest <file>   record measured token counts from OTLP metrics or a transcript
foundry gates report          count blocked, escalated and overridden gate events per built-in gate id (counts and ids only)
foundry runbooks              list available runbooks
foundry validate <id> <file>  validate a JSON artifact against a contract
foundry profile [name]        list or apply a project profile
foundry uninstall [--apply]   remove the files install.mjs recorded (dry run by default; --apply only once every gate is off)
foundry repair [--apply]      restore deleted recorded files, report modified ones as drift
```

`runbook` è accettato come alias di `runbooks`. `help`, `--help` e `-h` stampano tutti il blocco di
uso qui sopra. Un comando non riconosciuto stampa `Unknown command "<nome>".`, poi il blocco di uso,
ed esce con `1`.

---

## `foundry init`

Nessun argomento.

Crea l'albero `.foundry/` (`scratch/`, `memory/`, `memory/facts/`, `runbooks/`, `blackboard/`,
`metrics/`), scrive `.foundry/config.json` e `.foundry/overrides.json` se non esistono, aggiunge
`.foundry/scratch/` e `.foundry/metrics/` a `.gitignore` se mancano, e costruisce l'indice di
memoria.

I file esistenti non vengono mai sovrascritti, quindi rieseguirlo ripara anziché azzerare.

```
Initialised Foundry state in .foundry
Next: seed memory with the `foundry-init` skill, then run `foundry doctor`.
```

Su un progetto che aveva già `.foundry/`, la prima parola è `Repaired` invece di `Initialised`.

## `foundry doctor`

Nessun argomento.

Esegue undici controlli sullo stato, le righe della scala (M16, M68: due o tre, più una per ogni
override di modello), poi altri quattro che guardano fuori da `.foundry` (integrità
degli hook, salute dei server MCP, coesistenza degli hook, file di regole), e stampa una riga per
ciascuno. Sono diciassette righe (due di scala) su un'installazione che dichiara un solo server MCP; la riga del server
si ripete per ogni server dichiarato. Ogni riga ha il prefisso `  ok  `, ` FAIL `, ` CNM  `
(non misurabile) oppure ` note `. Un controllo fallito aggiunge una seconda riga rientrata con il
dettaglio. (Dieci controlli sullo stato, quando `config.json` manca o non è analizzabile: il
controllo sui tipi non ha allora nulla da ispezionare e viene saltato.)

| Controllo | Fallisce quando |
|---|---|
| esiste la directory di stato `.foundry` | la directory manca |
| `config.json` presente e analizzabile come JSON | il file manca, oppure non è JSON valido — e in tal caso ogni impostazione al suo interno viene ignorata |
| ogni impostazione di `config.json` ha il tipo giusto | un'impostazione è analizzabile ma ha il tipo sbagliato, per esempio `"protectedPaths": "**/*.lock"` dove era atteso un array |
| livello di enforcement valido | `enforcement` non è `gate`, `warn` o `off` |
| numero di fatti attivi | mai — è informativo |
| indice dentro il budget | dei fatti sono stati esclusi per rientrare in `indexTokenBudget` |
| nessun titolo di fatto duplicato | due fatti attivi condividono il titolo, ignorando maiuscole e minuscole |
| ogni decisione e rischio registra la sua motivazione | un fatto `decision` o `risk` non ha una riga `**Why:**` |
| i runbook documentano il rollback | un runbook che parla di deploy, migrazione, rilascio, cancellazione o drop non ha una sezione `## Rollback` |
| nessun override di gate scaduto ancora nel file | un override in `.foundry/overrides.json` ha una data `expires` passata |
| ogni artefatto della blackboard valida sul suo contratto | un artefatto non è analizzabile, ha uno `schema` sconosciuto o mancante, oppure fallisce la validazione |
| integrità degli hook | uno script di hook, una voce di `hooks.json` o un file di libreria che importa differisce dallo SHA-256 in `hooks/integrity.json` del plugin (`node scripts/hook-integrity.mjs --write` lo rigenera dopo una modifica rivista); `CNM` quando nessun manifest è leggibile |
| salute dei server MCP | un server MCP dichiarato parte ma non risponde a `tools/list` (`FAIL`); `CNM` quando non si riesce a interrogarlo |
| coesistenza degli hook | non fallisce mai: una `note` elenca gli eventi che anche un altro plugin o livello di impostazioni gestisce. Ognuno viene eseguito; la nota è l'elenco |
| file di regole | non fallisce mai: una `note` elenca gli agenti citati in `~/.claude/rules/` o `.claude/rules/` che non sono installati |
| scala (M16) | `scale` non nomina alcuna scala di `profiles/scales.json` (è allora trattata come la più severa). Una scala non impostata è una `note`; una impostata è `ok` ed elenca le otto dimensioni che governa |
| registro delle azioni (M16) | solo sotto una scala che rende obbligatorio il registro: `business.actionLedger` è `false`, `enforcement` è `off`, oppure `foundry-business` non è abilitato |
| classe avversariale (M68) | mai: mostra sempre modello ed effort della classe da `agent-classes.json` |
| override di modello (M68) | un override di `scales.json` per la scala attiva non è valido o tocca la classe avversariale; ognuno valido è una `note` che nomina il profilo di scala che lo ha impostato |

```
  ok   .foundry state directory exists
         /home/me/project/.foundry
  ok   config.json present and parses as JSON
  ok   every setting in config.json has the right type
  ok   enforcement level is valid ("gate")
  ok   12 active facts (3 expired or superseded)
  ok   index within budget (~1840/4000 tokens)
  ok   no duplicate fact titles
 FAIL  every decision and risk records its reasoning
         fact-0007, fact-0011
  ok   4 runbooks, all mutating ones document rollback
  ok   no expired gate overrides still in the file
  ok   every blackboard artifact validates against its contract

1 check(s) failed.
```

Il codice di uscita è `1` se un controllo è fallito, `2` se nulla è fallito ma almeno un controllo non
è stato misurabile (`CNM`), `0` altrimenti, e in quel caso l'ultima riga è `All checks passed.` Una
`note` non cambia mai il codice di uscita.

## `foundry memory`

```
foundry memory [index|search <query>|prune]
```

Il sottocomando è `index` quando viene omesso. Qualsiasi altro valore stampa
`Usage: foundry memory [index|search <query>|prune]` ed esce con `1`.

### `foundry memory index`

Ricostruisce `.foundry/memory/INDEX.md` e riporta quanto budget è stato usato.

```
12/15 facts listed, ~1840 tokens, 3 omitted.
```

I fatti esclusi non vengono cancellati: restano semplicemente fuori dall'indice sempre caricato e
rimangono recuperabili tramite `memory_search`.

### `foundry memory search <query>`

Tutti gli argomenti restanti vengono uniti con spazi e usati come query. Restituisce al massimo 10
risultati.

```
fact-0004  [decision/high]  Persistence layer uses Flyway, not Liquibase
fact-0009  [constraint/medium]  The reporting database is read-only for the API
```

Stampa `No match.` quando nulla supera la soglia di punteggio.

### `foundry memory prune`

Elenca i candidati. **Non cancella nulla.**

```
Prune candidates (nothing is deleted automatically):

  expired:
    - fact-0002 — expired 2026-06-30
  superseded:
    - fact-0005 — superseded by a newer fact
  missing reasoning:
    - fact-0011 — add a **Why:** line

Retire a fact by setting `expires`, not by deleting it: the history of a decision is part of its value.
```

Le sezioni senza voci vengono omesse del tutto.

## `foundry tokens`

Nessun argomento. Riporta quanto costa per sessione la configurazione di memoria del progetto.

```
Foundry token accounting

  memory index (always loaded)   ~1840 tokens  (budget 4000) [estimated]
  facts, retrieved on demand     ~9210 tokens across 15 facts [estimated]
  runbooks, retrieved on demand  ~6400 tokens [estimated]
  blackboard artifacts           ~24800 tokens (never loaded wholesale) [estimated]

  eager loading would cost       ~40410 tokens per session [estimated]
  index-first costs              ~1840 tokens per session [estimated]
  saving                         ~38570 tokens per session (95%) [estimated]

Estimates use ~4 characters per token. For billed usage see /cost and /usage.

Measured usage (from OpenTelemetry metrics or transcripts you ingested)
  none recorded, so every figure above is [estimated]. ...
```

Every figure carries `[estimated]` or `[measured]`. After `foundry usage ingest`, a measured block lists
totals per session, agent, model, plugin, skill, wave and workflow with the cache-read ratio
(`could-not-measure` when the source has no cache counts). See
[Token accounting](/foundry/it/reference/token-accounting/).

La riga `saving` viene stampata solo quando c'è qualcosa da caricare. La percentuale è
`1 - indice / eager`, arrotondata.

## `foundry runbooks`

Nessun argomento. Elenca ogni runbook con lo slug allineato a 28 caratteri, il titolo, e il trigger
su una seconda riga rientrata quando ne è dichiarato uno.

```
deploy-production            Deploy to production
                             trigger: deploy, release to prod
rotate-api-keys              Rotate third-party API keys
```

Senza runbook:

```
No runbooks. Create one with the `runbook` skill after any task worth repeating.
```

## `foundry gates report`

```
foundry gates report [--json]
```

Conta quante volte ciascun gate ha bloccato una chiamata, l'ha rimandata a te, oppure è stato
superato con un override registrato. Legge il log locale delle metriche
(`.foundry/metrics/events.jsonl` e l'unica generazione ruotata accanto, `events.1.jsonl`) e stampa
sul terminale. **Non viene trasmesso nulla**: il comando non apre connessioni di rete e non scrive
file. Esiste perché un tester possa incollare il risultato in una issue di feedback, ed è per questo
che stampa così poco.

```
Foundry gates report
Counts and rule ids only. Nothing is transmitted: this reads the local metrics log and prints here.

rule                   blocked  escalated  override-used
protected-path               0          1              0
rm-recursive-force           2          0              1
secret:aws-access-key        1          0              0
other                        1          1              0
total                        4          2              1

gate events: 7
malformed lines: 1
other: gate events whose id is not a built-in Foundry gate id. The id is never printed.
```

**Che cosa stampa, e nient'altro.** Le etichette fisse qui sopra, gli id dei gate integrati e numeri
interi. L'output è costruito da una lista di ciò che è ammesso; non è il log con alcuni campi tolti.

| Parte dell'output | Da dove viene |
|---|---|
| una riga per gate | il campo `gate` dell'evento, solo quando è uno degli id di gate integrati in Foundry: gli id delle regole di `guard-bash` e `command-too-long`, `secret:<id>` per ogni forma di credenziale del gate di scrittura, `foundry-config`, `protected-path`, `read-before-write`, `connector`, `connector-approver`, `verify-before-claiming`, `unreadable-input` e `growth-claim-substantiation`. Un gate che non è mai scattato non ha riga |
| `blocked`, `escalated`, `override-used` | il campo `kind` dell'evento: `gate_blocked`, `gate_escalated`, `gate_override_used`. Nessun altro tipo viene letto |
| `other` | gli eventi di gate il cui `gate` è qualsiasi altra cosa: il nome di una regola che Foundry non distribuisce, un valore che non è affatto un id. Vengono contati; il valore non viene mai stampato |
| `total`, `gate events` | somme delle righe |
| `malformed lines` | le righe che non sono un oggetto JSON. Vengono contate e mai stampate |

**Che cosa non stampa mai.** Quei due campi sono gli unici che il comando legge da un evento, quindi
nient'altro di ciò che un evento contiene può arrivare all'output: né il percorso del file (`file`),
né il nome dello strumento o del server MCP (`tool`), né il motivo dell'override (`reason`), né la
skill, l'agente o la query di ricerca (`skill`, `agent`, `query`), né il testo del comando, né la
marca temporale (`ts`). Il report non contiene date né orari, e nessun nome di progetto, di
directory, di host o di utente, tanto nel report quanto nelle sue righe di errore. Gli eventi che
non sono decisioni di un gate (ricerche in memoria, uso di token, scritture sulla blackboard) non
vengono contati né menzionati. Il log è trattato come input non fidato: le sequenze di escape del
terminale che contiene non possono raggiungere il tuo terminale, perché nessun testo del log viene
mai riprodotto.

`--json` stampa le stesse cifre e rispetta la stessa lista:

```json
{
  "report": "foundry-gates-report",
  "version": 1,
  "status": "measured",
  "rules": [
    { "id": "rm-recursive-force", "blocked": 2, "escalated": 0, "overrideUsed": 1 }
  ],
  "other": { "blocked": 0, "escalated": 0, "overrideUsed": 0 },
  "totals": { "blocked": 2, "escalated": 0, "overrideUsed": 1 },
  "gateEvents": 3,
  "malformedLines": 0
}
```

I codici di uscita seguono la convenzione dei controlli. «Non ho potuto guardare» non viene mai
riportato come «nessun gate è scattato»:

| Uscita | Significato |
|---|---|
| `0` | misurato. Un log che esiste ed è vuoto è uno zero reale: ogni conteggio è `0` |
| `1` | errore d'uso: qualsiasi cosa diversa da `gates report [--json]`. Stampa `usage: foundry gates report [--json]` su stderr e non riproduce alcun argomento |
| `2` | impossibile misurare: il log delle metriche non c'è, oppure una sua generazione non è un file regolare, non si può leggere o supera i 64 MB. Stampa una sola riga, `could-not-measure: <motivo>`, e nessuna cifra. Con `--json`, `status` è `could-not-measure` e `reason` è `no-log`, `unreadable-log`, `log-too-large` o `internal-error` |

Limiti. I conteggi sono ciò che il log contiene: il comando non verifica che un evento sia stato
scritto da un hook, quindi un log modificato a mano restituisce quello che contiene. Un conteggio
dice quante volte un gate è scattato, non su che cosa. Il log è locale a un progetto e a una
macchina, e `.foundry/metrics/` è messo in `.gitignore` da `foundry init`. Leggi l'output prima di
incollarlo: è abbastanza breve da controllarlo a occhio.

## `foundry packs`

Legge i pacchetti attraverso il loader del kernel (`lib/packs.mjs`), dalla cartella `packs/` di ogni
plugin abilitato. È così che `compliance-engine` legge i pacchetti.

| Comando | Che cosa fa |
|---|---|
| `foundry packs [list] [--json]` | ogni pacchetto caricato (`kind/id`, formato, plugin, numero di controlli, genitore) e ogni problema di caricamento |
| `foundry packs show <ref> [--profile <file>] [--control <id>]` | un pacchetto risolto in JSON: dati del genitore uniti, controlli ereditati e delle suddivisioni elencati, ciascuno con `allowedStatuses` e, con un profilo, la sua `applicability` |
| `foundry packs check <ref> [--control <id>]` | esegue i `checks[]` dei controlli con il runner e stampa JSON `check-result.v1` |

`<ref>` è `kind/id`, oppure `id` quando un solo tipo lo usa. `--plugins-dir <dir>` legge un'altra
cartella di plugin. Codici di uscita: `0` pulito, `1` un pacchetto non caricato o un controllo
fallito, `2` impossibile misurare (nessun pacchetto, riferimento sconosciuto, profilo illeggibile,
un controllo che non ha potuto misurare).

## `foundry validate <schema-id> <percorso-json>`

Entrambi gli argomenti sono obbligatori. `<schema-id>` è un id di contratto come `finding.v1`;
`<percorso-json>` è il percorso dell'artefatto.

```
$ foundry validate finding.v1 .foundry/blackboard/audit/appsec-reviewer.json
VALID against finding.v1
```

In caso di fallimento l'output va su stderr e il codice di uscita è `1`:

```
INVALID against finding.v1:
  - missing required property "failureScenario"
  - severity: must be one of critical, high, medium, low, info
```

Con un argomento mancante: `Usage: foundry validate <schema-id> <path-to-json>`, uscita `1`.
Con un contratto sconosciuto: `Unknown contract "x". Available: adr.v1, compliance-check.v1, …`,
uscita `1`.

## `foundry uninstall` e `foundry repair`

Al termine di ogni installazione, `scripts/install.mjs` scrive `.foundry/install-state.json`. Il file
elenca ogni file che l'installer ha copiato in `.claude/` (modalità local), come percorso POSIX
relativo alla radice del progetto con il suo sha256, e ciò che ha unito in `.claude/settings.json` e
`.mcp.json`. Questi due comandi agiscono su quel registro e su nient'altro.

```
foundry uninstall [--dry-run | --apply]
foundry repair    [--dry-run | --apply]
```

`uninstall --apply` spegne tutti i gate di Foundry, quindi viene eseguito solo quando sono già
spenti: si rifiuta finché un `.foundry/config.json` che governa il progetto (quello del progetto e
ogni `.foundry/` sopra di esso fino alla radice del repository) ha un `enforcement` diverso da
`"off"` (un file assente vale come il predefinito, `"gate"`) o un `lateralStrike` diverso da `"off"`,
e li elenca uno per uno. Imposta prima quei valori nel tuo editor; Claude Code chiede conferma prima
di ogni scrittura su `config.json`. Nessuna opzione e nessun terminale aggira questo controllo. Una
prova a secco (dry run) non viene mai rifiutata.

Entrambi usano `--dry-run` come predefinito: stampano ciò che farebbero e non modificano nulla.
Passare entrambi i flag è un errore (uscita `1`). Il registro è trattato come input non fidato:
`foundry init` lo aggiunge a `.gitignore` e i suoi percorsi vengono verificati a ogni lettura e di
nuovo subito prima di ogni eliminazione o copia. Un percorso assoluto, un segmento `..`, un percorso
fuori da `.claude/agents/` o `.claude/skills/`, o un percorso che passa per un symlink o una
junction è segnalato come `unsafe` e non viene mai toccato. Un registro raggiunto a sua volta
tramite symlink è illeggibile (uscita `2`). Un file modificato non viene mai eliminato, e non esiste
un flag per forzarlo.

Ogni azione stampa una riga, `  <verbo> <percorso>`:

| Verbo | Significato |
|---|---|
| `remove` | (`uninstall`) registrato e invariato dall'installazione: con `--apply` viene eliminato |
| `keep` | (`uninstall`) il file esisteva prima dell'installazione, quindi non viene mai eliminato |
| `missing` | (`uninstall`) già assente |
| `restore` | (`repair`) eliminato dopo l'installazione: viene ricopiato dall'albero del plugin a cui appartiene la CLI `foundry` in esecuzione (il campo `repo` del registro è ignorato), solo se l'origine ha ancora l'hash registrato |
| `unrestorable` | (`repair`) eliminato, ma l'origine non c'è più o è cambiata: riesegui l'installer |
| `drift` | modificato dopo l'installazione. **Non viene mai eliminato né sovrascritto.** Controllalo tu |
| `unsafe` | il registro indica un percorso fuori dal progetto o raggiunto tramite symlink, oppure `.claude/settings.json` / `.mcp.json` è un symlink: lasciato intatto |

`uninstall --apply` annulla anche esattamente ciò che l'installer ha aggiunto a
`.claude/settings.json` (le sue chiavi in `enabledPlugins`, il marketplace `foundry`, le sue voci di
hook) e a `.mcp.json` (i suoi server). Elimina uno dei due file solo se l'installer lo ha creato e non
rimane altro. Lascia al loro posto `CLAUDE.md`, le regole di permesso aggiunte da un profilo e tutta
la directory `.foundry/` (memoria, runbook, configurazione), elencandoli sotto `Left in place:`.
Elimina il registro quando non resta nulla di registrato, e lo conserva finché esiste un file in
`drift`.

I codici di uscita seguono la convenzione dei controlli:

| Uscita | Significato |
|---|---|
| `0` | tutto a posto: ogni file registrato è stato gestito, oppure l'installazione corrisponde al registro |
| `1` | rilievi: `drift`, `unsafe`, `unrestorable` oppure (dry run di `repair`) danni da ripristinare |
| `2` | impossibile misurare: manca un `.foundry/install-state.json` leggibile. Nulla è stato toccato |

Un'installazione in modalità marketplace non copia file, quindi il suo registro non ne elenca e
`uninstall` annulla soltanto le voci in settings.

---

## `foundry profile [nome]`

Senza argomento elenca i profili trovati in `profiles/` con l'id allineato a 26 caratteri:

```
Available profiles:

  angular-spring-enterprise  Full-stack enterprise product: Angular frontend, Spring Boot services, relational database, strict gates.
  full                       All thirteen plugins. Use to explore Foundry; in a real project pick a narrower profile to keep discovery cheap.
  oss-library                A public library or tool: governance, documentation, semantic versioning, contributor workflow.
  pa-italia                  Software for the Italian public sector: AgID guidelines, accessibility obligations, reuse, procurement evidence.
  startup-mvp                Move fast without setting fire to the future: lighter gates, economics on, heavy process off.

Apply one with: foundry profile <id>
```

Con un nome, fonde il profilo in `.claude/settings.json` — registrando il marketplace `foundry`,
unendo `enabledPlugins` e unendo le liste di permessi `allow`, `ask` e `deny` — poi fonde il
`foundryConfig` del profilo in `.foundry/config.json`.

```
Applied profile "angular-spring-enterprise".
  plugins: foundry-core, foundry-dev, foundry-quality, foundry-ops, foundry-pmo, foundry-legal
  settings: .claude/settings.json

Restart Claude Code, or run /reload-plugins, for the change to take effect.
```

Un nome sconosciuto stampa `No profile "<nome>".` ed esce con `1`.

`--scale <id>` (oppure `--scale=<id>`) scrive anche `scale` in `.foundry/config.json` e abilita i
plugin che quella scala elenca in `profiles/scales.json` (`sme` ed `enterprise` aggiungono
`foundry-business`). Viene validato prima di scrivere qualsiasi cosa: una scala sconosciuta, o un
`scales.json` assente, esce con `1` e lascia intatti entrambi i file. Senza `--scale`, una `scale`
già presente viene mantenuta. `scales.json` non è un profilo di contesto: l'elenco lo salta e
`foundry profile scales` esce con `1`. Vedi [Profili](/foundry/it/start/profiles/#scala-solo-pmi-enterprise).

**Un profilo rende soltanto più severo il progetto, in ogni progetto.** Che il progetto sia nuovo
o già inizializzato, `foundry profile` (e `scripts/install.mjs --profile`) applica solo ciò che sa
classificare come più severo o neutro: plugin, regole `ask` e `deny`, un `defaultMode` strettamente
più severo di quello che `settings.json` indica già, un `enforcement`, un
`lateralStrike` o una `scale` più severi (classificati con il `profiles/scales.json` distribuito),
altri percorsi protetti (i due elenchi vengono uniti), classi di strumenti `outward` e
`irreversible`, interruttori che si accendono, e `indexTokenBudget`, `memoryRetrieval` e
`tokenBudgets`. Tutto il resto viene trattenuto: un livello o una scala più bassi, un interruttore
che si spegne a qualunque profondità (`growth.claimGuard`, `lateral.enabled`, `connectors.gate`, …),
classi `read` o `local`, un `handoffSummaryTokenBudget` più grande, ogni chiave che non sa
classificare, ogni regola `allow` e qualunque altro `defaultMode`. Un progetto nuovo parte quindi da
`enforcement: "gate"`, qualunque cosa chieda il profilo. Le elenca sotto `Not applied` e stampa,
per `.foundry/config.json` e per `.claude/settings.json`, le chiavi di primo livello esatte con i
valori JSON che le applicherebbero. Quella modifica la fai tu, nel tuo editor: una scrittura su
`config.json` da Claude Code richiede sempre una conferma, e `settings.json` è un tuo file. Nessuna
opzione, nessun terminale e nessuna variabile d'ambiente fa sì che la CLI le applichi, perché un
programma che pilota la CLI può fornire tutti e tre; `--force` non esiste più. In un progetto
inizializzato `FOUNDRY_PROFILES_DIR` e una cartella `./profiles/` del progetto vengono ignorate,
quindi il profilo è sempre uno di quelli distribuiti con Foundry. Prima di scrivere qualunque cosa,
entrambi rifiutano una radice che è la tua cartella home (confrontando i percorsi reali), una radice
il cui `.claude/settings.json` porta al tuo file di impostazioni utente, e una radice senza `.git` né
`.foundry/`: eseguili dentro il repository che vuoi configurare. Elencare i profili (`foundry profile`
da solo) non viene mai rifiutato. La regola `foundry-config-write` di `guard-bash` nega ancora, accanto a
`foundry profile` o `foundry uninstall`, un comando che toglie l'export a `CLAUDECODE`, imposta
`FOUNDRY_PROFILES_DIR`, passa `--force` o avvolge la CLI in uno pseudo-terminale, ma solo come
difesa in profondità: non vede una CLI raggiunta tramite un link simbolico, una variabile, un glob o
un carattere di escape, e la CLI non fa affidamento su di essa.

### Profili

| Profilo | Plugin | `enforcement` |
|---|---|---|
| `angular-spring-enterprise` | core, dev, quality, ops, pmo, legal | `gate` |
| `oss-library` | core, oss, research, quality, dev | `gate` |
| `pa-italia` | core, legal, dev, quality, pmo, oss, economics | `gate` |
| `startup-mvp` | core, dev, economics, research | `warn` |
| `full` | tutti e nove | `gate`, con `indexTokenBudget: 6000` |

## Limiti

- La fusione dei permessi è additiva. `foundry profile` non rimuove mai una voce già presente, il
  che significa che applicare due profili in sequenza lascia l'unione di entrambi.
- I valori di token sono stime a circa quattro caratteri per token, non output di un tokenizer.
- `foundry profile` scrive `.claude/settings.json`; non installa i plugin. Li installa Claude Code
  al caricamento successivo delle impostazioni.
