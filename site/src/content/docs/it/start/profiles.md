---
title: Profili
description: Che cosa seleziona ciascuno dei cinque profili, che cosa cambia davvero su disco applicarne uno e come scriverne uno tuo.
sidebar:
  order: 3
last_reviewed: "2026-11-30"
---

Un profilo risponde a una sola domanda: per questo tipo di progetto, quali plugin, quali regole di
permesso e quale livello di enforcement? È un singolo file JSON, applicato con un comando.

```bash
foundry profile              # elenca
foundry profile oss-library  # applica
```

## I cinque profili

| Profilo | Plugin | Enforcement | Budget indice | Scelto perché |
|---|---|---|---|---|
| `angular-spring-enterprise` | core, dev, quality, ops, pmo, legal | `gate` | 4000 | Un prodotto enterprise full-stack porta con sé CI, migrazioni di database e configurazione di produzione che non devono cambiare in silenzio, più obblighi GDPR e di accessibilità che non sono facoltativi. |
| `oss-library` | core, oss, research, quality, dev | `gate` | 3000 | Una libreria pubblica vive di governance e documentazione. `LICENSE` e `NOTICE` sono protetti perché modificarli ha conseguenze legali per ogni utente a valle. |
| `pa-italia` | core, legal, dev, quality, pmo, oss, economics | `gate` | 5000 | Il software per la pubblica amministrazione italiana deve produrre una traccia auditabile. L'accessibilità è un obbligo di legge, non un obiettivo di qualità, e gli ADR sono evidenza per gli appalti. È il budget di indice più alto dei cinque, perché il contesto di compliance vale il costo. |
| `startup-mvp` | core, dev, economics, research | `warn` | 2500 | La velocità conta più della cerimonia, ma gli errori che la velocità non recupera — segreti esposti, storia distrutta — ti fermano comunque. |
| `full` | tutti e nove | `gate` | 6000 | Per esplorare Foundry. In un progetto reale un profilo più stretto mantiene basso il costo di routing. |

### Permessi impostati da ciascun profilo

La colonna **Pre-approvati** è ciò che ogni profilo suggerisce. `foundry profile` non aggiunge mai da
solo regole `allow` né un `defaultMode` più permissivo: li stampa perché tu li aggiunga a
`.claude/settings.json`.

| Profilo | Pre-approvati | Chiedono conferma | Negati |
|---|---|---|---|
| `angular-spring-enterprise` | `mvn`, `./mvnw`, `gradle`, `./gradlew`, `npm run`, `npx ng`, git in sola lettura, `Read`/`Glob`/`Grep` | `git push`, `docker push`, `kubectl apply`, `terraform apply` | lettura di `.env*`, `**/secrets/**`, `*.pem`, `*.p12` |
| `oss-library` | `npm run`, `npm test`, `npx`, `gh issue`, `gh pr`, git in sola lettura, `Read`/`Glob`/`Grep` | `npm publish`, `gh release`, `git push`, `git tag` | lettura di `.env*` |
| `pa-italia` | `Read`/`Glob`/`Grep`, git in sola lettura | `git push`, `gh release` | lettura di `.env*`, `**/dati-personali/**` |
| `startup-mvp` | `npm`, `npx`, tutto `git`, `Read`/`Glob`/`Grep`, `Write`, `Edit` — con `defaultMode: acceptEdits` (stampati perché li aggiunga tu; vedi sotto) | `git push` | lettura di `.env*` |
| `full` | solo `Read`/`Glob`/`Grep` | `git push` | lettura di `.env*` |

### Percorsi protetti aggiunti da ciascun profilo

I `protectedPaths` non negano una scrittura: la fanno risalire a te per conferma.

| Profilo | Protetti |
|---|---|
| `angular-spring-enterprise` | `.github/workflows/**`, `**/*.lock`, `package-lock.json`, `**/src/main/resources/db/migration/**`, `**/application-prod.*` |
| `oss-library` | `.github/workflows/**`, `**/*.lock`, `package-lock.json`, `LICENSE`, `NOTICE` |
| `pa-italia` | `.github/workflows/**`, `**/*.lock`, `**/accessibility-statement*`, `docs/adr/**` |
| `startup-mvp` | `.github/workflows/**`, `**/*.lock` |
| `full` | il default interno: `.github/workflows/**`, `**/*.lock`, `package-lock.json`, `db/migrations/**` |

:::note[Che cosa addolcisce davvero warn]
`warn` addolcisce le regole Bash da un diniego a una richiesta di conferma, e nient'altro. Con
`warn`, `startup-mvp` continua a negare in modo netto le scritture di segreti, continua a far
risalire i percorsi protetti, continua a verificare le dichiarazioni di completamento e continua a
imporre il context firewall dei subagenti — questi ultimi due sono governati da `verifyOnStop` e
`handoffSummaryTokenBudget`, non dal livello di enforcement. La matrice esatta è in
[Gate](/foundry/it/concepts/gates/).
:::

## Scala: solo, PMI, enterprise

I cinque profili qui sopra rispondono a *che tipo di progetto*. Un secondo asse, indipendente,
risponde a *quanto è grande l'organizzazione che c'è dietro*. Si sceglie con `--scale`:

```bash
foundry profile startup-mvp --scale solo
foundry profile angular-spring-enterprise --scale enterprise
```

La scala è salvata come `scale` in `.foundry/config.json`. La matrice è un dato, non codice:
`profiles/scales.json`. È l'asse della scala, non un profilo di contesto, quindi `foundry profile`
non lo elenca e non lo applica mai.

| Dimensione | `solo` | `sme` | `enterprise` | Letta da |
|---|---|---|---|---|
| Controlli di dominio | avviso | blocco su contabilità, fatture e sicurezza; avviso sul marketing | blocco ovunque | il resolver del kernel; i pack di dominio arrivano con `pack.v2` (M12) |
| Azioni Tier 2 | conferma per azione | conferma e una riga di registro obbligatoria | regola dei quattro occhi: chi prepara non è chi approva | registro: `foundry-business`; conferma e approvatore: il gate di M17 |
| Pack caricati | paese di origine più i mercati in cui si vende | più i pack delle suddivisioni quando emergono i fatti di nexus | ogni pack per ogni entità legale | `pack.v2` (M12) |
| Contabilità | rimando ai principi contabili locali | principi locali, più IFRS se il gruppo lo richiede | IFRS o US GAAP con un registro delle performance obligation | da M18 a M22 |
| Controlli HR | spenti salvo assunzioni | annunci di lavoro, onboarding, offboarding | più il flag di screening dell'AI Act Allegato III(4) e la rendicontazione sulla trasparenza retributiva | M28 |
| Registro fornitori | facoltativo | obbligatorio, con la verifica dei rinnovi | obbligatorio, con i campi del registro DORA quando `org.financial-entity` | M29 |
| Sicurezza | gate di ingaggio, controlli host in avviso | più il linting delle detection | più evidenze bloccate per periodo e un export dell'audit trail | M34, M38, da M40 a M42 |
| Ruoli accorpati | vendite e assistenza possono avere un solo responsabile | responsabili separati | responsabili separati con separazione dei compiti | M24, M27 |

Che cosa fa oggi una scala, e che cosa non fa:

- **Scrive `scale` e nient'altro** in `config.json`. Non cambia mai `enforcement`, `verifyOnStop` né
  l'impostazione propria di un altro gate. `startup-mvp --scale enterprise` mantiene
  `enforcement: "warn"`.
- **`sme` ed `enterprise` abilitano anche `foundry-business`**, perché è quel plugin a scrivere il
  registro delle azioni che queste scale rendono obbligatorio. `foundry doctor` fallisce quando una
  di queste scale è impostata e il registro è spento (`business.actionLedger: false`,
  `enforcement: "off"` o il plugin disabilitato).
- **La regola dei quattro occhi non è ancora applicata da nessun hook.** Il kernel la risolve, e un
  test mostra che un'azione Tier 2 di fixture richiede un approvatore distinto con `enterprise` e non
  con `solo`. Il gate `PreToolUse` che la applica alle chiamate dei connettori MCP è M17.
- Le altre sei dimensioni sono risolte dalla chiave e mostrate da `foundry doctor`. Le verticali
  nominate nell'ultima colonna le leggeranno quando usciranno.
- **Una scala non impostata** vale `solo`, cioè ciò che Foundry faceva prima che le scale esistessero,
  e `doctor` lo dice in una `note`. **Una scala sconosciuta** (un refuso) è trattata come
  `enterprise`, la più severa, e `doctor` fallisce finché non viene corretta.
- `scales.json` può contenere, per ogni scala, un blocco `models` che sostituisce modello ed effort di
  una classe di lavoro. Nessuno viene distribuito. Nessuna voce può toccare la classe di verifica
  avversariale: se succede, `foundry models audit` esce con `1` e `doctor` fallisce. Vedi
  [Modelli e routing](/foundry/it/reference/models/).

## Che cosa cambia davvero applicare un profilo

`foundry profile <id>` tocca esattamente due file.

**`.claude/settings.json`** — unito, mai sostituito:

- `extraKnownMarketplaces.foundry` viene impostato alla sorgente GitHub `fedcal/foundry`.
- `enabledPlugins` acquisisce `<plugin>@foundry` per ogni plugin del profilo, come unione insiemistica.
- `permissions.ask` e `.deny` acquisiscono le voci del profilo, come unioni insiemistiche.
- `permissions.allow` non viene mai modificato, e `permissions.defaultMode` viene impostato solo
  quando quello del profilo è strettamente più severo di quello già presente. Il resto viene stampato
  perché lo aggiunga tu.

**`.foundry/config.json`** — riscritto come la configurazione effettiva corrente fusa con le parti
del `foundryConfig` del profilo che rendono più severo o sono neutre, più `scale` quando si passa
`--scale` e non è più bassa. Un `enforcement` più basso (per esempio il `warn` di `startup-mvp`)
viene stampato, mai scritto: un progetto nuovo parte da `gate`. Le chiavi che il profilo non nomina
mantengono il valore attuale, compresa una `scale` già presente. Vedi
[il riferimento della CLI](/foundry/it/reference/cli/#foundry-profile-nome) per la regola completa.

Poi stampa l'elenco dei plugin e ricorda di riavviare o di eseguire `/reload-plugins`.

### Che cosa non fa

- Non installa e non scarica plugin. Registra quali plugin vanno abilitati; il marketplace deve
  comunque essere raggiungibile.
- Non rimuove mai nulla. Permessi e plugin abilitati vengono uniti, quindi passare da `full` a
  `startup-mvp` lascia gli altri sei plugin abilitati. Per restringere, modifica <!-- count-exempt -->
  `.claude/settings.json` a mano.
- `foundry profile <id>` applica `plugins`, `permissions` e `foundryConfig`, poi stampa `notes`,
  `recommendedMcpServers` e `jurisdictionPacks` perché tu vi dia seguito. Quei tre campi sono
  consigli, non automazione: nessun server MCP viene installato e nessun pack giurisdizionale viene
  abilitato al posto tuo.

## Scriverne uno tuo

I profili sono file sotto `profiles/` in un checkout del repository Foundry. `foundry profile`
risolve quella directory tre livelli sopra la CLI (`bin/../../../profiles`), quindi un profilo
personalizzato deve stare nello stesso checkout del plugin installato. Non esiste una directory di
profili a livello utente, né un modo per puntare il comando altrove.

Crea `profiles/data-platform.json`:

```json
{
  "id": "data-platform",
  "name": "Data platform",
  "description": "Batch and streaming pipelines: schema changes are the risk, not the UI.",
  "plugins": ["foundry-core", "foundry-dev", "foundry-quality", "foundry-ops"],
  "foundryConfig": {
    "enforcement": "gate",
    "indexTokenBudget": 3500,
    "protectedPaths": [
      ".github/workflows/**",
      "**/*.lock",
      "dbt/models/**/schema.yml",
      "airflow/dags/**"
    ]
  },
  "permissions": {
    "allow": ["Bash(dbt:*)", "Bash(python -m pytest:*)", "Read(**)", "Glob(**)", "Grep(**)"],
    "ask": ["Bash(dbt run:*)", "Bash(airflow dags trigger:*)", "Bash(git push:*)"],
    "deny": ["Read(./.env)", "Read(./.env.*)"],
    "defaultMode": "default"
  }
}
```

`id`, `description` e `plugins` sono i tre campi che la CLI richiede: `id` e `description` vengono
stampati da `foundry profile` senza argomenti, e su `plugins` il codice itera senza controlli,
quindi un profilo che lo omette solleva un'eccezione invece di fallire in modo pulito.
`foundryConfig` e `permissions` sono facoltativi.

Applica e verifica:

```bash
foundry profile data-platform
foundry doctor
```

Due regole da tenere presenti quando ne progetti uno. Metti un percorso in `protectedPaths` quando
una modifica sbagliata è costosa ma a volte corretta: il gate chiede, non rifiuta. Metti un comando
in `permissions.ask` quando l'azione è irreversibile fuori dal repository: pubblicare, taggare,
fare deploy, applicare infrastruttura.
