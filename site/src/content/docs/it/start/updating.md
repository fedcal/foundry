---
title: Aggiornare Foundry
description: Come ricevere una nuova release di Foundry, attivare l'aggiornamento automatico, fissare il marketplace a un tag e che cosa significano i tag per plugin per gli intervalli di dipendenza.
sidebar:
  order: 6
last_reviewed: "2026-12-07"
---

Foundry è un marketplace Claude Code ospitato in git. Pubblicare una release significa spingerla su
`fedcal/foundry`; non esiste un caricamento separato. Che cosa ti arriva, e quando, lo decidi tu.
Ogni comando qui sotto viene dalla documentazione ufficiale di Claude Code
([publish](https://code.claude.com/docs/en/plugins/publish),
[host a marketplace](https://code.claude.com/docs/en/plugins/host-marketplace),
[plugin dependencies](https://code.claude.com/docs/en/plugins/dependencies); consultate il 2026-12-07).
I comandi di aggiunta, installazione ed elenco sono stati eseguiti anche sul tag 0.2.9 con Claude
Code 2.1.332, in una directory di configurazione vuota.

## Aggiungere e installare

```bash
claude plugin marketplace add fedcal/foundry
claude plugin install foundry-core@foundry
claude plugin install foundry-dev@foundry     # facoltativo; ogni verticale va abilitato, vedi Installare Foundry
```

Gli stessi comandi si digitano in sessione come `/plugin marketplace add fedcal/foundry` e
`/plugin install foundry-core@foundry`. Che cosa installare e abilitare è in
[Installare Foundry](/foundry/it/start/installation/).

## Aggiornare

L'aggiornamento non è automatico. Dalla shell:

```bash
claude plugin update foundry-core@foundry
claude plugin update foundry-dev@foundry     # un comando per ogni plugin installato
```

Claude Code installa una nuova copia **solo se è cambiata la `version` nel `plugin.json`** di quel
plugin. Foundry porta tutti e tredici i plugin al numero di release a ogni release, quindi ogni
plugin installato ha una versione nuova dopo ciascuna. Se il comando risponde
`... is already at the latest version`, la versione più recente ce l'hai già.

Non esiste un comando che aggiorni tutti i plugin in un colpo solo. Per aggiornare tutto ciò che hai
installato dal marketplace, apri `/plugin`, vai alla scheda **Marketplaces**, seleziona `foundry` e
scegli **Update marketplace**. In alternativa `/plugin marketplace update foundry` aggiorna soltanto
l'elenco, in sessione. Riavvia Claude Code oppure esegui `/reload-plugins` per caricare la nuova versione.

## Attivare l'aggiornamento automatico

L'aggiornamento automatico è **disattivato di default per i marketplace di terze parti**, e Foundry è
uno di questi. Il file del marketplace non ha un campo per attivarlo: lo attivi tu.

1. In sessione, esegui `/plugin` e apri la scheda **Marketplaces**.
2. Seleziona `foundry`.
3. Attiva l'aggiornamento automatico.

Da quel momento, dopo l'avvio di una sessione Claude Code aggiorna l'elenco del marketplace e i
plugin che ne hai installato, e te lo segnala con `Plugin updated: <name> · Run /reload-plugins to apply`.
Un amministratore può invece impostare `"autoUpdate": true` sulla voce `extraKnownMarketplaces` del
marketplace nelle impostazioni gestite. Vedi
[Keep plugins updated](https://code.claude.com/docs/en/plugins/discover-plugins#keep-plugins-updated)
e [Turn on auto-update](https://code.claude.com/docs/en/plugins/host-marketplace#turn-on-auto-update).

Rifletti prima di attivarlo per uno strumento i cui hook bloccano le chiamate agli strumenti: una
release può cambiare ciò che viene bloccato. Il [changelog](/foundry/it/project/changelog/) dice che
cosa ha cambiato ciascuna release.

## Fissare il marketplace a una release

Aggiungi `#<ref>` alla sorgente del marketplace per fissarlo a un branch o a un tag:

```bash
claude plugin marketplace add fedcal/foundry#v0.2.9
```

Leggi allora il catalogo com'era a quel tag e installi le versioni che elenca. È ciò che fa il
workflow di release di Foundry dopo ogni release, in una directory di configurazione vuota, per
dimostrare che il tag si installa. Per cambiare il riferimento, rimuovi il marketplace con
`claude plugin marketplace remove foundry` e aggiungilo di nuovo con il nuovo ref.

## A che cosa servono i tag per plugin

Dodici dei tredici plugin dichiarano la dipendenza dal kernel con un intervallo di versione:
`foundry-core` `^0.2.0`. Claude Code risolve un intervallo confrontandolo con i tag git chiamati
`<nome-plugin>--v<versione>` nel repository che ospita il plugin. I plugin di Foundry usano sorgenti
con percorso relativo, quindi quei tag stanno in `fedcal/foundry`, accanto al tag di release `vX.Y.Z`:

| Tag | Significato |
|---|---|
| `vX.Y.Z` | La release dell'intero repository. È l'identità di una release; non si sposta mai. |
| `foundry-core--vX.Y.Z` (e uno per plugin, tredici in tutto) | Lo stesso commit, con un nome che un intervallo di dipendenza può trovare. |

Che cosa dice la documentazione che succede, e perché i tag contano:

- Con un tag corrispondente, l'installazione risolve l'intervallo sul **tag più alto che corrisponde**,
  per esempio l'ultimo `foundry-core--v0.2.*`.
- Senza un tag corrispondente e con una sorgente a percorso relativo, l'installazione ricade sulla
  copia corrente del marketplace e controlla l'intervallo al caricamento. Se quella copia è fuori
  intervallo, il plugin dipendente resta disabilitato e `claude plugin list` mostra
  `Requires "foundry-core@foundry" ...`.
- `claude plugin list` mostra una dipendenza risolta da tag con un suffisso di 12 caratteri del commit
  sulla versione, come `2.1.0-8713c5b11005`.

I tag esistono dalla release 0.2.9 in poi, creati dal workflow di release (vedi
[Processo di release](/foundry/it/project/releasing/)); quelli della 0.2.9 sono stati creati a mano
dopo la release. Le release precedenti alla 0.2.9 non hanno tag per plugin e ricadono quindi nel secondo caso.

Per verificare che cosa hai:

```bash
claude plugin list
git ls-remote --tags https://github.com/fedcal/foundry.git 'foundry-core--v*'
```

## Quando un aggiornamento non arriva

| Sintomo | Causa | Che fare |
|---|---|---|
| `already at the latest version` ma il repository ha una release più recente | Il marketplace è fissato a un tag con `#ref` | Aggiungilo di nuovo con il ref più recente, o senza ref per seguire il branch predefinito |
| La versione non cambia dopo un aggiornamento | Il plugin si carica sul posto da un marketplace con percorso locale; `version` non lo governa | Usa la sorgente git `fedcal/foundry` |
| L'installazione di un verticale fallisce o resta disabilitata con `Requires "foundry-core@foundry"` | La versione del kernel è fuori dall'intervallo `^0.2.0` | Aggiorna `foundry-core` alla stessa release |
| Il clone fallisce via SSH | Nessuna chiave SSH di GitHub | Imposta `CLAUDE_CODE_PLUGIN_PREFER_HTTPS=1` |
