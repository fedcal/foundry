---
title: Gate
description: Come decidono i gate di Foundry (deny, ask, block), cosa cambia ogni livello di enforcement, come scadono gli override e dove sta la pagina di riferimento di ogni gate.
sidebar:
  order: 6
last_reviewed: "2026-12-08"
---

Un gate è un hook che ispeziona un'azione e restituisce una decisione. Ogni gate bloccante nomina la regola scattata e cosa fare invece, perché un blocco senza via d'uscita è solo un ostacolo. I dettagli di ogni gate (evento dell'hook, messaggio esatto, id di override, cosa non intercetta) stanno in [una pagina di riferimento per gate](/foundry/it/reference/gates/); questa pagina spiega come si compongono.

## I gate

| Gate | Evento dell'hook | Decisione | Pagina |
|---|---|---|---|
| Nove regole Bash: `foundry-config-write`, `rm-recursive-force`, `git-push-force`, `git-reset-hard-remote`, `git-clean-force`, `db-drop`, `chmod-777`, `curl-pipe-shell`, `history-rewrite` | `PreToolUse` su `Bash` e `PowerShell`; `PreSkillShellCommand` | deny (ask con `warn`, tranne se iniettato da una skill: deny) | [indice](/foundry/it/reference/gates/) |
| Rilevatori di segreti (dieci formati) | `PreToolUse` su `Write`, `Edit`, `NotebookEdit` | deny | [secrets](/foundry/it/reference/gates/secrets/) |
| Percorsi protetti | idem | ask | [protected-path](/foundry/it/reference/gates/protected-path/) |
| File di configurazione di Foundry | idem | ask, sempre | [foundry-config](/foundry/it/reference/gates/foundry-config/) |
| Lettura prima della scrittura | idem | ask | [read-before-write](/foundry/it/reference/gates/read-before-write/) |
| Gate dei connettori | `PreToolUse` su `mcp__.*` | ask; deny con `scale: enterprise` senza approvatore | [connector](/foundry/it/reference/gates/connector/) |
| Dichiarazioni di completamento | `Stop` | block | [verify-before-claiming](/foundry/it/reference/gates/verify-before-claiming/) |
| Ritorni dei subagenti | `SubagentStop` | block | [subagent-firewall](/foundry/it/reference/gates/subagent-firewall/) |
| Traccia strike | `SubagentStop` | contesto o block; esce spento | [strike-check](/foundry/it/reference/gates/strike-check/) |
| Input illeggibile, comando troppo lungo | `PreToolUse` | deny | [unreadable-input](/foundry/it/reference/gates/unreadable-input/), [command-too-long](/foundry/it/reference/gates/command-too-long/) |

Le regole Bash sono confronti di pattern sul testo del comando, con un tokenizzatore che conosce la shell per `rm`, `git push`, `git reset` e `git clean`; non sono una sandbox. Un comando distruttivo nascosto dietro una variabile o un file di script non viene visto. I comandi che solo leggono o stampano testo (`grep`, `cat`, `echo`, `git log`, `git commit -m`) sono esenti, a meno che uno stadio della stessa pipeline sia distruttivo.

`validate-contract.mjs` (`PostToolUse` su `Write` ed `Edit`) **non è un gate**: gira dopo la scrittura e restituisce le violazioni come contesto. Il percorso bloccante per i contratti è `blackboard_write`, che valida prima di scrivere. Vedi [Contratti](/foundry/it/concepts/contracts/).

## Fail closed, e quando un gate tace

Un gate non dà parere finché il progetto non ha eseguito `foundry init`, e con `enforcement: "off"`. Superati questi interruttori, un payload che il gate non sa leggere è un deny, non un via libera, e un gate che lancia un'eccezione è un deny: [unreadable-input](/foundry/it/reference/gates/unreadable-input/). Cartelle `.git` annidate e `.foundry/` piantate non possono indebolire un gate: ogni `.foundry/` che governa vota e vince l'impostazione più severa.

## Cosa fa ogni livello di enforcement

`enforcement` in `.foundry/config.json` è `gate` (predefinito), `warn` o `off`.

| Gate | `gate` | `warn` | `off` |
|---|---|---|---|
| Regole Bash | deny | ask (iniettato da skill: deny) | nessun parere |
| Rilevatori di segreti | deny | deny | nessun parere |
| Percorsi protetti, `foundry-config`, `read-before-write` | ask | ask | nessun parere |
| Gate dei connettori | ask | ask | nessun parere (spento anche con `connectors.gate: false`) |
| `verify-before-claiming` | block | block (serve `verifyOnStop`) | non eseguito |
| Firewall dei subagenti | block | block | non eseguito |
| `strike-check` | secondo `lateralStrike` | secondo `lateralStrike` | non eseguito |

Con `warn` i rilevatori di segreti continuano a negare, perché una credenziale trapelata va ruotata, non ritentata. Su un comando iniettato da una skill non si può chiedere conferma: Claude Code tratta `ask` su `PreSkillShellCommand` come deny, e il messaggio lo dice.

## Override

`foundry init` crea `.foundry/overrides.json`:

```json
{
  "_comment": "Each override must state why it exists and when it expires. Expired overrides stop applying.",
  "overrides": []
}
```

Una voce indica l'id del gate, un motivo e una data di scadenza:

```json
{ "overrides": [ { "gate": "git-push-force", "reason": "Rewriting release/2.3; not shared yet", "expires": "2026-09-10" } ] }
```

- Id aggirabili: i nove id delle regole Bash, `protected-path` (un solo id per l'intero elenco) e `read-before-write`. Segreti, `foundry-config`, `verify-before-claiming`, `subagent-firewall`, il gate dei connettori, `command-too-long` e `unreadable-input` non hanno id di override; ogni pagina indica la sua chiave di configurazione.
- Vince la prima voce per un id. Una voce con `expires` passata, o mancante, non si applica: un override permanente non è esprimibile.
- Un override conta solo se ogni `.foundry/` che governa lo ha attivo.
- Usarne uno registra `gate_override_used` con il tuo motivo. `foundry doctor` fallisce sulle voci scadute ancora nel file.
- `overrides.json` è a sua volta protetto: una scrittura Bash è negata da `foundry-config-write` e una Edit chiede conferma con `foundry-config`, quindi un agente non può concedersi un override. Modificalo tu, o in un commit rivisto.

## Cosa viene registrato

Ogni decisione aggiunge una riga a `.foundry/metrics/events.jsonl` (in gitignore; nulla lascia la macchina): `gate_blocked` con id del gate e strumento, `gate_escalated` con file o strumento, `gate_override_used` con il motivo. Conta per gate:

```bash
node plugins/foundry-core/bin/foundry.mjs gates report [--json]
```

Exit `0` se misurato, `2` se il registro non è leggibile. Un gate che scatta di continuo ti dice qualcosa sul lavoro o su una regola sbagliata per questo progetto.

## Hook non bloccanti

| Hook | Evento | Cosa fa |
|---|---|---|
| `session-start.mjs` | `SessionStart` su `startup`, `resume`, `clear`, `compact`, `fork` | Inietta l'indice della memoria (tagliato oltre `indexTokenBudget`), l'elenco dei runbook e un riepilogo git di una riga |
| `prompt-context.mjs` | `UserPromptSubmit` | Inietta fino a 5 fatti pertinenti e i runbook attivati |
| `track-read.mjs` | `PostToolUse` | Riempie il registro di lettura per `read-before-write` |
| `lateral-inject.mjs` | `SubagentStart` | Invia la scheda del protocollo laterale agli agenti pilota se `lateral.enabled` è `true` |
| `precompact-persist.mjs` | `PreCompact` | Chiede di scrivere in memoria le decisioni non registrate |
| `model-switch.mjs` | `PostModelSwitch` | Registra una metrica `model_switch` |
| `session-end.mjs` | `SessionEnd` | Registra una riga di telemetria (budget 1,5 s) |
