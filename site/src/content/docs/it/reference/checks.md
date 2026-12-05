---
title: Controlli e copertura dei task
description: Il runner dei controlli del kernel, il contratto check-result.v1 che scrive, la copertura dei task reali per plugin e lo stato stable o incubating che ogni plugin dichiara.
sidebar:
  order: 8
last_reviewed: "2026-11-30"
---

Un controllo Foundry è uno script che usa solo la libreria standard di Node ed esce con uno di tre
codici. Il kernel lo esegue, registra l'esito come `check-result.v1` e non trasforma mai «non ho
potuto guardare» in «ho guardato e non c'è nulla». Questa pagina descrive il runner, il contratto, il
catalogo dei task che misura i progressi e lo stato dichiarato da ogni plugin.

## Codici di uscita

| Uscita | Significato | `status` |
|---|---|---|
| `0` | pulito | `pass`, oppure `review` per un controllo euristico |
| `1` | violazioni trovate | `fail` |
| `2` | impossibile misurare: input mancante, non leggibile o fuori portata | `could-not-measure` |

Qualsiasi altra terminazione è anch'essa `could-not-measure`, con un `reason`. Nessuna è mai `pass`.

### Controlli euristici

Un controllo euristico deduce «assente, quindi a posto», per cui la sua uscita 0 non può valere come
`pass` (ROADMAP §2.3). Un controllo è euristico quando la sua voce di catalogo o di pack imposta
`heuristic: true`, oppure quando stampa su stdout un unico oggetto JSON con `"heuristic": true`. Lo
stdout può solo rendere euristico un controllo, mai declassare una voce che lo dichiara tale. Per un
controllo euristico:

| Uscita | `status` | `reason` |
|---|---|---|
| `0` | `review`: una persona deve giudicare l'esito | `heuristic` |
| `1` | `fail` | `null` |
| `2` | `could-not-measure` | `exit-2` |

Nessun percorso del codice trasforma `review` in `pass`. Il risultato registra `heuristic: true`.

## Il runner

`plugins/foundry-core/lib/checks.mjs` esegue un controllo e restituisce un oggetto `check-result.v1`:

```js
import { runCheck, writeCheckResult } from './lib/checks.mjs';

const result = await runCheck(
  { plugin: 'foundry-business', checkId: 'review-due', kind: 'script',
    target: 'scripts/review-due.mjs', args: ['--root', projectDir] },
  { pluginDir, timeoutMs: 60000 },
);
writeCheckResult(projectDir, result); // .foundry/blackboard/checks/foundry-business.review-due.json
```

- Il controllo viene eseguito come `node --import lib/check-preload.mjs <target> <args>`, tramite
  `execFile` e senza shell. Gli argomenti sono voci di argv, quindi `$(...)`, `;` o `%PATH%` arrivano
  al controllo così come sono. Il comando è il binario `node` in esecuzione, per cui su Windows non
  serve cercare in `PATHEXT`.
- Node esce con 1 su un'eccezione non gestita, esattamente come per «violazioni trovate». Il preload
  trasforma un errore non gestito, una promise rifiutata senza gestore, un errore di sintassi o un
  import fallito in uscita `70` più un marcatore su stderr, e il runner lo riporta come `crash`.
- `target` deve essere un file `.mjs`, `.js` o `.cjs` dentro il plugin. Un percorso assoluto, uno che
  esce dal plugin o un file mancante vengono riportati senza avviare alcun processo.
- `writeCheckResult` valida il risultato rispetto allo schema e alle regole fra campi descritte sotto,
  e si rifiuta di scriverne uno non valido.

La forma della specifica è quella dei `checks[]` di `pack.v2`: `kind` vale `script`, `glob`, `regex`
o `json-path`, e tutti e quattro vengono eseguiti (M12). `glob`, `regex` e `json-path` girano nel
processo (`lib/check-kinds.mjs`) sulla radice del progetto, con gli stessi tre codici: l'attesa è
rispettata `0`, non lo è `1`, l'input manca o non si legge `2`.

| Tipo | Campi | `0` | `1` | `2` |
|---|---|---|---|---|
| `glob` | `target` (un glob: `*` `?` `**` `{a,b}`), `expect` | un file corrisponde | nessuno corrisponde | la radice del progetto manca |
| `regex` | `target` (un glob di file), `pattern`, `flags` (`i` `m` `s` `u`), `expect` | il pattern trova | non trova | nessun file corrisponde o è leggibile |
| `json-path` | `target` (un file), `path` (`$` `.key` `['key']` `[n]`), `equals` o `expect` | il percorso esiste (con il valore) | non esiste | il file manca o non è JSON |

`expect: "absent"` che non trova nulla deduce "assente, quindi pulito", perciò è euristico: `review`,
mai `pass`. I target sono relativi, con barre in avanti e confinati nella radice del progetto; la
visita salta `.git` e `node_modules`, non segue link simbolici e oltre 50 000 voci riporta
`output-overflow`. Ogni risultato è un'evidenza per un controllo, mai un verdetto.

### Codici di `reason`

| `reason` | Quando |
|---|---|
| `heuristic` | un controllo euristico è uscito con 0; lo stato è `review` |
| `exit-2` | il controllo è uscito con 2 |
| `unexpected-exit-code` | un codice di uscita diverso da 0, 1 e 2 |
| `crash` | un errore non gestito, intercettato dal preload |
| `timeout` | il controllo ha superato `timeoutMs` (predefinito 60 000 ms) ed è stato fermato |
| `signal` | un segnale ha chiuso il processo, oppure è terminato senza codice di uscita |
| `output-overflow` | più output di quanto il runner conservi (predefinito 16 MiB) |
| `spawn-error` | il processo non è partito, per esempio per una directory di lavoro mancante |
| `script-missing` | il target non è un file dentro il plugin |
| `unsupported-kind` | un tipo che questo runner non esegue; oggi nessuno, resta per un tipo aggiunto da un contratto futuro |
| `invalid-spec` | un target malformato, argomenti non stringa o un tipo sconosciuto |

## `check-result.v1`

Campi obbligatori: `schema`, `producedBy`, `checkId`, `plugin`, `kind`, `target`, `status`,
`exitCode`, `reason`, `evidence`, `startedAt`, `finishedAt`, `durationMs`, `tool`. Facoltativi:
`args`, `heuristic`, `signal`, `reasonDetail`, `timeoutMs`, `runtime`. `status` vale `pass`, `review`,
`fail` o `could-not-measure`. Ogni enum è chiuso. L'elenco dei campi è in
[Contratti](/foundry/it/reference/contracts/).

`tool.version` viene letto dal manifest di `foundry-core` al momento dell'esecuzione. `evidence`
contiene il comando eseguito e gli ultimi 600 caratteri di stdout e stderr: si conserva la coda perché
un controllo stampa il verdetto per ultimo.

Il sottoinsieme del validatore non ha parole chiave condizionali, quindi `checkResultProblems()`
applica le regole che legano i campi fra loro:

- `pass` richiede `exitCode` 0 e `fail` richiede `exitCode` 1; entrambi richiedono `reason: null`.
- `review` richiede `exitCode` 0 e `reason: "heuristic"`, e un controllo euristico non è mai `pass`.
- `could-not-measure` richiede un `reason` e non porta mai `exitCode` 0 o 1.
- `exitCode` 2 e `reason: "exit-2"` compaiono sempre insieme.
- `finishedAt` non precede mai `startedAt`.

`review` è stato aggiunto prima della prima pubblicazione di `check-result.v1`, quindi il contratto
pubblicato ha quattro stati. Il maintainer può ancora rivedere questa scelta prima che il primo
rilascio la renda definitiva.

## Copertura dei task reali

I progressi si misurano come quota dei task reali e ricorrenti di un reparto che sono coperti, non
come numero di asset (ROADMAP §2.2). Ogni plugin mantiene un catalogo in
`plugins/<plugin>/references/tasks.json`:

```json
{
  "id": "find-overdue-parked-work",
  "title": "Find parked work whose promised review date has passed",
  "driver": "R",
  "source": "references/evidence.md",
  "covered": true,
  "assets": [{ "type": "check", "path": "scripts/review-due.mjs" }],
  "tests": ["test/review-due.test.mjs"]
}
```

- `driver` vale `R` (guidato da regole) o `H` (guidato da abitudini). `source` dice da dove viene il
  task.
- Un task è **coperto** quando ha un asset di tipo `check` o `skill` e un test elencato che
  esiste e nomina quell'asset per nome di file (una skill per nome di directory). La menzione
  approssima «un test lo esercita su una fixture». È la lettura rigorosa del §2.2: un `hook` o un
  `agent` possono comparire nell'elenco, ma da soli non coprono mai un task.
- Un task non coperto resta nel catalogo con `"covered": false` e un `reason`.
- Ogni percorso in `assets[]` e `tests[]` deve esistere, coperto o no. Un riferimento pendente è un
  errore.

```bash
node scripts/task-coverage.mjs foundry-business
```

stampa `coperti/totale`, la percentuale e la ripartizione R/H. Senza plugin indicati elenca tutti i
plugin, e uno senza catalogo appare come `no catalogue`, non come `0/0`. Codici di uscita: `0` quando
ogni catalogo è coerente, `1` quando una voce punta a qualcosa che non esiste o viola una regola, `2`
quando un plugin indicato o il suo catalogo manca o non è leggibile, oppure non esiste alcun catalogo.
La CI esegue il comando nel job `assets` di `validate.yml`.

`foundry-business` è il catalogo di riferimento. Al 2026-11-30 copre 2 task su 7: il controllo di
lint della flotta e quello delle revisioni scadute. Il registro delle azioni è un hook con test su
fixture, quindi con la lettura rigorosa resta non coperto, con questo motivo. Anche i task affidati
solo a una skill restano non coperti, perché nessun test su fixture li esercita.

## Stable e incubating

Ogni manifest di plugin dichiara il proprio stato (ROADMAP §2.5):

```json
"metadata": { "foundry": { "status": "stable" } }
```

`scripts/validate-assets.mjs` fallisce quando:

- un plugin non ha `metadata.foundry.status`, o ha un valore diverso da `stable` o `incubating`;
- la descrizione nel marketplace di un plugin incubating non inizia con `[incubating]`;
- un plugin incubating non mantiene `defaultEnabled: false`;
- la descrizione di un plugin stable inizia con `[incubating]`.

Tutti e tredici i plugin attuali sono `stable`, come stabilisce il §2.5. Prima della `1.0.0`,
«stable» significa *dentro il perimetro del congelamento*, non *collaudato*. Ogni plugin che la
roadmap aggiunge parte come `incubating`.
