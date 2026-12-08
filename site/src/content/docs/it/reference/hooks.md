---
title: Hook e gate
description: Ogni hook di Foundry — evento, matcher, che cosa blocca, il messaggio esatto che restituisce e il percorso di override documentato.
sidebar:
  order: 3
last_reviewed: "2026-11-30"
---

`foundry-core` registra quattordici script di hook su dieci eventi in `plugins/foundry-core/hooks/hooks.json`. Tutti usano la
*forma exec* degli hook (`command` + `args`, mai una pipeline di shell), così girano senza modifiche
su Linux, macOS e Windows.

Cinque di essi possono bloccare. Gli altri iniettano contesto o registrano una metrica.

## Tutti gli hook

| Evento | Matcher | Script | Timeout | Bloccante |
|---|---|---|---|---|
| `SessionStart` | `startup\|resume\|clear` | `session-start.mjs` | 15 s | no |
| `UserPromptSubmit` | — | `prompt-context.mjs` | 20 s | no |
| `PreToolUse` | `Bash` | `guard-bash.mjs` | 15 s | **sì** |
| `PreSkillShellCommand` | `Bash` | `guard-bash.mjs` | 15 s | **sì** (solo deny) |
| `PreToolUse` | `Write\|Edit\|NotebookEdit` | `guard-write.mjs` | 15 s | **sì** |
| `PreToolUse` | `mcp__.*` | `connector-gate.mjs` | 15 s | **sì** (ask; deny sotto `enterprise` senza approvatore) |
| `PostToolUse` | `Write\|Edit` | `validate-contract.mjs` | 20 s | no |
| `PostToolUse` | `Read\|Grep\|Write\|Edit\|NotebookEdit` | `track-read.mjs` | 10 s | no |
| `SubagentStart` | — | `lateral-inject.mjs` | 10 s | no; non invia nulla se `lateral.enabled` non è `true` |
| `SubagentStop` | — | `subagent-firewall.mjs` | 15 s | **sì** |
| `SubagentStop` | — | `strike-check.mjs` | 10 s | solo con `lateralStrike: "block"`; distribuito a `"off"` |
| `Stop` | — | `stop-verify.mjs` | 25 s | **sì** |
| `PreCompact` | — | `precompact-persist.mjs` | 20 s | no |
| `SessionEnd` | — | `session-end.mjs` | 5 s | no |
| `PostModelSwitch` | — | `model-switch.mjs` | 5 s | no |

Ogni guardia legge `.foundry/config.json`. Quando `enforcement` è `off`, ogni guardia restituisce
subito nessuna opinione. Quando è `warn`, `guard-bash` degrada il diniego a un `ask` su
`PreToolUse`, ma non su `PreSkillShellCommand`: un comando iniettato non può chiedere conferma e
Claude Code tratta `ask` come un diniego, quindi nega e spiega perché. I rilevatori di segreti
continuano a negare. `subagent-firewall` e `stop-verify` sono governati dalle proprie
impostazioni — `handoffSummaryTokenBudget` e `verifyOnStop` — e vengono disattivati solo da
`enforcement: off`.

**Un input illeggibile viene negato.** `guard-bash`, `guard-write`, `connector-gate` e `guard-claims`
di `foundry-growth` falliscono in chiusura. Dopo `foundry init` e con la guardia attiva, negano una
chiamata il cui input è vuoto, non è JSON valido, non è un oggetto JSON oppure non ha il campo che la
guardia legge (`tool_input.command`, il percorso del file o `tool_name`). Il motivo inizia con
``Foundry gate `<name>` denied this tool call because its hook input was unreadable:``. Elenca al
massimo dodici nomi di campi di primo livello, utili a diagnosticare il payload di un altro strumento
che importa gli hook di `.claude/`, e mai un valore. `enforcement: "warn"` non attenua questo
diniego. Per lavorare senza le guardie, imposta `"enforcement": "off"`. Gli altri hook non bloccano
mai per un input illeggibile.

**A quale progetto obbedisce una guardia.** Una guardia non si ferma al primo `.git` sopra la
cartella di lavoro: un clone annidato, un submodule o un `mkdir x/.git` risolvevano a una radice
senza `.foundry/` e disattivavano ogni guardia. Ogni `.foundry/` fino al repository più esterno
governa la guardia, e combinarli non indebolisce mai una guardia, perché un `.foundry/` annidato
può essere stato piazzato da chiunque possa creare una cartella:

- vale l'`enforcement` più restrittivo, e l'interruttore di una guardia (`secretScan`,
  `readBeforeWrite`, `connectors.gate`, `growth.claimGuard`) è spento solo se lo spengono tutti;
- i `protectedPaths` si sommano, e un percorso viene confrontato rispetto a ogni progetto che
  governa, così un progetto annidato non può sottrarre il `.github/workflows/` esterno;
- `connectors.toolClasses`: le voci `outward` e `irreversible` valgono da qualunque livello; una voce
  `read` o `local`, che esenta uno strumento dalla guardia dei connettori, vale solo se tutti
  elencano lo stesso pattern;
- due valori di `scale` diversi si risolvono nella scala più restrittiva;
- un override in `overrides.json`, o un'attestazione in `approvals.json`, conta solo se ce l'hanno
  tutti.

Un progetto che non ha mai eseguito `foundry init` dentro un repository che lo ha fatto è quindi
sorvegliato.

**Quando una guardia fallisce.** Ogni voce di guardia in `hooks.json` imposta `onFailure: "block"`,
quindi una guardia che va in errore o in timeout blocca la chiamata invece di lasciarla passare
(Claude Code 2.1.295 o successivo). Prima di `foundry init` o con `enforcement: "off"` una guardia
che va in errore non esprime comunque alcuna opinione.

:::caution[Se `node` non parte, ogni chiamata sorvegliata è bloccata]
Le guardie eseguono `node` dal tuo `PATH`. Se manca, è rotto o è troppo vecchio per avviarsi, l'hook
fallisce prima che parta qualunque codice di Foundry, e `onFailure: "block"` blocca allora **ogni
chiamata Bash, Write, Edit, NotebookEdit e MCP in ogni progetto della macchina**, anche nei progetti
che non hanno mai eseguito `foundry init`. È voluto: una guardia che lascia passare in caso di errore
non protegge nulla. Per uscirne, disattiva il plugin: esegui `/plugin`, apri la scheda
**Installed** e disattiva `foundry-core` (e `foundry-growth`), oppure esegui `/plugin disable`. I
comandi slash non sono chiamate di strumenti, quindi le guardie non li bloccano. Poi sistema `node`
(Node 22 è la versione minima testata) e riattiva il plugin. `foundry doctor` riporta il percorso e
la versione di `node` come primo controllo.
:::

**Come viene inviato un diniego.** Un diniego è il codice di uscita 2, con il motivo su stderr e nulla
su stdout. Il riferimento degli hook di Claude Code («Exit code 2», «PreToolUse decision control»)
documenta che così la chiamata è bloccata e che Claude legge stderr come motivo. Anche altri
strumenti documentano lo stesso canale. Un `ask` è il codice 0 con
`hookSpecificOutput.permissionDecision: "ask"` su stdout.

---

## Gate: comandi Bash distruttivi

`PreToolUse` su `Bash` e `PreSkillShellCommand` su `Bash`. Nove regole con nome, ciascuna con una
ragione dichiarata e una via d'uscita. I comandi più lunghi di 100.000 caratteri vengono negati
senza essere letti: scrivili in un file di script ed esegui lo script.

Il secondo evento conta perché `PreToolUse` non scatta mai per un comando che una skill inietta
mentre viene caricata (`` !`cmd` `` in uno `SKILL.md`). Senza di esso, un comando distruttivo dentro
qualsiasi skill di terze parti installata aggirerebbe tutte le regole qui sotto. L'evento esiste da
Claude Code 2.1.332; nelle versioni precedenti i comandi iniettati girano senza controlli. Vengono
controllati solo i comandi eseguiti dallo strumento `Bash`: i comandi iniettati che su Windows
passano per `PowerShell` oggi non sono sorvegliati da Foundry.

| Id regola | Blocca | Perché |
|---|---|---|
| `foundry-config-write` | una scrittura la cui destinazione è `.foundry/` stessa o uno dei tre file direttamente al suo interno (`config.json`, `overrides.json`, `approvals.json`); nient'altro sotto `.foundry/` (memoria, runbook, blackboard, scratch). Le destinazioni sono risolte dalla cartella di lavoro della sessione, seguendo i `cd` ovunque nel comando e i link simbolici sul disco. Scritture riconosciute: redirezioni (`>`, `>>`, `>|`, `>!`, `&>`, `<>`), `tee`, destinazioni di `cp`/`mv`/`install`/`ln`/`rsync`/`ditto`/`git mv`, `sed -i`, `dd of=`, `sort -o`, `uniq`, `split`, `cpio -p`, `base64 -o`, `openssl -out`, `wget -O`, `curl -o`, `tar -x`/`-C`, `unzip -d`, `patch`, `git checkout`/`restore`/`apply --directory` (anche con `git -C`), `ed`/`ex`, cmdlet PowerShell di scrittura; `ln` la cui sorgente è `.foundry/` o uno di questi file; glob, espansione delle graffe, stringhe `$'…'` e sostituzioni che potrebbero comporne il nome. Un interprete è negato quando un argomento nomina questi file, o quando riceve lo script da stdin o da un heredoc in un comando che li nomina. Controllata anche per `echo`. Le letture (`jq . .foundry/config.json`, `git diff … > f`) passano | Scrive la configurazione di Foundry, che decide se ogni guardia è attiva e che cosa lascia passare. Modificala tu, in un editor o in un commit revisionato. |
| `rm-recursive-force` | `rm -rf` in qualsiasi ordine di flag | Cancellazione ricorsiva forzata. Cancella percorsi specifici, o spostali prima in una directory di scratch. |
| `git-push-force` | `git push --force` o `-f` (ma non `--force-with-lease`) | Il force push riscrive storia condivisa. Usa `--force-with-lease`, e mai sul branch predefinito. |
| `git-reset-hard-remote` | `git reset --hard origin/…` o `upstream/…` | Scarta ogni commit locale e ogni modifica in corso. Prima fai stash o crea un branch. |
| `git-clean-force` | `git clean` con `-d`, `-f` o `-x` | Cancella file non tracciati e ignorati, inclusi i file `.env`. Elencali prima con `git clean -n`. |
| `db-drop` | `DROP DATABASE`, `DROP SCHEMA`, `DROP TABLE`, `TRUNCATE TABLE` | Modifica distruttiva di schema. Passa da una migrazione revisionata. |
| `chmod-777` | `chmod 777` | Permessi scrivibili da chiunque. Concedi il modo più stretto che funzioni. |
| `curl-pipe-shell` | `curl … \| sh` o `wget … \| bash`, con o senza `sudo` | Esegue codice che nessuno ha letto: un download inviato in pipe a una shell o a un interprete, oppure (PowerShell) un comando codificato che non si può decodificare. Scarica o decodifica, leggi, poi esegui. |
| `history-rewrite` | `git filter-branch`, `git filter-repo`, `bfg` | Riscrive l'intera storia del repository. Coordinati prima con ogni collaboratore. |

Il messaggio ha sempre la stessa forma:

```
Foundry gate `git-push-force` blocked this command.
Force push rewrites shared history. Use --force-with-lease, and never on the default branch.

If it is genuinely required, add an override to `.foundry/overrides.json`:
{"overrides":[{"gate":"git-push-force","reason":"<why>","expires":"<YYYY-MM-DD>"}]}
```

Quando il comando arriva da una skill, la prima riga la nomina — ``Foundry gate `git-push-force`
blocked a shell command that skill `acme-tools:deploy` injected while loading.`` — con il nome della
skill ridotto a lettere, cifre, `_`, `:`, `.` e `-` e limitato a 80 caratteri, perché è testo di
terze parti che Claude legge.

La decisione è `deny` con `enforcement: gate` e `ask` con `enforcement: warn`, tranne che per un
comando iniettato da una skill, che è sempre `deny`: non può chiedere conferma, e Claude Code
tratta comunque `ask` su `PreSkillShellCommand` come un diniego. In quel caso la ragione lo dice.
Gli override funzionano allo stesso modo su entrambi gli eventi.

## Gate: segreti e percorsi protetti

`PreToolUse` su `Write`, `Edit` e `NotebookEdit`. Due gate distinti in un solo script.

Le stesse due regole, dallo stesso elenco (`lib/write-rules.mjs`), sono applicate da
`guard-bash.mjs` ai file che un comando `Bash` o `PowerShell` scrive, quando la stringa del comando
nomina la destinazione e il contenuto: un segreto nel contenuto in linea è negato senza override, e
una destinazione protetta risale come `protected-path` (un diniego per un comando iniettato da una
skill, che non può chiedere conferma). La regola read-before-write lì non si applica. I
[Gate](/foundry/it/concepts/gates/) elencano che cosa è stato misurato e ogni forma che non è
giudicata, a partire dai processi figli.

### Rilevamento di credenziali — diniego netto

Attivo solo quando `secretScan` è `true`. I file che terminano in `.example`, `.sample` o
`.template` sono esclusi, così come tutto ciò che sta sotto `foundry-core/hooks/` (che contiene i
pattern stessi).

| Id regola | Rileva |
|---|---|
| `aws-access-key` | AWS access key id (`AKIA…`) |
| `github-token` | Token GitHub (`ghp_`, `gho_`, `ghu_`, `ghs_`, `ghr_`) |
| `anthropic-key` | Chiave API Anthropic (`sk-ant-…`) |
| `openai-key` | Chiave API in stile OpenAI (`sk-…`) |
| `slack-token` | Token Slack (`xoxb-`, `xoxa-`, `xoxp-`, `xoxr-`, `xoxs-`) |
| `private-key` | Blocco `-----BEGIN … PRIVATE KEY-----` |
| `jwt` | JWT (`eyJ….….…`) |
| `connection-string` | URL di database con password in linea |

```
Foundry blocked this write: it contains what looks like a GitHub token.
Move the value to an environment variable or a secret manager and reference it by name.
If this is a placeholder, make it obviously fake (e.g. "REDACTED") or use a .example file.
```

Questo gate **non ha override**. Se il valore è un segnaposto, rendilo palesemente finto o spostalo
in un file `.example`; se è reale, non dovrebbe stare in un file tracciato.

### Percorsi protetti — escalation

I percorsi che corrispondono a `config.protectedPaths` vengono escalati all'utente invece di essere
negati. Predefiniti: `.github/workflows/**`, `**/*.lock`, `package-lock.json`, `db/migrations/**`,
`**/.foundry/config.json`, `**/.foundry/overrides.json`, `**/.foundry/approvals.json`. Per questi tre
file di Foundry la conferma è sempre richiesta, anche quando i `protectedPaths` del progetto non li
elencano o è attivo un override `protected-path`: decidono se ogni guardia è attiva e che cosa lascia
passare.

```
`.github/workflows/ci.yml` matches the protected pattern `.github/workflows/**`.
Changes here affect CI, dependency integrity or applied migrations. Confirm this is intended.
```

Sovrascrivibile con l'id di gate `protected-path`.

## Gate: azioni tramite connettore (Tier 2)

`connector-gate.mjs` gira su `PreToolUse` con il matcher regex `mcp__.*` (ROADMAP M17). Classifica
il **nome** dello strumento MCP con `plugins/foundry-core/data/outward-tools.json`, mai i suoi
argomenti:

| Classe | Esempio | Cosa succede |
|---|---|---|
| `local` | `mcp__plugin_foundry-core_foundry__memory_write` (il server di Foundry) | niente |
| `read` | `mcp__acme__list_invoices` (un verbo di lettura in testa) | niente: una lettura Tier 1 |
| `outward` | `mcp__acme__send_invoice`, e **ogni nome che la tabella non conosce** | `ask` |
| `irreversible` | `mcp__stripe__create_refund`, una cancellazione, una pubblicazione o un rilascio | `ask` |

Quando una chiamata outward o irreversible viene eseguita, `foundry-business` scrive una riga in
`.foundry/audit/actions.jsonl` con nome dello strumento, server, classe ed esito. Non registra mai
input né output dello strumento. Una chiamata negata o rifiutata non viene eseguita e non lascia righe.

**Modalità headless.** Misurato su Claude Code 2.1.337 (2026-12-05): in `claude -p`, sia la modalità
di permesso `default` sia `dontAsk` trasformano questo `ask` in un diniego. La motivazione arriva al
modello nel risultato dello strumento e la chiamata compare in `permission_denials`.
`bypassPermissions` non è stato misurato. Per lasciare girare senza presidio uno strumento che legge
soltanto, classificalo in `.foundry/config.json`:

```json
{ "connectors": { "toolClasses": { "read": ["^mcp__analytics__run_report$"] } } }
```

**`scale: enterprise`.** La chiamata richiede anche un approvatore diverso da chi la prepara. Il
payload dell'hook non porta alcuna identità utente, quindi l'approvatore è un'attestazione in
`.foundry/approvals.json`:

```json
{ "approvals": [{ "tool": "mcp__acme__send_invoice", "preparer": "alice", "approver": "bob",
                  "expires": "2026-12-31", "ref": "TICKET-42" }] }
```

Senza una voce attiva (non scaduta, con preparatore e approvatore indicati e diversi) la chiamata è
**negata**. Con una voce attiva viene comunque chiesta conferma. Un'attestazione è un record
revisionato in git, non un'autenticazione.

**Interruttori.** Spento solo con `enforcement: "off"` o `connectors.gate: false`.
`enforcement: "warn"` chiede comunque (fact-0009). `foundry doctor` stampa una riga sui tier dei
connettori: letture Tier 1 e strumenti Tier 2 per ogni server MCP sano, `FAIL` quando il gate non è
registrato o è spento mentre sono esposti strumenti Tier 2, `could-not-measure` quando la tabella non
si legge.

## Gate: firewall di contesto sui ritorni dei subagent

`SubagentStop`, senza matcher. Attivo a ogni livello di enforcement tranne `off`.

Misura il messaggio restituito dal subagent. L'obiettivo è `handoffSummaryTokenBudget`
(predefinito 300); il limite rigido al quale nega è il **triplo**, quindi 900 token per impostazione
predefinita. Ogni ritorno viene registrato come metrica `subagent_return`, che sia passato o meno.

```
Foundry context firewall: this subagent returned ~1420 tokens, over the 900-token hard limit
(target: 300).

Write the full output to the blackboard with the `blackboard_write` tool of the `foundry` MCP
server, then reply with only:
- the artifact path
- a summary of at most 300 tokens
- any blocking question

Do not paste file contents, diffs or long listings into your reply.
```

Non esiste override per singola regola. Alza `handoffSummaryTokenBudget` in `.foundry/config.json`,
oppure porta `enforcement` a `off`.

## Gate: verifica prima di dichiarare

`Stop`, senza matcher. Attivo quando `verifyOnStop` è `true` ed `enforcement` non è `off`.

L'hook non fa nulla a meno che l'ultimo messaggio dell'assistente non contenga una dichiarazione di
completamento: *all tests pass*, *tests are passing*, *everything works*, *it works now*, *fixed the
bug*, *fixed the issue*, *build is green*, *build passing*, *verified*, *ready to merge*, *ready to
ship*, *ready to deploy*, *fully working*, *done and tested*.

Se la contiene, l'hook legge le ultime 400 righe del trascritto cercando una chiamata `Bash` che
corrisponda a un pattern di verifica — `npm`, `pnpm`, `yarn`, `mvn`, `gradle`, `pytest`, `go test`,
`cargo`, `jest`, `vitest`, `playwright`, `ng test`, `dotnet test` o `make` combinati con `test`,
`verify`, `check`, `build`, `lint`, `e2e` o `ci`, oppure un semplice `npx jest|vitest|playwright`.

```
Foundry gate `verify-before-claiming`: this turn states the work is complete or passing, but no
test, build or lint command was run in it.
Run the project verification command and report its real output — including failures — or restate
the claim as unverified.
```

Se il trascritto non è leggibile, l'hook non esprime opinione. Non blocca mai per mancanza di prova
della prova.

Si disattiva con `"verifyOnStop": false` in `.foundry/config.json`.

## Validazione dei contratti

`PostToolUse` su `Write` ed `Edit`. Non bloccante per tipo di evento: restituisce
`additionalContext`, che il modello legge e su cui agisce.

Ispeziona solo i file `.json` sotto `.foundry/blackboard/`. Quattro messaggi, nell'ordine di
controllo:

| Situazione | Messaggio |
|---|---|
| JSON non analizzabile | `Foundry: <file> is not valid JSON (<errore>). Blackboard artifacts must be parseable JSON — rewrite it.` |
| Campo `schema` assente | `Foundry: this blackboard artifact has no \`schema\` field. Every artifact must declare its contract id (e.g. "finding.v1") and \`producedBy\`.` |
| Contratto sconosciuto | `Foundry: unknown contract "<id>". Available contracts: adr.v1, compliance-check.v1, …` |
| Validazione fallita | `Foundry: <file> violates <schema>. Fix it before continuing:` seguito da una riga `- ` per violazione |

Le violazioni vengono registrate come metrica `contract_violation`; un artefatto pulito registra
`contract_valid`. È questo il ciclo che permette a un agente di correggersi senza intervento umano.

## Iniezione di contesto

### `SessionStart`

Matcher `startup|resume|clear`. Non fa nulla se `.foundry/` non esiste. Altrimenti inietta, in
quest'ordine: l'indice di memoria; l'elenco dei runbook con i loro trigger e l'istruzione di
seguirli anziché improvvisare; il branch git, il numero di file non committati e l'ultimo commit; e
una riga finale che dice al modello di recuperare i fatti completi con `memory_search` invece di
leggere `.foundry/memory/facts/`.

Se il contesto assemblato supera circa 1500 token viene troncato a 6000 caratteri con
`(truncated to protect the session token budget)` in coda.

### `UserPromptSubmit`

Salta i prompt più corti di 12 caratteri. Esegue una ricerca per parole chiave sui fatti (al massimo
5, punteggio minimo 3) e confronta i trigger dei runbook con il testo del prompt. Non inietta nulla
quando nessuno dei due corrisponde.

```
## Relevant project memory
- **fact-0004** (decision, high): Persistence layer uses Flyway, not Liquibase
  Chosen for the plain-SQL migration format the team already reads.
These are recorded project facts. If the request contradicts one, say so before acting.

## Runbook applies
- `deploy-production` — Deploy to production. Follow it; do not improvise an alternative path.
```

È basato su parole chiave e offline per scelta, perché il timeout di `UserPromptSubmit` è di 30
secondi e ogni prompt lo paga.

### `PreCompact`

Non blocca: istruisce. La compattazione riassume il trascritto, e tutto ciò che non è stato messo
per iscritto come fatto viene di fatto dimenticato.

```
Foundry compaction instruction (auto trigger; project memory holds 16 facts).
Preserve verbatim in the summary, because they cannot be recovered from the code afterwards:
every decision taken in this session and the reasoning behind it; every constraint or convention
agreed; every risk identified; every approach that was tried and rejected, with why it failed.
[...]
```

Qui conta il canale. `PreCompact` **non** è membro dell'unione `hookSpecificOutput`: un hook che
risponde con quella busta fallisce la validazione di schema del runtime, viene marcato
`outcome: "error"` e non consegna nulla — in silenzio, perché il JSON in sé è ben formato. Il
canale supportato è stdout in chiaro, che il runtime unisce alle istruzioni personalizzate passate
al sommarizzatore della compattazione. Perciò questo hook scrive prosa, e si rivolge al
sommarizzatore invece che all'agente.

## Hook di ambiente

Foundry non ne registra nessuno. L'evento `WorktreeCreate` esiste e Foundry lo lascia
deliberatamente stare: un hook lì annulla la creazione del worktree a ogni uscita non-zero, che è
un modo di fallire pesante per una comodità. Che cosa significhi in pratica per i worktree sta in
[Orchestrazione](/foundry/it/concepts/orchestration/).

### `SessionEnd`

Accoda una riga di metrica `session_end` con la ragione di chiusura e l'id di sessione. Gli hook
`SessionEnd` condividono un budget di 1,5 secondi fra tutti i plugin, quindi questo fa il minimo e
non tocca mai la rete.
Se una voce di `tokenBudgets` è superata aggiunge anche un campo `budgetWarnings` a quella riga e stampa una
riga su stderr; non blocca mai. Vedi [Contabilità dei token](/foundry/it/reference/token-accounting/).

### `PostModelSwitch`

Solo registrazione. Scrive un evento `model_switch` (`session`, `from`, `to`, origine del cambio) e non
stampa nulla. Non afferma nulla sulla cache del prompt.

---

## Override

I gate basati su regole leggono `.foundry/overrides.json`, creato da `foundry init`:

```json
{
  "_comment": "Each override must state why it exists and when it expires. Expired overrides stop applying.",
  "overrides": [
    { "gate": "git-push-force", "reason": "Rewriting a botched release tag on a private fork", "expires": "2026-09-15" }
  ]
}
```

- `gate` è l'id di regola preso dalle tabelle qui sopra, oppure `protected-path`.
- Un override con una data `expires` passata smette di applicarsi. Non serve rimuoverlo per renderlo
  inerte, ma `foundry doctor` lo segnalerà come residuo.
- L'uso di un override registra una metrica `gate_override_used` con la motivazione, così la traccia
  sopravvive alla sessione.
- Quando più cartelle `.foundry/` governano la cartella di lavoro (un progetto dentro un repository
  inizializzato), un override vale solo se è attivo in tutte.
- La scrittura di `overrides.json` chiede sempre conferma su Write ed Edit, ed è negata dalla shell
  da `foundry-config-write`.

Id di gate sovrascrivibili: le otto regole Bash, e `protected-path`.

Non sovrascrivibili per singola regola: il rilevamento di credenziali (correggi il valore), il
firewall di contesto (alza `handoffSummaryTokenBudget`) e `verify-before-claiming` (imposta
`verifyOnStop: false`).

## Disattivare del tutto i gate

| Obiettivo | Modifica |
|---|---|
| Gate Bash più morbidi — chiedere invece di negare | `"enforcement": "warn"` |
| Nessuna guardia | `"enforcement": "off"` |
| Mantenere i gate, togliere la scansione dei segreti | `"secretScan": false` |
| Mantenere i gate, togliere il controllo di completamento | `"verifyOnStop": false` |
| Percorsi protetti diversi | sostituisci `protectedPaths` |
| Ritorni dei subagent più grandi | alza `handoffSummaryTokenBudget` |

`enforcement: off` disattiva tutte e quattro le guardie. `warn` addolcisce solo le regole Bash, e
solo per le chiamate allo strumento Bash (un comando iniettato da una skill non può chiedere
conferma, quindi resta negato): non
spegne il controllo di completamento né il context firewall, perché quelli hanno impostazioni
proprie e un livello che si chiama "warn" non deve disattivare in silenzio un gate il cui flag dice
che è attivo. Iniezione di contesto, validazione dei contratti, preparazione dei worktree e
metriche non sono influenzate da `enforcement` e girano sempre.
