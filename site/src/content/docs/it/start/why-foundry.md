---
title: Perché Foundry
description: Perché Foundry fa rispettare le regole con hook e schemi invece che con i prompt, come si rapporta a superpowers ed ECC, e che cosa è misurato e che cosa no.
sidebar:
  order: 4
last_reviewed: "2026-12-05"
---

Questa pagina risponde a una sola domanda: perché far rispettare le regole con gli hook invece di
chiederle in un prompt. Per ciò che l'applicazione delle regole non può fare, leggi i
[Limiti](/foundry/it/start/limits/).

## La posizione

Un prompt chiede al modello di seguire una regola. Gli utenti di Claude Code segnalano che una
regola obbligatoria in `CLAUDE.md` non sopprime in modo affidabile il comportamento che nomina
([anthropics/claude-code#65961](https://github.com/anthropics/claude-code/issues/65961)). Un hook
gira che il modello si ricordi della regola o no.

Foundry applica così un insieme fisso di regole. Un hook `Stop` nega una dichiarazione di
completamento quando nel turno nessun comando di test, build o lint è andato a buon fine.
`blackboard_write` rifiuta un passaggio di consegne fra agenti che non rispetta il suo JSON Schema
versionato. Foundry non fa rispettare testo arbitrario del tuo `CLAUDE.md`; i
[Limiti](/foundry/it/start/limits/) elencano le regole e dove ciascuna si ferma.

È un'affermazione sul meccanismo. Non dice che le sessioni producano lavoro migliore.

## Quando basta un prompt

Se una regola nel tuo `CLAUDE.md` non viene mai ignorata, Foundry non ti serve. Se il problema è che
l'agente salta i test, una metodologia come [superpowers](https://github.com/obra/superpowers) può
bastare. Scriversi un proprio hook `Stop` di 30 righe è una scelta valida, e il gate di
completamento da solo è proprio quello. Il valore di Foundry è l'insieme: gate, contratti e memoria
governata che lavorano insieme.

## Come si rapporta a superpowers ed ECC

[superpowers](https://github.com/obra/superpowers) è una metodologia di sviluppo distribuita come
skill. Chiede al modello di fare brainstorming, pianificare, scrivere prima i test e verificare.
Foundry gli delega sviluppo guidato dai test, disciplina di debug e verifica del completamento
quando è installato, e aggiunge applicazione delle regole e stato.

[ECC](https://github.com/affaan-m/ECC) è un pacchetto più grande, con un catalogo più ampio e
adattatori per altri strumenti. Se ti servono Cursor, Codex o Gemini CLI, o un catalogo da cui
copiare, usa ECC. Foundry funziona solo con Claude Code. Questa pagina non cita cifre dei
concorrenti, perché invecchiano; leggi il repository di ciascun progetto per i numeri attuali.

## Che cosa è misurato e che cosa no

Misurato:

- I conteggi di asset e le date di revisione di questo sito. `node scripts/validate-assets.mjs`
  fallisce quando una cifra diverge.
- Il meccanismo. La suite di test del repository contava 2264 test superati e 0 falliti il
  2026-12-05 (`node --test 'plugins/*/test/*.test.mjs'`, macOS). Dice che i gate fanno ciò per cui
  sono scritti. Non dice se aiutano.
- La CI gira su Linux, Windows e macOS (`.github/workflows/validate.yml`).

Non misurato, al 2026-12-05:

- I risultati sui compiti. Nessuna prova confronta una sessione con Foundry e una senza. La
  valutazione dei risultati è progettata e non è stata eseguita. È l'argomento più forte contro
  Foundry.
- L'adozione. Nessun utente esterno è stato misurato.
- I «dieci minuti» del quickstart su una macchina pulita per ciascun sistema operativo.

## Punti deboli

- Un solo manutentore, quindi il bus factor è uno.
- L'adozione non è dimostrata.
- Foundry non è nella directory ufficiale di Anthropic, quindi l'installazione richiede
  un'aggiunta di marketplace.
- Una superficie più ampia da mantenere di una piccola metodologia, mentre lo schema dei plugin di
  Claude Code continua a cambiare.

## Dopo

[Installalo](/foundry/it/start/installation/), oppure leggi la [guida rapida](/foundry/it/start/quickstart/).
