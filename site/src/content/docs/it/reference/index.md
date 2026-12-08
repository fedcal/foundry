---
title: "Riferimento"
description: "Ogni pagina di riferimento del sito di Foundry con ciò che copre: gate, hook, contratti, configurazione, riga di comando, agenti e skill."
sidebar:
  order: 0
last_reviewed: "2026-12-08"
---

Le pagine di riferimento descrivono che cosa fa Foundry e nient'altro. La maggior parte è generata dal codice, quindi non può divergere da esso; i tutorial e le guide operative sono sotto [Documentazione](/foundry/it/start/).

| Pagina | Che cosa copre |
|---|---|
| [CLI](/foundry/it/reference/cli/) | Ogni sottocomando di foundry, con i suoi flag e argomenti reali e la forma esatta di ciò che stampa. |
| [Gate](/foundry/it/reference/gates/) | Una pagina per ogni gate di Foundry: quando scatta, cosa decide, come configurarlo o aggirarlo e cosa non intercetta. |
| [Configurazione](/foundry/it/reference/configuration/) | Ogni chiave di .foundry/config.json con tipo, valore predefinito, valori ammessi e hook che la legge, più il messaggio esatto che foundry doctor stampa per ogni errore. |
| [Strumenti MCP](/foundry/it/reference/mcp/) | I nove strumenti e le risorse esposti dal server MCP di Foundry, con gli schemi di input letti dal server in esecuzione, gli output e la forma esatta degli errori. |
| [Variabili d'ambiente](/foundry/it/reference/environment/) | Ogni variabile d'ambiente che il codice di Foundry legge, chi la imposta e quali puoi usare tu. |
| [Hook e gate](/foundry/it/reference/hooks/) | Ogni hook di Foundry — evento, matcher, che cosa blocca, il messaggio esatto che restituisce e il percorso di override documentato. |
| [Riferimento dei profili](/foundry/it/reference/profiles/) | Ogni profilo e scala di Foundry, generato da profiles/*.json: insieme di plugin, enforcement, budget dell'indice, percorsi protetti e permessi. |
| [Schemi dei contratti](/foundry/it/reference/contracts/) | I quindici schemi JSON versionati con cui gli agenti si passano il lavoro, con i campi obbligatori e un esempio valido per ciascuno. |
| [Scrivere gli asset](/foundry/it/reference/authoring/) | Il contratto di authoring per intero, generato da AUTHORING.md, con i controlli che scripts/validate-assets.mjs applica e le regole che non applica. |
| [Compatibilità](/foundry/it/reference/compatibility/) | Quale versione di Claude Code prende di mira Foundry, quali campi dello schema dei plugin usa e come verificare la propria installazione. |
| [Parser condivisi](/foundry/it/reference/parsers/) | I parser della libreria standard in foundry-core/lib/parse che i controlli di dominio condividono, la convenzione sui risultati e ciò che ciascuno rifiuta di indovinare. |
| [Controlli e copertura dei task](/foundry/it/reference/checks/) | Il runner dei controlli del kernel, il contratto check-result.v1 che scrive, la copertura dei task reali per plugin e lo stato stable o incubating che ogni plugin dichiara. |
| [Modelli e routing](/foundry/it/reference/models/) | Il registro dei modelli, le regole di routing per ogni alias, i livelli di effort accettati da ciascun modello e l'audit che verifica ogni agente. |
| [Contabilità dei token e budget](/foundry/it/reference/token-accounting/) | Come Foundry registra l'uso misurato dei token, etichetta ogni cifra stimata o misurata, riporta il rapporto di cache-read e avvisa quando un'ondata supera il suo budget di token. |
| [Agenti](/foundry/it/reference/agents/) | Ogni agente Foundry: modello, effort, limite di turni, restrizioni sugli strumenti, contratto di output e percorso sulla blackboard, generati dai file degli agenti. |
| [Skill](/foundry/it/reference/skills/) | Ogni skill Foundry: il comando slash esatto con il suo argument hint, un esempio concreto, impostazioni di esecuzione e input/output, generati dai file delle skill. |
| [Pack di conformità](/foundry/it/reference/packs/) | Ogni pack di conformità letto dal loader del kernel: ambito, fonti, numero di controlli e ogni controllo con tema, severità e predicato di applicabilità, generati dal JSON dei pack. |
