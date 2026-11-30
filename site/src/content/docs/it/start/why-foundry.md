---
title: Perché Foundry
description: Perché esiste Foundry, in cosa differisce da superpowers da solo e da ECC, quali affermazioni sono misurate e che cosa non è per scelta. Si legge in 90 secondi.
sidebar:
  order: 4
last_reviewed: "2026-11-30"
---

## L'affermazione

Foundry è per chi mantiene un progetto, lavora già con Claude Code e vuole che le regole siano
fatte rispettare da meccanismi (hook che bloccano, schemi che validano, memoria governata) invece
di essere chieste in un prompt. A differenza di una raccolta di prompt, rifiuta un passaggio di
consegne che non valida e blocca una dichiarazione di completamento senza prove.

È un'affermazione sul meccanismo. Non dice che le sessioni producono lavoro migliore: questo non è
stato misurato (vedi [Che cosa è misurato](#che-cosa-è-misurato-e-che-cosa-no)).

## Come differisce da superpowers da solo

[superpowers](https://github.com/obra/superpowers) è una metodologia di sviluppo distribuita come
skill. È per lo più basata su prompt: chiede al modello di fare brainstorming, pianificare,
scrivere prima i test e verificare. È un complemento di Foundry, non un rivale. Foundry gli delega
sviluppo guidato dai test, disciplina di debug e verifica del completamento quando è installato.

Foundry aggiunge applicazione delle regole e stato: gate che bloccano a runtime, contratti
versionati tra agenti e memoria governata. Superpowers fa meglio due cose: resta piccolo e arriva
alle persone. È nel marketplace ufficiale di Anthropic e Foundry no (entrambi letti il 2026-11-29,
vedi [claude-plugins-official](https://github.com/anthropics/claude-plugins-official)).

Se il tuo problema è «il mio agente salta i test», superpowers da solo può bastare. Foundry giustifica
la sua superficie in più solo quando serve che il lavoro del modello sia controllato da qualcosa che
non è il modello.

## Come differisce da ECC

[ECC](https://github.com/affaan-m/ECC) (everything-claude-code) è un pacchetto massimale: un
catalogo molto ampio di agenti, skill e comandi, installer per molti harness e un ciclo di
apprendimento continuo. I suoi manutentori direbbero, a ragione, che copre più terreno, esegue la CI
su tre sistemi operativi e arriva su più strumenti di Foundry.

Ogni cifra qui sotto è stata letta dal repository il 2026-11-29 (fonte: il
[repository ECC](https://github.com/affaan-m/ECC) e
[superpowers](https://github.com/obra/superpowers)); le cifre di Foundry vengono da
`node scripts/validate-assets.mjs`, controllato dallo stesso gate che protegge questa pagina.

<!-- count-exempt -->
| Letto il 2026-11-29 | Foundry | superpowers | ECC |
|---|---|---|---|
| Agenti / skill | 81 / 84 | 15 skill | 72 / 328 (cartelle canoniche) |
| Passaggio di consegne tra agenti | 12 JSON Schema versionati, validati in scrittura | prosa | prosa; i suoi 17 schemi riguardano solo installazione e configurazione |
| Dipendenze npm a runtime | nessuna nel kernel | non misurato | 5 |
| Blocca a runtime | sì: gate su segreti, comandi distruttivi e dichiarazioni di completamento | chiede al modello di verificare | sì: 28 voci di hook su 8 eventi |
| Sistemi operativi in CI | 1 (Linux), 3 pianificati nella [ROADMAP M04](https://github.com/fedcal/foundry/blob/main/ROADMAP.md) | nessun workflow trovato su `main` | 3 |
| Profondità di manutenzione | 1 manutentore | 1 manutentore (373 commit su 511 di persone in 12 mesi) | 2 account dominanti |
| Telemetria | nessuna | attiva di default nel visual companion, disattivabile | non esaminata |
| Token di descrizione sempre caricati (circa) | circa 1,0k nel kernel minimo, più circa 0,8k all'avvio della sessione | circa 1,5k | fino a circa 82k se fosse caricato tutto (limite superiore) |

Leggi l'ultima riga come un costo, non come un punteggio: le descrizioni di Foundry sono più lunghe
di quelle di superpowers e a ogni prompt inietta testo di richiamo (circa 550-600 token, misurati il
2026-11-29).

## Che cosa è misurato e che cosa no

Misurato:

- Conteggi di asset, numeri di versione e date di revisione del sito. `node scripts/validate-assets.mjs`
  fallisce quando una cifra diverge, quindi un conteggio su questo sito era vero all'ultima build
  riuscita.
- Il meccanismo. La suite di test del repository contava 998 test superati il 2026-11-29. Dice che
  i gate fanno ciò per cui sono scritti. Non dice se aiutano.

Non misurato, al 2026-11-30:

- I risultati sui compiti. Nessuna prova confronta una sessione Foundry con «CLAUDE.md più
  superpowers» su test cancellati, falsi annunci di completamento o risultati non verificati. È
  l'argomento più forte contro Foundry, ed è il motivo per cui l'affermazione sopra riguarda il
  meccanismo.
- I «dieci minuti» del quickstart. Non sono stati cronometrati su una macchina pulita per ciascun
  sistema operativo.
- L'adozione. Nessun utente esterno è stato misurato.

## Che cosa Foundry non è

- Non è una libreria di prompt. Se vuoi un catalogo ampio da cui copiare, ECC è il più grande.
- Non è multi-harness. Mira solo a Claude Code. Usa ECC se servono adattatori per Cursor, Codex o Gemini.
- Non sostituisce superpowers, i plugin di prima parte di Anthropic o il tuo `CLAUDE.md`. Si
  compone con loro.
- Non è un modello, un servizio ospitato o un prodotto di telemetria. Non ha telemetria.
- Non è affiliato ad Anthropic.
- Non fa per te se ti serve più di un manutentore dietro uno strumento: ne ha uno solo.

## I punti deboli, detti chiaramente

- **Un solo manutentore.** Il progetto ha un bus factor pari a uno.
- **CI solo su Linux, oggi.** Windows e macOS sono nella missione e non sono ancora testati in CI.
- **L'adozione non è dimostrata.** Nessuno al di fuori del progetto è stato misurato mentre lo usa.
- **Non è nella directory ufficiale.** L'installazione richiede un'aggiunta di marketplace che
  superpowers non richiede.
- **Superficie più ampia da mantenere** di una piccola metodologia, mentre lo schema dei plugin di
  Claude Code continua a cambiare.

Se questi pesano più di un gate a runtime, parti da superpowers e torna quando una regola scritta
in un prompt continua a essere ignorata.

## Dopo

[Installalo](/foundry/it/start/installation/), oppure leggi il [quickstart](/foundry/it/start/quickstart/).
