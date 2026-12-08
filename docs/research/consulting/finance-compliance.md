# Consulting-firm services as Foundry requirements: economics, finance and compliance

## 1. Header

| Field | Value |
|---|---|
| Slice | Economics, finance and compliance services of professional-services firms worldwide: audit and assurance, accounting advisory and finance transformation, tax, legal services offered by professional-services networks, risk advisory, deals and transactions, forensic and investigations, actuarial, grants and public funding, managed compliance services |
| Request | The maintainer's request of 2026-12-08: research the services of the large business and IT consulting firms and reproduce their services and departments through hooks, agents, skills and contracts; one complete department per service line |
| Sources | 37 firms attempted, 31 covered from their own sites; 16 standards bodies and regulators attempted, 13 retrieved; every source is listed in §2 with its URL and retrieval time |
| Retrieval date | 2026-12-08 (UTC), all sources |
| Offerings inventoried | 78 normalised offerings in 10 service lines (§3.2) |
| Verdicts | EXISTS 10, PLANNED 22, GAP 35, OUT OF REACH 11; 42 offerings have a reserved professional core (§4) |
| Requirements raised | 46, `REQ-CONS-FIN-001` to `REQ-CONS-FIN-046` (§6) |
| Departments designed | 11, hosted in 5 existing or planned plugins and 3 proposed new plugins (§6.0) |
| Foundry baseline | worktree branch `research/consulting-finance` at `0c23f71`; `ROADMAP.md`, `AUTHORING.md` and `.foundry/runbooks/author-new-plugin.md` of that commit |
| Author role | `requirements-analyst` (foundry-pmo) |
| Status | proposed, not decided. ROADMAP §9 defers Phase 2 to Phase 5 until the Track V gate passes (D24); the maintainer's decision of 2026-12-08 to start construction for every service line is recorded in the brief and conflicts with that row (question Q1) |

**What this document is.** A research document with proposed requirements. It is not a set of
`requirement.v1` artifacts: the identifiers follow the convention of the research documents under
`docs/research/` (`REQ-<PREFIX>-NNN`), and nothing here was written to the blackboard or to
`docs/requirements/`.

**What was not done.** No firm fact in this document comes from recall. Where a page could not be
retrieved the document says "not retrieved" and makes no claim. Crowe, Alvarez & Marsal and WTW
were named in the task and could not be read today (§2.5), so no service of theirs is stated.

**How to read the numbers.** The counts in this header are produced by the commands in §13 over
this file. A count that the commands do not reproduce is a defect of this document.

**Step 0 of `write-requirements`, as run.** `docs/requirements/` holds one file and no
`REQ-CONS-*` identifier exists in the tree (`grep -rhoE 'REQ-[A-Z0-9]+-[0-9]{3}' docs ROADMAP.md`
lists twelve other prefixes). No blackboard file of `requirements-analyst` exists. Five ADRs exist
(`docs/adr/0001` to `0004`, `0006`). No test is tagged with a requirement identifier
(`grep -rEo '@REQ-[A-Z0-9-]+' --include='*.test.*' --include='*.spec.*' plugins scripts` returns
nothing). `gh` is authenticated; the live backlog was not searched, so this document does not
state whether any item is already tracked.

---

## 2. Sources

### 2.1 Method

Every page was fetched on 2026-12-08 with `curl` and a generic client name
(`research-client/1.0`), by one script that stored the raw bytes, extracted the text and appended
one row per attempt to a log: identifier, URL, final URL, HTTP status, byte count, UTC time and a
SHA-256 prefix of the body. The tables in §2.4 and §2.5 are generated from that log.

- **Firm sources** are the firms' own service catalogues, "what we do" pages, careers pages and
  transparency reports. Identifiers starting with `M-` were read by the author; `A-`, `B-` and
  `C-` were read by three `foundry-research:domain-researcher` agents working from a written
  brief with the same script, each returning notes in which every claim carries a source
  identifier and a verbatim quotation.
- **Neutral references** are the standards bodies' and regulators' own pages (§2.3). They are used
  for structure and for the boundary section, never for a rate or a deadline.
- **Six PDF sources** (four transparency reports, the OECD guidelines and one PCAOB rule file)
  could not be parsed by the script, because the machine has no PDF text extractor in the
  standard toolchain. They were read through the harness's page-fetch tool instead; §2.4 marks
  them `pdf-unparsed` or lists them in the hand-recorded table.
- **A service named only in a navigation menu** counts as offered by that firm. The menu is the
  firm's own catalogue; the document does not infer what the service contains beyond the
  published name.
- **Two pages returned HTTP 200 with no usable body** (`B-PITCHER-01`, a page-not-found body, and
  `B-TAIYO-01`, an empty body). They stay in the log and no claim cites them.
- **Navigation text and client-side templates** are noise in the extracted text; nothing was taken
  from them except service names.
- **No person's name is recorded.** Practice-leader names appear on many pages and are left out.

### 2.2 Firms

| # | Firm | Reach, as read on its own site | Sources retrieved / attempted | Status |
|---|---|---|---|---|
| F01 | PwC | Global network; Greek and UK member-firm pages for controls and grades | 15 / 17 | covered |
| F02 | Deloitte | Global network; US and Australian pages for controls and levels | 16 / 21 | covered |
| F03 | EY | Global network; US and Swiss pages for controls and levels | 21 / 22 | covered |
| F04 | KPMG | Global network; KPMG International, Polish and US pages for controls and levels | 21 / 26 | covered |
| F05 | BDO | Global network | 11 / 11 | covered |
| F06 | Grant Thornton | Global network; UK careers page | 13 / 13 | covered |
| F07 | RSM | Global network; US careers page | 15 / 15 | covered |
| F08 | Baker Tilly | Global network | 8 / 9 | covered |
| F09 | Forvis Mazars | Global network (group site) | 13 / 13 | covered |
| F10 | Crowe | Global network | 0 / 6 | not retrieved |
| F11 | Kroll | Global; valuation, risk and restructuring administration | 1 / 3 | covered |
| F12 | Alvarez & Marsal | Global; restructuring and performance improvement | 0 / 2 | not retrieved |
| F13 | FTI Consulting | Global; disputes, investigations, restructuring, valuation | 5 / 5 | covered |
| F14 | Protiviti | Global; internal audit, risk and compliance | 8 / 8 | covered |
| F15 | Marsh group (Marsh, Mercer, Oliver Wyman, Marsh Re; the brief's "Marsh McLennan") | Global; risk, insurance, pensions, actuarial | 12 / 12 | covered |
| F16 | WTW | Global; actuarial and risk | 0 / 2 | not retrieved |
| F17 | Aon | Global; risk, pensions, actuarial | 4 / 4 | covered |
| F18 | Milliman | Global; actuarial | 4 / 5 | covered |
| F19 | Andersen | Global tax and legal (US member firm and Andersen Global) | 2 / 2 | covered |
| F20 | Nexia | Global network | 2 / 2 | covered |
| F21 | PKF Global | Global network | 2 / 2 | covered |
| F22 | Moore Global | Global network | 1 / 1 | covered |
| F23 | HLB International | Global network | 0 / 2 | not retrieved |
| F24 | Kreston Global | Global network | 0 / 2 | not retrieved |
| F25 | Grant Thornton Bharat | India | 3 / 3 | covered |
| F26 | Nangia & Co | India | 3 / 3 | covered |
| F27 | Dhruva Advisors | India, Middle East, Singapore | 3 / 3 | covered |
| F28 | BDO India | India | 2 / 2 | covered |
| F29 | Grant Thornton Japan (Taiyo) | Japan | 3 / 3 | covered |
| F30 | Deloitte Tohmatsu Group | Japan (menu level only) | 1 / 1 | covered |
| F31 | Yamada Consulting Group | Japan | 0 / 2 | not retrieved |
| F32 | ShineWing / SW International | China and Asia | 2 / 4 | covered |
| F33 | Talal Abu-Ghazaleh & Co. International (TAG-Audit) | Middle East | 3 / 3 | covered |
| F34 | SNG Grant Thornton | South Africa | 3 / 4 | covered |
| F35 | Pitcher Partners | Australia | 2 / 2 | covered |
| F36 | William Buck | Australia | 2 / 3 | covered |
| F37 | Chevez | Mexico | 1 / 1 | covered |

37 firms were attempted and 31 are covered. Six returned no readable page from any attempted URL:
Crowe (HTTP 403 on four `crowe.com` paths and one regional path, 404 on `crowe.co.uk/services`),
Alvarez & Marsal (403), WTW (429), HLB International (403), Kreston Global (403) and Yamada
Consulting Group (403). The brief's "Marsh McLennan" is read as the Marsh group: the group's
pages retrieved today use the name "Marsh" for the group and present Mercer and Guy Carpenter
under the Marsh name (`A-MERCER-02`, `A-GC-02`); this document keeps the names the pages use.

### 2.3 Neutral references for structure

| Body | What was read | Source ids | Used for |
|---|---|---|---|
| IAASB | The 2026 handbook structure (five volumes), the quality-management standards, the agreed-upon procedures standard, the sustainability assurance standard | `C-IAASB-01` to `C-IAASB-05` | §3.6 engagement families; §8 |
| IESBA | The Code: five fundamental principles, the threats framework, the non-assurance services provisions | `C-IESBA-01`, `C-IESBA-02` | §3.5, §8, `REQ-CONS-FIN-007` |
| The IIA | Global Internal Audit Standards: five domains, fifteen principles | `C-IIA-01` | §3.6, `REQ-CONS-FIN-014` |
| AICPA & CIMA | The SOC suite and who may issue a SOC report | `C-AICPA-01` to `C-AICPA-03` | §8 |
| COSO | Internal Control: Integrated Framework; Enterprise Risk Management framework | `C-COSO-01`, `C-COSO-02` | §3.6 |
| IVSC | International Valuation Standards: general and asset standards | `C-IVSC-01` | §3.6, §8 |
| OECD | Transfer Pricing Guidelines, January 2022 edition (PDF) | `C-OECD-03` | §3.6 |
| IFRS Foundation | The two boards and the two families of standards | `C-IFRS-01` | §3.6 |
| International Actuarial Association | International Standards of Actuarial Practice | `C-IAA-02` | §3.6, §8 |
| UNCITRAL | Model Law on Cross-Border Insolvency | `C-UNCITRAL-01` | §8 |
| UK Insolvency Service (GOV.UK) | Reserved insolvency appointments | `C-UK-01` | §8 |
| US Internal Revenue Service | Circular 230: practice before the IRS | `C-IRS-01` | §8 |
| US PCAOB | Registration rule for public accounting firms (PDF, currency of the copy not established) | `C-PCAOB-02` | §8 |

**Not retrieved, so not used:** the FATF Recommendations (403), the OECD transfer-pricing and
Pillar Two pages (403), every ISO standard page attempted (403), the EU Audit Directive on
EUR-Lex (empty body) and the PCAOB registration page (403). IFAC, INSOL International and the UK
FRC and ICAEW pages were not attempted. Where this document needs an ISO standard it cites the
roadmap milestone that plans it and states no title, edition or status of its own.

### 2.4 Sources retrieved

| Source | Publisher (site) | URL as retrieved | HTTP | Retrieved (UTC) | Kind |
|---|---|---|---|---|---|
| `A-AON-01` | aon.com | <https://www.aon.com/en/capabilities> | 200 | 2026-12-08T12:21:41Z | html |
| `A-AON-02` | aon.com | <https://www.aon.com/en/capabilities/pensions-and-retirement> | 200 | 2026-12-08T12:23:23Z | html |
| `A-AON-03` | aon.com | <https://www.aon.com/en/capabilities/risk-retention> | 200 | 2026-12-08T12:24:21Z | html |
| `A-AON-04` | aon.com | <https://www.aon.com/en/capabilities/risk-management> | 200 | 2026-12-08T12:24:56Z | html |
| `A-FTI-01` | fticonsulting.com | <https://www.fticonsulting.com/services> | 200 | 2026-12-08T12:21:42Z | html |
| `A-FTI-02` | fticonsulting.com | <https://www.fticonsulting.com/services/turnaround-and-restructuring> | 200 | 2026-12-08T12:23:23Z | html |
| `A-FTI-03` | fticonsulting.com | <https://www.fticonsulting.com/services/valuation-and-damages> | 200 | 2026-12-08T12:24:22Z | html |
| `A-FTI-04` | fticonsulting.com | <https://www.fticonsulting.com/services/investigations-and-monitorships> | 200 | 2026-12-08T12:24:56Z | html |
| `A-FTI-05` | fticonsulting.com | <https://www.fticonsulting.com/careers> | 200 | 2026-12-08T12:24:59Z | html |
| `A-GC-01` | guycarp.com | <https://www.guycarp.com/> | 200 | 2026-12-08T12:23:23Z | html |
| `A-GC-02` | guycarp.com | <https://www.guycarp.com/solutions/capabilities/strategic-advisory.html> | 200 | 2026-12-08T12:24:21Z | html |
| `A-KROLL-01` | kroll.com | <https://www.kroll.com/en/services> | 200 | 2026-12-08T12:21:41Z | html |
| `A-MARSH-01` | marsh.com | <https://www.marsh.com/it-it/risk-home.html> | 200 | 2026-12-08T12:23:23Z | html |
| `A-MARSH-02` | marsh.com | <https://www.marsh.com/en/services/risk-consulting.html> | 200 | 2026-12-08T12:24:24Z | html |
| `A-MERCER-01` | mercer.com | <https://www.mercer.com/it-it/> | 200 | 2026-12-08T12:21:41Z | html |
| `A-MERCER-02` | mercer.com | <https://www.mercer.com/en-gb/> | 200 | 2026-12-08T12:24:21Z | html |
| `A-MERCER-03` | mercer.com | <https://www.mercer.com/en-gb/solutions/pensions/defined-benefit-pension-schemes/> | 200 | 2026-12-08T12:24:57Z | html |
| `A-MILL-02` | it.milliman.com | <https://it.milliman.com/it-it/> | 200 | 2026-12-08T12:23:23Z | html |
| `A-MILL-03` | milliman.com | <https://www.milliman.com/en/> | 200 | 2026-12-08T12:24:22Z | html |
| `A-MILL-04` | milliman.com | <https://www.milliman.com/en/insurance> | 200 | 2026-12-08T12:24:56Z | html |
| `A-MILL-05` | milliman.com | <https://www.milliman.com/en/Insurance/Insurance-services> | 200 | 2026-12-08T12:25:30Z | html |
| `A-MMC-01` | marsh.com | <https://www.marsh.com/en/corp/about.html> | 200 | 2026-12-08T12:21:42Z | html |
| `A-OW-01` | oliverwyman.com | <https://www.oliverwyman.com/en/insights/> | 200 | 2026-12-08T12:21:47Z | html |
| `A-OW-02` | oliverwyman.com | <https://www.oliverwyman.com/en/industries/insurance-asset-management/actuarial/> | 200 | 2026-12-08T12:23:26Z | html |
| `A-OW-03` | oliverwyman.com | <https://www.oliverwyman.com/en/capabilities/finance-risk-turnaround-restructuring/> | 200 | 2026-12-08T12:24:21Z | html |
| `A-OW-04` | oliverwyman.com | <https://www.oliverwyman.com/en/careers/> | 200 | 2026-12-08T12:24:55Z | html |
| `A-PROT-01` | protiviti.com | <https://www.protiviti.com/us-en/solutions> | 200 | 2026-12-08T12:21:41Z | html |
| `A-PROT-02` | protiviti.com | <https://www.protiviti.com/us-en/internal-audit-services> | 200 | 2026-12-08T12:23:23Z | html |
| `A-PROT-03` | protiviti.com | <https://www.protiviti.com/us-en/sarbanes-oxley-compliance> | 200 | 2026-12-08T12:24:21Z | html |
| `A-PROT-04` | protiviti.com | <https://www.protiviti.com/us-en/risk-management-consulting> | 200 | 2026-12-08T12:24:23Z | html |
| `A-PROT-05` | protiviti.com | <https://www.protiviti.com/us-en/regulatory-compliance> | 200 | 2026-12-08T12:24:55Z | html |
| `A-PROT-06` | protiviti.com | <https://www.protiviti.com/us-en/transaction-services> | 200 | 2026-12-08T12:24:58Z | html |
| `A-PROT-07` | protiviti.com | <https://www.protiviti.com/us-en/managed-solutions> | 200 | 2026-12-08T12:25:00Z | html |
| `A-PROT-08` | protiviti.com | <https://www.protiviti.com/us-en/careers> | 200 | 2026-12-08T12:25:02Z | html |
| `B-ANDERSEN-01` | andersen.com | <https://andersen.com/services> | 200 | 2026-12-08T12:23:09Z | html |
| `B-ANDERSEN-02` | global.andersen.com | <https://global.andersen.com/> | 200 | 2026-12-08T12:25:10Z | html |
| `B-BDOIN-01` | bdo.in | <https://www.bdo.in/en-gb/services> | 200 | 2026-12-08T12:23:08Z | html |
| `B-BDOIN-02` | bdo.in | <https://www.bdo.in/en-gb/services/tax/goods-and-services-tax-(gst)> | 200 | 2026-12-08T12:25:11Z | html |
| `B-CHEVEZ-01` | chevez.com | <https://chevez.com/> | 200 | 2026-12-08T12:23:07Z | html |
| `B-DHRUVA-01` | dhruvaadvisors.com | <https://www.dhruvaadvisors.com/> | 200 | 2026-12-08T12:23:09Z | html |
| `B-DHRUVA-02` | dhruvaadvisors.com | <https://www.dhruvaadvisors.com/expertise/goods-and-service-tax-gst/> | 200 | 2026-12-08T12:25:11Z | html |
| `B-DHRUVA-03` | dhruvaadvisors.com | <https://www.dhruvaadvisors.com/about/> | 200 | 2026-12-08T12:25:11Z | html |
| `B-DTT-01` | deloitte.com | <https://www.deloitte.com/jp/ja.html> | 200 | 2026-12-08T12:25:09Z | html |
| `B-GTBHARAT-01` | grantthornton.in | <https://www.grantthornton.in/services/> | 200 | 2026-12-08T12:23:07Z | html |
| `B-GTBHARAT-02` | grantthornton.in | <https://www.grantthornton.in/en/services/tax-regulatory-finance-consulting/indirect-tax/> | 200 | 2026-12-08T12:25:10Z | html |
| `B-GTBHARAT-03` | grantthornton.in | <https://www.grantthornton.in/en/services/tax-regulatory-finance-consulting/compliance-and-secretarial-services/> | 200 | 2026-12-08T12:25:09Z | html |
| `B-MOORE-01` | moore-global.com | <https://www.moore-global.com/services/> | 200 | 2026-12-08T12:23:07Z | html |
| `B-NANGIA-01` | nangia.com | <https://nangia.com/> | 200 | 2026-12-08T12:23:08Z | html |
| `B-NANGIA-02` | nangia.com | <https://nangia.com/taxation/> | 200 | 2026-12-08T12:25:10Z | html |
| `B-NANGIA-03` | nangia.com | <https://nangia.com/careers/> | 200 | 2026-12-08T12:25:43Z | html |
| `B-NEXIA-01` | nexia.com | <https://nexia.com/services/> | 200 | 2026-12-08T12:23:07Z | html |
| `B-NEXIA-02` | nexia.com | <https://nexia.com/about/> | 200 | 2026-12-08T12:25:09Z | html |
| `B-PITCHER-01` | pitcher.com.au | <https://www.pitcher.com.au/services/> | 200 | 2026-12-08T12:23:09Z | html |
| `B-PITCHER-02` | pitcher.com.au | <https://www.pitcher.com.au/> | 200 | 2026-12-08T12:24:22Z | html |
| `B-PKF-01` | pkf.com | <https://www.pkf.com/services/> | 200 | 2026-12-08T12:23:07Z | html |
| `B-PKF-02` | pkf.com | <https://www.pkf.com/services/business-solutions/> | 200 | 2026-12-08T12:25:09Z | html |
| `B-SHINEWING-03` | shinewing.com | <https://www.shinewing.com/> | 200 | 2026-12-08T12:25:10Z | html |
| `B-SHINEWING-04` | en.shinewing.com | <https://en.shinewing.com/> | 200 | 2026-12-08T12:25:44Z | html |
| `B-SNG-02` | grantthornton.co.za | <https://www.grantthornton.co.za/> | 200 | 2026-12-08T12:24:22Z | html |
| `B-SNG-03` | grantthornton.co.za | <https://www.grantthornton.co.za/about-us/> | 200 | 2026-12-08T12:25:09Z | html |
| `B-SNG-04` | grantthornton.co.za | <https://www.grantthornton.co.za/service/advisory-services/> | 200 | 2026-12-08T12:25:09Z | html |
| `B-TAG-01` | tagi.com | <https://www.tagi.com/?lang=ar> | 200 | 2026-12-08T12:23:10Z | html |
| `B-TAG-02` | tagi.com | <https://www.tagi.com/?lang=en> | 200 | 2026-12-08T12:24:23Z | html |
| `B-TAG-03` | tagi.com | <https://www.tagi.com/page.aspx?page_key=Zakat%20and%20Tax%20Services&lang=en> | 200 | 2026-12-08T12:25:43Z | html |
| `B-TAIYO-01` | grantthornton.jp | <https://www.grantthornton.jp/en/services/> | 200 | 2026-12-08T12:23:07Z | html |
| `B-TAIYO-02` | grantthornton.jp | <https://www.grantthornton.jp/en/> | 200 | 2026-12-08T12:24:23Z | html |
| `B-TAIYO-03` | grantthornton.jp | <https://www.grantthornton.jp/en/services/advisory/> | 200 | 2026-12-08T12:25:09Z | html |
| `B-WBUCK-02` | williambuck.com | <https://williambuck.com/services/> | 200 | 2026-12-08T12:24:24Z | html |
| `B-WBUCK-03` | williambuck.com | <https://williambuck.com/careers/experienced-professionals/> | 200 | 2026-12-08T12:25:44Z | html |
| `C-AICPA-01` | aicpa-cima.com | <https://www.aicpa-cima.com/resources/landing/system-and-organization-controls-soc-suite-of-services> | 200 | 2026-12-08T12:23:11Z | html |
| `C-AICPA-02` | aicpa-cima.com | <https://www.aicpa-cima.com/resources/download/soc-for-service-organizations-engagements-overview> | 200 | 2026-12-08T12:24:03Z | html |
| `C-AICPA-03` | aicpa-cima.com | <https://www.aicpa-cima.com/resources/article/soc-logo-registration-form-for-cpas> | 200 | 2026-12-08T12:24:04Z | html |
| `C-BDO-01` | bdo.global | <https://www.bdo.global/getmedia/07646777-825c-48a8-8a9e-09e02d1378bd/Transparency-Report_2024_FINAL.pdf> | 200 | 2026-12-08T12:25:14Z | pdf-unparsed |
| `C-CAR-DEL-01` | deloitte.com | <https://www.deloitte.com/au/en/careers/deloitte-life/blogs/career-progression-at-deloitte.html> | 200 | 2026-12-08T12:26:48Z | html |
| `C-CAR-EY-01` | ey.com | <https://www.ey.com/en_ch/careers/personalized-career-development> | 200 | 2026-12-08T12:26:47Z | html |
| `C-CAR-GT-01` | grantthornton.co.uk | <https://www.grantthornton.co.uk/careers/> | 200 | 2026-12-08T12:26:48Z | html |
| `C-CAR-KPMG-01` | kpmg.com | <https://kpmg.com/pl/en/careers/audit.html> | 200 | 2026-12-08T12:26:43Z | html |
| `C-CAR-KPMG-02` | kpmguscareers.com | <https://www.kpmguscareers.com/executive/> | 200 | 2026-12-08T12:26:45Z | html |
| `C-CAR-PWC-01` | pwc.co.uk | <https://www.pwc.co.uk/careers/working-at-pwc/career-development.html> | 200 | 2026-12-08T12:26:43Z | html |
| `C-CAR-RSM-01` | rsmus.com | <https://www.rsmus.com/careers/experienced> | 200 | 2026-12-08T12:26:49Z | html |
| `C-COSO-01` | coso.org | <https://www.coso.org/guidance-on-ic> | 200 | 2026-12-08T12:23:12Z | html |
| `C-COSO-02` | coso.org | <https://www.coso.org/guidance-erm> | 200 | 2026-12-08T12:23:12Z | html |
| `C-DEL-01` | deloitte.com | <https://www.deloitte.com/us/en/services/audit-assurance/articles/transparency-report.html> | 200 | 2026-12-08T12:25:12Z | html |
| `C-DEL-02` | deloitte.com | <https://www.deloitte.com/uk/en/about/governance/annual-review/audit-transparency-report.html> | 200 | 2026-12-08T12:25:12Z | html |
| `C-DEL-03` | deloitte.com | <https://www.deloitte.com/content/dam/assets-zone3/us/en/docs/services/audit-assurance/2026/2026-transparency-report.pdf> | 200 | 2026-12-08T12:26:25Z | pdf-unparsed |
| `C-EY-01` | ey.com | <https://www.ey.com/content/dam/ey-unified-site/ey-com/en-us/insights/audit/documents/ey-transparency-report-2026.pdf> | 200 | 2026-12-08T12:25:11Z | pdf-unparsed |
| `C-GT-01` | grantthornton.global | <https://www.grantthornton.global/en/insights/articles/global-transparency-report/> | 200 | 2026-12-08T12:25:15Z | html |
| `C-GT-02` | grantthornton.global | <https://www.grantthornton.global/globalassets/1.-member-firms/global/global-assets/pdf/gra.transparency-report-2025.pdf> | 200 | 2026-12-08T12:26:06Z | pdf-unparsed |
| `C-IAA-02` | actuaries.org | <https://actuaries.org/publications/international-standards-of-actuarial-practices/> | 200 | 2026-12-08T12:24:01Z | html |
| `C-IAASB-01` | iaasb.org | <https://www.iaasb.org/standards-pronouncements> | 200 | 2026-12-08T12:23:09Z | html |
| `C-IAASB-02` | iaasb.org | <https://www.iaasb.org/focus-areas/quality-management> | 200 | 2026-12-08T12:23:09Z | html |
| `C-IAASB-03` | iaasb.org | <https://www.iaasb.org/publications/international-standard-related-services-isrs-4400-revised> | 200 | 2026-12-08T12:24:02Z | html |
| `C-IAASB-04` | iaasb.org | <https://www.iaasb.org/focus-areas/understanding-international-standard-sustainability-assurance-5000> | 200 | 2026-12-08T12:24:02Z | html |
| `C-IAASB-05` | iaasb.org | <https://www.iaasb.org/publications/2026-handbook-international-quality-management-auditing-review-sustainability-and-other-assurance> | 200 | 2026-12-08T12:26:52Z | html |
| `C-IESBA-01` | ethicsboard.org | <https://www.ethicsboard.org/iesba-code> | 200 | 2026-12-08T12:23:10Z | html |
| `C-IESBA-02` | ethicsboard.org | <https://www.ethicsboard.org/publications/final-pronouncement-revisions-non-assurance-service-provisions-code> | 200 | 2026-12-08T12:24:02Z | html |
| `C-IFRS-01` | ifrs.org | <https://www.ifrs.org/about-us/who-we-are/> | 200 | 2026-12-08T12:23:14Z | html |
| `C-IIA-01` | theiia.org | <https://www.theiia.org/en/standards/2024-standards/global-internal-audit-standards/> | 200 | 2026-12-08T12:23:10Z | html |
| `C-IRS-01` | irs.gov | <https://www.irs.gov/tax-professionals/frequently-asked-questions> | 200 | 2026-12-08T12:26:51Z | html |
| `C-IVSC-01` | ivsc.org | <https://ivsc.org/standards/> | 200 | 2026-12-08T12:23:13Z | html |
| `C-KPMG-01` | kpmg.com | <https://kpmg.com/xx/en/about/transparency-report.html> | 200 | 2026-12-08T12:25:11Z | html |
| `C-KPMG-02` | assets.kpmg.com | <https://assets.kpmg.com/content/dam/kpmgsites/xx/pdf/2025/12/transparency-report-fy25.pdf> | 200 | 2026-12-08T12:26:06Z | pdf-unparsed |
| `C-PWC-01` | pwc.com | <https://www.pwc.com/gr/en/Transparency-Report-2026_EN.pdf> | 200 | 2026-12-08T12:25:10Z | pdf-unparsed |
| `C-UK-01` | regulated-professions.service.gov.uk | <https://www.regulated-professions.service.gov.uk/professions/insolvency-practitioner> | 200 | 2026-12-08T12:26:50Z | html |
| `C-UNCITRAL-01` | uncitral.un.org | <https://uncitral.un.org/en/texts/insolvency/modellaw/cross-border_insolvency> | 200 | 2026-12-08T12:26:52Z | html |
| `M-BDO-01` | BDO | <https://www.bdo.global/en-gb/services> | 200 | 2026-12-08T12:21:37Z | html |
| `M-BDO-02` | BDO | <https://www.bdo.global/en-gb/services/audit-assurance> | 200 | 2026-12-08T12:22:18Z | html |
| `M-BDO-03` | BDO | <https://www.bdo.global/en-gb/services/tax> | 200 | 2026-12-08T12:22:18Z | html |
| `M-BDO-04` | BDO | <https://www.bdo.global/en-gb/services/advisory> | 200 | 2026-12-08T12:22:23Z | html |
| `M-BDO-05` | BDO | <https://www.bdo.global/en-gb/services/business-services-outsourcing> | 200 | 2026-12-08T12:22:18Z | html |
| `M-BDO-06` | BDO | <https://www.bdo.global/en-gb/home> | 200 | 2026-12-08T12:22:23Z | html |
| `M-BDO-07` | BDO | <https://www.bdo.global/en-gb/services/advisory/deal-advisory> | 200 | 2026-12-08T12:28:14Z | html |
| `M-BDO-08` | BDO | <https://www.bdo.global/en-gb/services/advisory/global-forensics> | 200 | 2026-12-08T12:28:14Z | html |
| `M-BDO-09` | BDO | <https://www.bdo.global/en-gb/services/advisory/risk-advisory-services> | 200 | 2026-12-08T12:28:14Z | html |
| `M-BDO-10` | BDO | <https://www.bdo.global/en-gb/services/tax/global-r-d-tax-credits-and-incentives> | 200 | 2026-12-08T12:28:14Z | html |
| `M-BT-01` | Baker Tilly | <https://www.bakertilly.global/services> | 200 | 2026-12-08T12:21:37Z | html |
| `M-BT-03` | Baker Tilly | <https://www.bakertilly.global/services/tax> | 200 | 2026-12-08T12:22:18Z | html |
| `M-BT-04` | Baker Tilly | <https://www.bakertilly.global/services/advisory> | 200 | 2026-12-08T12:22:18Z | html |
| `M-BT-05` | Baker Tilly | <https://www.bakertilly.global/services/advisory/transactions> | 200 | 2026-12-08T12:23:03Z | html |
| `M-BT-06` | Baker Tilly | <https://www.bakertilly.global/services/advisory/risk-advisory-esg> | 200 | 2026-12-08T12:23:03Z | html |
| `M-BT-07` | Baker Tilly | <https://www.bakertilly.global/services/legal/data-protection-and-ip-law> | 200 | 2026-12-08T12:23:03Z | html |
| `M-BT-08` | Baker Tilly | <https://www.bakertilly.global/services/legal/recovery-and-restructuring> | 200 | 2026-12-08T12:23:03Z | html |
| `M-BT-09` | Baker Tilly | <https://www.bakertilly.global/services/audit-assurance> | 200 | 2026-12-08T12:23:03Z | html |
| `M-DEL-01` | Deloitte | <https://www.deloitte.com/global/en/services.html> | 200 | 2026-12-08T12:21:33Z | html |
| `M-DEL-02` | Deloitte | <https://www.deloitte.com/global/en/services/audit/services/audit.html> | 200 | 2026-12-08T12:21:34Z | html |
| `M-DEL-03` | Deloitte | <https://www.deloitte.com/global/en/services/tax.html> | 200 | 2026-12-08T12:21:33Z | html |
| `M-DEL-04` | Deloitte | <https://www.deloitte.com/global/en/services/legal.html> | 200 | 2026-12-08T12:21:33Z | html |
| `M-DEL-05` | Deloitte | <https://www.deloitte.com/global/en/services.html> | 200 | 2026-12-08T12:21:33Z | html |
| `M-DEL-06` | Deloitte | <https://www.deloitte.com/global/en/services/audit-assurance-overview/services/assurance.html> | 200 | 2026-12-08T12:22:39Z | html |
| `M-DEL-07` | Deloitte | <https://www.deloitte.com/global/en/services/consulting/services/risk-regulatory-forensic.html> | 200 | 2026-12-08T12:22:39Z | html |
| `M-DEL-08` | Deloitte | <https://www.deloitte.com/global/en/services/consulting/services/strategy-transactions.html> | 200 | 2026-12-08T12:22:40Z | html |
| `M-DEL-09` | Deloitte | <https://www.deloitte.com/global/en/services/consulting/services/finance-transformation.html> | 200 | 2026-12-08T12:22:15Z | html |
| `M-DEL-10` | Deloitte | <https://www.deloitte.com/global/en/services/tax/services/business-process-solutions.html> | 200 | 2026-12-08T12:22:15Z | html |
| `M-DEL-12` | Deloitte | <https://www.deloitte.com/global/en/services/deloitte-private.html> | 200 | 2026-12-08T12:22:15Z | html |
| `M-DEL-14` | Deloitte | <https://www.deloitte.com/global/en/services/tax/services/global-employer-services.html> | 200 | 2026-12-08T12:22:40Z | html |
| `M-EY-01` | EY | <https://www.ey.com/en_gl/services> | 200 | 2026-12-08T12:21:35Z | html |
| `M-EY-02` | EY | <https://www.ey.com/en_gl/services/assurance> | 200 | 2026-12-08T12:21:37Z | html |
| `M-EY-03` | EY | <https://www.ey.com/en_gl/services/tax> | 200 | 2026-12-08T12:21:35Z | html |
| `M-EY-04` | EY | <https://www.ey.com/en_gl/services/law> | 200 | 2026-12-08T12:21:33Z | html |
| `M-EY-05` | EY | <https://www.ey.com/en_gl/services/strategy-transactions> | 200 | 2026-12-08T12:21:33Z | html |
| `M-EY-06` | EY | <https://www.ey.com/en_gl/services/consulting> | 200 | 2026-12-08T12:22:18Z | html |
| `M-EY-07` | EY | <https://www.ey.com/en_gl/services/forensic-integrity-services> | 200 | 2026-12-08T12:22:15Z | html |
| `M-EY-08` | EY | <https://www.ey.com/en_gl/services/managed-services> | 200 | 2026-12-08T12:22:15Z | html |
| `M-EY-09` | EY | <https://www.ey.com/en_gl/services/sustainability> | 200 | 2026-12-08T12:22:15Z | html |
| `M-EY-10` | EY | <https://www.ey.com/en_gl/services/financial-accounting-advisory-services> | 200 | 2026-12-08T12:22:42Z | html |
| `M-EY-11` | EY | <https://www.ey.com/en_gl/services/risk> | 200 | 2026-12-08T12:22:18Z | html |
| `M-EY-12` | EY | <https://www.ey.com/en_gl/services/audit> | 200 | 2026-12-08T12:22:41Z | html |
| `M-EY-13` | EY | <https://www.ey.com/en_gl/services/tax-compliance> | 200 | 2026-12-08T12:22:39Z | html |
| `M-EY-14` | EY | <https://www.ey.com/en_gl/services/strategy-transactions/valuation-modeling-economics> | 200 | 2026-12-08T12:22:41Z | html |
| `M-EY-15` | EY | <https://www.ey.com/en_gl/services/strategy/restructuring-turnaround-strategy> | 200 | 2026-12-08T12:22:39Z | html |
| `M-EY-16` | EY | <https://www.ey.com/en_gl/services/strategy-transactions/mergers-acquisitions-due-diligence> | 200 | 2026-12-08T12:22:40Z | html |
| `M-EY-17` | EY | <https://www.ey.com/en_gl/services/climate-change-sustainability-services> | 200 | 2026-12-08T12:22:39Z | html |
| `M-EY-18` | EY | <https://www.ey.com/en_gl/services/tax-controversy-policy> | 200 | 2026-12-08T12:22:42Z | html |
| `M-EY-19` | EY | <https://www.ey.com/en_gl/services/law/managed-services> | 200 | 2026-12-08T12:22:39Z | html |
| `M-FM-01` | Forvis Mazars | <https://www.forvismazars.com/group/en/services> | 200 | 2026-12-08T12:21:37Z | html |
| `M-FM-02` | Forvis Mazars | <https://www.forvismazars.com/group/en/services/audit-assurance> | 200 | 2026-12-08T12:22:18Z | html |
| `M-FM-03` | Forvis Mazars | <https://www.forvismazars.com/group/en/services/tax> | 200 | 2026-12-08T12:22:18Z | html |
| `M-FM-04` | Forvis Mazars | <https://www.forvismazars.com/group/en/services/legal> | 200 | 2026-12-08T12:22:18Z | html |
| `M-FM-05` | Forvis Mazars | <https://www.forvismazars.com/group/en/services/financial-advisory> | 200 | 2026-12-08T12:22:18Z | html |
| `M-FM-06` | Forvis Mazars | <https://www.forvismazars.com/group/en/services/outsourcing> | 200 | 2026-12-08T12:22:18Z | html |
| `M-FM-07` | Forvis Mazars | <https://www.forvismazars.com/group/en/services/audit-assurance/independent-assurance-reviews> | 200 | 2026-12-08T12:23:03Z | html |
| `M-FM-08` | Forvis Mazars | <https://www.forvismazars.com/group/en/services/consulting/risk-consulting> | 200 | 2026-12-08T12:23:03Z | html |
| `M-FM-09` | Forvis Mazars | <https://www.forvismazars.com/group/en/services/financial-advisory/crisis-disputes> | 200 | 2026-12-08T12:23:03Z | html |
| `M-FM-10` | Forvis Mazars | <https://www.forvismazars.com/group/en/services/outsourcing/global-compliance-reporting> | 200 | 2026-12-08T12:23:03Z | html |
| `M-FM-11` | Forvis Mazars | <https://www.forvismazars.com/group/en/services/tax/global-tax-credits-incentives> | 200 | 2026-12-08T12:23:04Z | html |
| `M-FM-12` | Forvis Mazars | <https://www.forvismazars.com/group/en/services/tax/tax-disputes-governance> | 200 | 2026-12-08T12:23:03Z | html |
| `M-FM-13` | Forvis Mazars | <https://www.forvismazars.com/group/en/services/legal/legal-compliance> | 200 | 2026-12-08T12:23:03Z | html |
| `M-GT-01` | Grant Thornton | <https://www.grantthornton.global/en/> | 200 | 2026-12-08T12:21:37Z | html |
| `M-GT-02` | Grant Thornton | <https://www.grantthornton.global/en/service/assurance/> | 200 | 2026-12-08T12:22:18Z | html |
| `M-GT-03` | Grant Thornton | <https://www.grantthornton.global/en/service/tax/> | 200 | 2026-12-08T12:22:18Z | html |
| `M-GT-04` | Grant Thornton | <https://www.grantthornton.global/en/service/advisory/> | 200 | 2026-12-08T12:22:18Z | html |
| `M-GT-05` | Grant Thornton | <https://www.grantthornton.global/en/service/advisory/business-risk-services/> | 200 | 2026-12-08T12:23:02Z | html |
| `M-GT-06` | Grant Thornton | <https://www.grantthornton.global/en/service/advisory/forensic-services/> | 200 | 2026-12-08T12:23:02Z | html |
| `M-GT-07` | Grant Thornton | <https://www.grantthornton.global/en/service/advisory/recovery-and-reorganisation/> | 200 | 2026-12-08T12:23:02Z | html |
| `M-GT-08` | Grant Thornton | <https://www.grantthornton.global/en/service/advisory/valuations/> | 200 | 2026-12-08T12:23:02Z | html |
| `M-GT-09` | Grant Thornton | <https://www.grantthornton.global/en/service/advisory/business-process-solutions/> | 200 | 2026-12-08T12:23:02Z | html |
| `M-GT-10` | Grant Thornton | <https://www.grantthornton.global/en/service/advisory/transaction-advisory-services/> | 200 | 2026-12-08T12:23:02Z | html |
| `M-KPMG-01` | KPMG | <https://kpmg.com/xx/en/what-we-do/services.html> | 200 | 2026-12-08T12:21:33Z | html |
| `M-KPMG-02` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/audit.html> | 200 | 2026-12-08T12:21:33Z | html |
| `M-KPMG-03` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/tax.html> | 200 | 2026-12-08T12:21:33Z | html |
| `M-KPMG-04` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/advisory.html> | 200 | 2026-12-08T12:21:33Z | html |
| `M-KPMG-06` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/law.html> | 200 | 2026-12-08T12:22:15Z | html |
| `M-KPMG-07` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/advisory/consulting.html> | 200 | 2026-12-08T12:22:39Z | html |
| `M-KPMG-08` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/advisory/deal-advisory.html> | 200 | 2026-12-08T12:22:40Z | html |
| `M-KPMG-11` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/sustainability.html> | 200 | 2026-12-08T12:22:39Z | html |
| `M-KPMG-12` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/advisory/risk-consulting/internal-audit-risk.html> | 200 | 2026-12-08T12:23:03Z | html |
| `M-KPMG-13` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/advisory/risk-consulting/forensic.html> | 200 | 2026-12-08T12:23:03Z | html |
| `M-KPMG-14` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/advisory/risk-consulting/regulatory-and-risk-advisory.html> | 200 | 2026-12-08T12:23:03Z | html |
| `M-KPMG-15` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/advisory/deal-advisory/our-capabilities/valuation.html> | 200 | 2026-12-08T12:23:02Z | html |
| `M-KPMG-16` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/advisory/deal-advisory/our-capabilities/restructuring.html> | 200 | 2026-12-08T12:23:02Z | html |
| `M-KPMG-17` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/advisory/deal-advisory/our-capabilities/transaction-services.html> | 200 | 2026-12-08T12:23:03Z | html |
| `M-KPMG-18` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/tax/compliance-transformation/global-compliance-management-services.html> | 200 | 2026-12-08T12:23:02Z | html |
| `M-KPMG-19` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/tax/business-tax/global-r-and-d-incentives.html> | 200 | 2026-12-08T12:23:03Z | html |
| `M-KPMG-20` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/advisory/consulting/kpmg-managed-services.html> | 200 | 2026-12-08T12:23:03Z | html |
| `M-PWC-01` | PwC | <https://www.pwc.com/gx/en/services.html> | 200 | 2026-12-08T12:21:33Z | html |
| `M-PWC-02` | PwC | <https://www.pwc.com/gx/en/services/audit-assurance.html> | 200 | 2026-12-08T12:21:33Z | html |
| `M-PWC-03` | PwC | <https://www.pwc.com/gx/en/services/tax.html> | 200 | 2026-12-08T12:21:34Z | html |
| `M-PWC-04` | PwC | <https://www.pwc.com/gx/en/services/legal-business-solutions.html> | 200 | 2026-12-08T12:21:33Z | html |
| `M-PWC-05` | PwC | <https://www.pwc.com/gx/en/services/deals.html> | 200 | 2026-12-08T12:21:33Z | html |
| `M-PWC-06` | PwC | <https://www.pwc.com/gx/en/services/forensics.html> | 200 | 2026-12-08T12:21:34Z | html |
| `M-PWC-07` | PwC | <https://www.pwc.com/gx/en/services/risk.html> | 200 | 2026-12-08T12:21:34Z | html |
| `M-PWC-08` | PwC | <https://www.pwc.com/gx/en/services/audit-assurance/internal-audit.html> | 200 | 2026-12-08T12:23:04Z | html |
| `M-PWC-09` | PwC | <https://www.pwc.com/gx/en/services/audit-assurance/accounting-advisory.html> | 200 | 2026-12-08T12:23:03Z | html |
| `M-PWC-11` | PwC | <https://www.pwc.com/gx/en/services/managed-services.html> | 200 | 2026-12-08T12:23:04Z | html |
| `M-PWC-13` | PwC | <https://www.pwc.com/gx/en/services/tax/tax-controversy-dispute-resolution.html> | 200 | 2026-12-08T12:23:03Z | html |
| `M-PWC-14` | PwC | <https://www.pwc.com/gx/en/services/legal-business-solutions/entity-governance-compliance.html> | 200 | 2026-12-08T12:23:03Z | html |
| `M-PWC-15` | PwC | <https://www.pwc.com/gx/en/services/audit-assurance/financial.html> | 200 | 2026-12-08T12:23:04Z | html |
| `M-RSM-01` | RSM | <https://www.rsm.global/> | 200 | 2026-12-08T12:21:37Z | html |
| `M-RSM-02` | RSM | <https://www.rsm.global/service/audit-and-assurance> | 200 | 2026-12-08T12:22:18Z | html |
| `M-RSM-03` | RSM | <https://www.rsm.global/service/tax> | 200 | 2026-12-08T12:22:18Z | html |
| `M-RSM-04` | RSM | <https://www.rsm.global/service/consulting> | 200 | 2026-12-08T12:22:18Z | html |
| `M-RSM-05` | RSM | <https://www.rsm.global/service/risk-advisory> | 200 | 2026-12-08T12:22:18Z | html |
| `M-RSM-06` | RSM | <https://www.rsm.global/service/audit-and-assurance/local-statutory-audits> | 200 | 2026-12-08T12:23:02Z | html |
| `M-RSM-07` | RSM | <https://www.rsm.global/service/audit-and-assurance/other-assurance> | 200 | 2026-12-08T12:23:02Z | html |
| `M-RSM-08` | RSM | <https://www.rsm.global/service/risk-advisory/anti-money-laundering-aml-services> | 200 | 2026-12-08T12:23:02Z | html |
| `M-RSM-09` | RSM | <https://www.rsm.global/service/risk-advisory/internal-audit> | 200 | 2026-12-08T12:23:02Z | html |
| `M-RSM-10` | RSM | <https://www.rsm.global/service/restructuring> | 200 | 2026-12-08T12:23:02Z | html |
| `M-RSM-11` | RSM | <https://www.rsm.global/service/financial-due-diligence> | 200 | 2026-12-08T12:23:02Z | html |
| `M-RSM-12` | RSM | <https://www.rsm.global/service/outsourcing-services> | 200 | 2026-12-08T12:23:02Z | html |
| `M-RSM-13` | RSM | <https://www.rsm.global/service/legal-services> | 200 | 2026-12-08T12:23:02Z | html |
| `M-RSM-14` | RSM | <https://www.rsm.global/service/tax/global-rd-incentives-and-credits> | 200 | 2026-12-08T12:23:02Z | html |

Two sources were read only through the page-fetch tool and have no row in the script's log:

| Source | Publisher (site) | URL | Retrieved (UTC) | Kind |
|---|---|---|---|---|
| `C-OECD-03` | oecd.org | <https://www.oecd.org/content/dam/oecd/en/publications/reports/2022/01/oecd-transfer-pricing-guidelines-for-multinational-enterprises-and-tax-administrations-2022_57104b3a/0e655865-en.pdf> | 2026-12-08 | pdf, read through the page-fetch tool |
| `C-PCAOB-02` | pcaobus.org | <https://pcaobus.org/Rules/Documents/Section_2.pdf> | 2026-12-08 | pdf, read through the page-fetch tool |

### 2.5 Attempts that returned no usable page

| Attempt | Publisher (site) | URL requested | HTTP | Attempted (UTC) |
|---|---|---|---|---|
| `A-AM-01` | alvarezandmarsal.com | <https://www.alvarezandmarsal.com/expertise> | 403 | 2026-12-08T12:21:41Z |
| `A-AM-02` | alvarezandmarsal.com | <https://www.alvarezandmarsal.com/> | 403 | 2026-12-08T12:23:23Z |
| `A-KROLL-02` | kroll.com | <https://www.kroll.com/en/services/valuation-services> | 403 | 2026-12-08T12:23:23Z |
| `A-KROLL-03` | kroll.com | <https://www.kroll.com/en/services/transaction-opinions> | 403 | 2026-12-08T12:24:21Z |
| `A-MILL-01` | milliman.com | <https://www.milliman.com/en/services> | 404 | 2026-12-08T12:21:42Z |
| `A-WTW-01` | wtwco.com | <https://www.wtwco.com/en-us/solutions> | 429 | 2026-12-08T12:21:41Z |
| `A-WTW-02` | wtwco.com | <https://www.wtwco.com/en-gb/solutions> | 429 | 2026-12-08T12:23:23Z |
| `B-HLB-01` | hlb.global | <https://www.hlb.global/services/> | 403 | 2026-12-08T12:23:07Z |
| `B-HLB-02` | hlb.global | <https://www.hlb.global/> | 403 | 2026-12-08T12:24:22Z |
| `B-KRESTON-01` | kreston.com | <https://www.kreston.com/services/> | 403 | 2026-12-08T12:23:07Z |
| `B-KRESTON-02` | kreston.com | <https://www.kreston.com/> | 403 | 2026-12-08T12:24:22Z |
| `B-SHINEWING-01` | shinewinginternational.com | <https://www.shinewinginternational.com/> | no response | 2026-12-08T12:23:47Z |
| `B-SHINEWING-02` | shinewing.com | <https://www.shinewing.com/en/> | 404 | 2026-12-08T12:24:23Z |
| `B-SNG-01` | sng-grantthornton.co.za | <https://www.sng-grantthornton.co.za/services/> | 404 | 2026-12-08T12:23:07Z |
| `B-WBUCK-01` | williambuck.com | <https://williambuck.com/au/services/> | 404 | 2026-12-08T12:23:10Z |
| `B-YAMADA-01` | yamada-cg.co.jp | <https://www.yamada-cg.co.jp/en/> | 403 | 2026-12-08T12:23:07Z |
| `B-YAMADA-02` | yamada-cg.co.jp | <https://www.yamada-cg.co.jp/> | 403 | 2026-12-08T12:24:22Z |
| `C-EU-01` | eur-lex.europa.eu | <https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A02006L0043-20260318> | 202 | 2026-12-08T12:26:50Z |
| `C-FATF-01` | fatf-gafi.org | <https://www.fatf-gafi.org/en/topics/fatf-recommendations.html> | 403 | 2026-12-08T12:23:13Z |
| `C-FATF-02` | fatf-gafi.org | <https://www.fatf-gafi.org/en/publications/Fatfrecommendations/Fatf-recommendations.html> | 403 | 2026-12-08T12:24:05Z |
| `C-IAA-01` | actuaries.org | <https://actuaries.org/publications/isaps/> | 404 | 2026-12-08T12:23:15Z |
| `C-ISO-01` | iso.org | <https://www.iso.org/standard/65694.html> | 403 | 2026-12-08T12:24:00Z |
| `C-ISO-02` | iso.org | <https://www.iso.org/standard/22301> | 403 | 2026-12-08T12:24:00Z |
| `C-ISO-03` | iso.org | <https://www.iso.org/standard/75080.html> | 403 | 2026-12-08T12:24:01Z |
| `C-ISO-04` | iso.org | <https://www.iso.org/standard/85816.html> | 403 | 2026-12-08T12:24:01Z |
| `C-OECD-01` | oecd.org | <https://www.oecd.org/en/topics/sub-issues/transfer-pricing.html> | 403 | 2026-12-08T12:23:13Z |
| `C-OECD-02` | oecd.org | <https://www.oecd.org/en/publications/oecd-transfer-pricing-guidelines-for-multinational-enterprises-and-tax-administrations-2022_0e655865-en.html> | 403 | 2026-12-08T12:24:05Z |
| `C-PCAOB-01` | pcaobus.org | <https://pcaobus.org/oversight/registration> | 403 | 2026-12-08T12:26:50Z |
| `M-BT-02` | Baker Tilly | <https://www.bakertilly.global/services/assurance> | 404 | 2026-12-08T12:22:19Z |
| `M-CROWE-01` | Crowe | <https://www.crowe.com/global/services> | 403 | 2026-12-08T12:21:37Z |
| `M-CROWE-02` | Crowe | <https://www.crowe.com/global> | 403 | 2026-12-08T12:22:18Z |
| `M-CROWE-03` | Crowe | <https://www.crowe.com/services> | 403 | 2026-12-08T12:22:18Z |
| `M-CROWE-04` | Crowe | <https://www.crowe.com/uk/services> | 403 | 2026-12-08T12:22:18Z |
| `M-CROWE-05` | Crowe | <https://www.crowe.co.uk/services> | 404 | 2026-12-08T12:28:13Z |
| `M-CROWE-06` | Crowe | <https://www.crowe.ie/services/> | 403 | 2026-12-08T12:28:13Z |
| `M-DEL-06` | Deloitte | <https://www.deloitte.com/global/en/services/audit-assurance/services/assurance.html> | 404 | 2026-12-08T12:22:15Z |
| `M-DEL-07` | Deloitte | <https://www.deloitte.com/global/en/services/consulting-risk/services/risk-regulatory-forensic.html> | 404 | 2026-12-08T12:22:15Z |
| `M-DEL-08` | Deloitte | <https://www.deloitte.com/global/en/services/consulting-financial/services/strategy-transactions.html> | 404 | 2026-12-08T12:22:15Z |
| `M-DEL-11` | Deloitte | <https://www.deloitte.com/global/en/services/operate.html> | 404 | 2026-12-08T12:22:15Z |
| `M-DEL-13` | Deloitte | <https://www.deloitte.com/global/en/services/sustainability.html> | 404 | 2026-12-08T12:22:15Z |
| `M-EY-10` | EY | <https://www.ey.com/en_gl/services/assurance/financial-accounting-advisory-services> | 404 | 2026-12-08T12:22:15Z |
| `M-KPMG-05` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/kpmg-law.html> | 404 | 2026-12-08T12:21:33Z |
| `M-KPMG-07` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/advisory/risk-and-regulatory.html> | 404 | 2026-12-08T12:22:15Z |
| `M-KPMG-08` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/advisory/deals.html> | 404 | 2026-12-08T12:22:15Z |
| `M-KPMG-09` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/advisory/forensic.html> | 404 | 2026-12-08T12:22:15Z |
| `M-KPMG-10` | KPMG | <https://kpmg.com/xx/en/what-we-do/services/audit/assurance.html> | 404 | 2026-12-08T12:22:15Z |
| `M-PWC-10` | PwC | <https://www.pwc.com/gx/en/services/audit-assurance/actuarial.html> | 404 | 2026-12-08T12:23:03Z |
| `M-PWC-12` | PwC | <https://www.pwc.com/gx/en/services/audit-assurance/sustainability-assurance.html> | 404 | 2026-12-08T12:23:03Z |

---

## 3. Inventory

### 3.1 How the firms organise this slice

The ten networks read at catalogue level publish the same few top-level lines under different
names. The table records the names as published; a blank cell means the name was not on the pages
read, not that the firm lacks the service.

| Firm | Top-level lines, as published | Source |
|---|---|---|
| PwC | Audit and assurance; Tax; Legal business solutions; Deals; Forensics; Risk services; Managed services; Consulting; Sustainability; Workforce | `M-PWC-01` |
| Deloitte | Audit; Assurance; Tax; Legal; Risk, Regulatory & Forensic; Strategy & Transactions; Finance Transformation; Business Process Solutions; Global Employer Services; Operate | `M-DEL-01` |
| EY | Assurance (Audit, Climate Change and Sustainability Services, Financial Accounting Advisory Services, Forensic & Integrity Services, Technology Risk); Tax; Law; Strategy and Transactions; Consulting; Managed Services | `M-EY-01`, `M-EY-02` |
| KPMG | Audit and Assurance; Tax; Law; Advisory (Deal advisory, Strategy, Consulting, Risk consulting); Sustainability | `M-KPMG-01`, `M-KPMG-04`, `M-KPMG-07` |
| BDO | Audit & Assurance; Tax; Advisory (Deal Advisory, Global forensics, Risk Advisory Services); Business Services & Outsourcing | `M-BDO-02` to `M-BDO-05` |
| Grant Thornton | Assurance; Tax; Advisory (Business risk services, Forensic services, Recovery and reorganisation, Valuations, Business process solutions, Mergers and acquisitions, Transaction advisory services) | `M-GT-02` to `M-GT-04` |
| RSM | Audit and assurance; Tax; Consulting; Risk advisory; Restructuring; Financial due diligence; Legal services; Outsourcing services; ESG and sustainability services | `M-RSM-01` |
| Baker Tilly | Audit and assurance; Tax; Legal; Advisory (Consulting, Transactions, Digital, Risk advisory and ESG) | `M-BT-01` |
| Forvis Mazars | Audit & assurance; Tax; Legal; Financial advisory; Consulting; Outsourcing; Sustainability; Private client services | `M-FM-01` |
| Nexia | Audit; Tax; Advisory; Business Services | `B-NEXIA-01` |

Four observations follow from the pages, and each shapes the department design in §6.

1. **The same offering sits under different lines in different firms.** Forensic work is under
   Assurance at EY (`M-EY-02`), under Risk consulting at KPMG (`M-KPMG-07`), under Risk,
   Regulatory & Forensic at Deloitte (`M-DEL-07`), under Financial advisory at Forvis Mazars
   (`M-FM-05`), and is its own line at PwC (`M-PWC-01`). Internal audit is under Assurance at
   Deloitte (`M-DEL-06`) and under Risk at KPMG, BDO and RSM. A department boundary is therefore a
   design choice, not a fact of the market; §6.0 makes that choice by owner.
2. **Every network sells a recurring-operations line next to its advisory lines**: "Managed
   services" (PwC, KPMG, EY), "Operate" and "Business Process Solutions" (Deloitte), "Business
   Services & Outsourcing" (BDO), "Outsourcing" (Forvis Mazars, RSM, Moore Global), "Business
   Services" (Nexia), "Business solutions" (PKF).
3. **Networks state that the network itself serves no client.** PKF: "PKF International Limited
   coordinates activities of PKF Global but provides no services to clients" (`B-PKF-01`).
   Andersen: "Andersen Global does not provide any services" (`B-ANDERSEN-01`). The licensed
   entity is always local, and in Japan and China each line is a separate legal entity
   (`B-TAIYO-02`, `B-SHINEWING-03`).
4. **Specialist firms state what they are not.** FTI Consulting: "is a consulting firm and is not
   a certified public accounting firm or a law firm" (`A-FTI-01`). Oliver Wyman's actuarial
   practice works "Without audit responsibilities" (`A-OW-02`). Andersen is "unaffiliated with any
   financial institution or audit practice" (`B-ANDERSEN-01`). The firms themselves publish their
   boundaries; §8 does the same for Foundry.

Regional catalogues add offerings that no global page lists: Goods and Services Tax compliance
and annual returns in India (`B-GTBHARAT-02`, `B-DHRUVA-02`, `B-BDOIN-02`), "Zakat and Tax
Services" in the Middle East (`B-TAG-02`, `B-TAG-03`), internal-control build support including
J-SOX in Japan (`B-TAIYO-03`; Protiviti also lists "J-SOX", `A-PROT-03`), "Tax and BAS Agent
Services" in Australia (`B-PITCHER-02`), a "Production Linked Incentive Scheme" line in India
(`B-GTBHARAT-01`) and regulator empanelments published as credentials (`B-NANGIA-01`). They are
normalised as row FIN-C13 and are the reason for `REQ-CONS-FIN-009`.

### 3.2 Offerings, normalised (78 rows)

One row per distinct offering. "What the client receives" quotes or paraphrases the published
page and names nothing the page does not name. A firm is listed when the offering appears on a
page retrieved today, with the source identifier.

#### 3.2.1 Audit and assurance (8 offerings)

| Row | Offering (normalised) | What the client receives, as the firms publish it | Firms offering it, with source ids |
|---|---|---|---|
| FIN-A01 | Financial statement audit (statutory, external, listed-company and local statutory audits) | An audit opinion on the financial statements (Deloitte: "to attest or to express an opinion as to whether the financial statements give a true and fair view") | PwC `M-PWC-01`,`M-PWC-15`; Deloitte `M-DEL-02`; EY `M-EY-02`,`M-EY-12`; KPMG `M-KPMG-01`,`M-KPMG-02`; BDO `M-BDO-02`; Grant Thornton `M-GT-02`; RSM `M-RSM-02`,`M-RSM-06`; Baker Tilly `M-BT-09`; Forvis Mazars `M-FM-02`; Nexia `B-NEXIA-01`; Grant Thornton Japan `B-TAIYO-02`; TAG-Audit `B-TAG-02`; SNG Grant Thornton `B-SNG-02`; Pitcher Partners `B-PITCHER-02` |
| FIN-A02 | Financial statement review and compilation engagements | A review or compilation report under the related-services standards | Grant Thornton `M-GT-02`; RSM `M-RSM-07` |
| FIN-A03 | Controls reports on service organisations (SOC 1, SOC 2, ISAE 3402; third-party attestation) | An attestation report on controls at a service organisation | Grant Thornton `M-GT-02`; RSM `M-RSM-07`; Forvis Mazars `M-FM-07`; BDO `M-BDO-09`; Deloitte `M-DEL-06`; EY `M-EY-02` |
| FIN-A04 | Sustainability and non-financial assurance (climate, ESG disclosures, third-party verification) | An assurance report on sustainability or other non-financial information | PwC `M-PWC-01`; Deloitte `M-DEL-06`; EY `M-EY-02`,`M-EY-17`; KPMG `M-KPMG-11`; Forvis Mazars `M-FM-01`,`M-FM-07`; RSM `M-RSM-01`; Baker Tilly `M-BT-09`; Nexia `B-NEXIA-01`; Pitcher Partners `B-PITCHER-02` |
| FIN-A05 | Internal audit (outsourcing, co-sourcing, strategic sourcing, quality assessment of an internal audit function) | An internal audit plan, internal audit reports, a quality assessment against the IIA standards (Deloitte M-DEL-06; PwC M-PWC-08) | PwC `M-PWC-08`; Deloitte `M-DEL-06`; KPMG `M-KPMG-12`; BDO `M-BDO-09`; RSM `M-RSM-09`; Baker Tilly `M-BT-06`; Forvis Mazars `M-FM-08`; Protiviti `A-PROT-02`; TAG-Audit `B-TAG-02`; SNG Grant Thornton `B-SNG-02`,`B-SNG-04`; Pitcher Partners `B-PITCHER-02` |
| FIN-A06 | Other assurance and independent assurance reviews (review engagements, assurance engagements other than audits, related services) | An assurance or factual-findings report under ISRE, ISAE or ISRS (RSM M-RSM-07) | RSM `M-RSM-07`; Forvis Mazars `M-FM-07`; TAG-Audit `B-TAG-02` |
| FIN-A07 | Accounting advisory, IFRS and corporate reporting (conversions, technical guidance, helpdesk) | Technical accounting advice, a conversion plan, reporting guidance | PwC `M-PWC-01`,`M-PWC-09`; Deloitte `M-DEL-06`; EY `M-EY-10`; KPMG `M-KPMG-02`; BDO `M-BDO-02`; Grant Thornton `M-GT-02`; RSM `M-RSM-02`; Baker Tilly `M-BT-06`; Forvis Mazars `M-FM-02`; PKF `B-PKF-02`; Grant Thornton Bharat `B-GTBHARAT-01`; Grant Thornton Japan `B-TAIYO-02` |
| FIN-A08 | Capital markets and IPO readiness | IPO readiness support, offering-related reporting | PwC `M-PWC-01`,`M-PWC-02`; BDO `M-BDO-07`; Forvis Mazars `M-FM-05`; Grant Thornton Bharat `B-GTBHARAT-01`; Nangia `B-NANGIA-01`; Grant Thornton Japan `B-TAIYO-02`; Pitcher Partners `B-PITCHER-02` |

#### 3.2.2 Accounting operations and finance (8 offerings)

| Row | Offering (normalised) | What the client receives, as the firms publish it | Firms offering it, with source ids |
|---|---|---|---|
| FIN-B01 | Outsourced accounting and bookkeeping | Books kept, periodic accounts (RSM: "Bookkeeping") | BDO `M-BDO-05`; Deloitte `M-DEL-10`; RSM `M-RSM-12`; Forvis Mazars `M-FM-06`; Grant Thornton `M-GT-09`; KPMG `M-KPMG-18`; Nexia `B-NEXIA-01`; PKF `B-PKF-02`; TAG-Audit `B-TAG-02`; Andersen `B-ANDERSEN-01`; Grant Thornton Japan `B-TAIYO-02`; BDO India `B-BDOIN-01` |
| FIN-B02 | Budgets, management accounts, periodic financial analysis, FP&A | Budgets, management accounts and periodic financial analyses (RSM M-RSM-12) | RSM `M-RSM-12`; Deloitte `M-DEL-09`,`M-DEL-10`; Andersen `B-ANDERSEN-01`; PKF `B-PKF-02` |
| FIN-B03 | Statutory financial reporting and global compliance and reporting | Local statutory financial statements, local filings through one point of contact (Grant Thornton M-GT-09) | Grant Thornton `M-GT-09`; Forvis Mazars `M-FM-10`; KPMG `M-KPMG-18`; BDO `M-BDO-05`; Deloitte `M-DEL-10`; Moore Global `B-MOORE-01`; Nexia `B-NEXIA-01`; PKF `B-PKF-02` |
| FIN-B04 | Payroll services | Payroll administration and payroll compliance | BDO `M-BDO-05`; RSM `M-RSM-12`; Forvis Mazars `M-FM-06`,`M-FM-10`; Deloitte `M-DEL-10`; Grant Thornton `M-GT-09`; KPMG `M-KPMG-18`; Nexia `B-NEXIA-01`; PKF `B-PKF-02`; Moore Global `B-MOORE-01`; BDO India `B-BDOIN-01` |
| FIN-B05 | Finance function transformation (operating model, controllership, global business services, finance technology) | A target operating model, close and reporting redesign, finance technology delivery | PwC `M-PWC-01`; Deloitte `M-DEL-09`; KPMG `M-KPMG-07`; BDO `M-BDO-05`; EY `M-EY-02` |
| FIN-B06 | Treasury and cash management | Treasury transformation, cash management solutions (Deloitte M-DEL-09; RSM M-RSM-10) | Deloitte `M-DEL-09`; RSM `M-RSM-10`; Andersen `B-ANDERSEN-01`; Oliver Wyman `A-OW-03` |
| FIN-B07 | Accounting systems design and accounting manuals | An accounting system design, an accounting manual (RSM M-RSM-12) | RSM `M-RSM-12` |
| FIN-B08 | Secondment and temporary accounting staff | People placed in the client's finance team | Forvis Mazars `M-FM-06`; RSM `M-RSM-12`; Moore Global `B-MOORE-01`; Andersen `B-ANDERSEN-01` |

#### 3.2.3 Tax (13 offerings)

| Row | Offering (normalised) | What the client receives, as the firms publish it | Firms offering it, with source ids |
|---|---|---|---|
| FIN-C01 | Corporate and business tax compliance and planning | Tax returns prepared and filed, planning advice (EY: "prepare, manage and execute on tax filings") | Deloitte `M-DEL-03`; EY `M-EY-03`,`M-EY-13`; KPMG `M-KPMG-18`; BDO `M-BDO-03`; Grant Thornton `M-GT-03`; RSM `M-RSM-01`; Baker Tilly `M-BT-03`; Forvis Mazars `M-FM-03`; PwC `M-PWC-03`; Andersen `B-ANDERSEN-01`; Nexia `B-NEXIA-01`; Dhruva `B-DHRUVA-01`; Nangia `B-NANGIA-02`; TAG-Audit `B-TAG-03`; SNG Grant Thornton `B-SNG-02`; Pitcher Partners `B-PITCHER-02` |
| FIN-C02 | Indirect tax: VAT, GST, sales tax, trade and customs | Indirect tax compliance, technical guidance, process and technology support | Deloitte `M-DEL-03`; KPMG `M-KPMG-03`; BDO `M-BDO-03`; Grant Thornton `M-GT-03`; RSM `M-RSM-01`; Baker Tilly `M-BT-03`; Forvis Mazars `M-FM-03`; PwC `M-PWC-01`; Andersen `B-ANDERSEN-02`; Nexia `B-NEXIA-01`; Moore Global `B-MOORE-01`; Grant Thornton Bharat `B-GTBHARAT-02`; Dhruva `B-DHRUVA-02`; BDO India `B-BDOIN-02`; TAG-Audit `B-TAG-02`; SNG Grant Thornton `B-SNG-02`; Kroll `A-KROLL-01` |
| FIN-C03 | International tax (inbound and outbound structuring, global minimum tax) | Structuring advice, impact calculations | Deloitte `M-DEL-03`; KPMG `M-KPMG-03`; BDO `M-BDO-03`; Grant Thornton `M-GT-03`; RSM `M-RSM-01`; Baker Tilly `M-BT-03`; Forvis Mazars `M-FM-03`; PwC `M-PWC-01`,`M-PWC-03`; EY `M-EY-03`; Andersen `B-ANDERSEN-01`; SNG Grant Thornton `B-SNG-02`; Pitcher Partners `B-PITCHER-02`; BDO India `B-BDOIN-01` |
| FIN-C04 | Transfer pricing | Transfer pricing policies, documentation, advance agreements with authorities | Deloitte `M-DEL-03`; KPMG `M-KPMG-03`; BDO `M-BDO-03`; Grant Thornton `M-GT-03`; RSM `M-RSM-01`; Baker Tilly `M-BT-03`; Forvis Mazars `M-FM-03`; PwC `M-PWC-01`; Andersen `B-ANDERSEN-02`; Nexia `B-NEXIA-01`; Grant Thornton Bharat `B-GTBHARAT-01`; Nangia `B-NANGIA-02`; Kroll `A-KROLL-01`; Pitcher Partners `B-PITCHER-02`; SNG Grant Thornton `B-SNG-02` |
| FIN-C05 | M&A and transaction tax | Tax due diligence, deal structuring advice | Deloitte `M-DEL-03`; KPMG `M-KPMG-03`; BDO `M-BDO-03`; RSM `M-RSM-01`; Forvis Mazars `M-FM-03`; EY `M-EY-01`; Grant Thornton `M-GT-10`; PwC `M-PWC-01`; Dhruva `B-DHRUVA-01`; Grant Thornton Bharat `B-GTBHARAT-01` |
| FIN-C06 | Tax controversy, disputes and governance | A defence file, audit management, dispute resolution including mutual agreement procedures (PwC M-PWC-13; Forvis Mazars M-FM-12) | PwC `M-PWC-13`; EY `M-EY-18`; KPMG `M-KPMG-03`; Forvis Mazars `M-FM-12`; Andersen `B-ANDERSEN-01`; Dhruva `B-DHRUVA-01`; SNG Grant Thornton `B-SNG-02`; TAG-Audit `B-TAG-03`; BDO India `B-BDOIN-02`; Pitcher Partners `B-PITCHER-02` |
| FIN-C07 | Tax technology and tax function transformation | Tax technology platforms, data and process redesign | PwC `M-PWC-03`; Deloitte `M-DEL-03`; KPMG `M-KPMG-03`; EY `M-EY-01`; Forvis Mazars `M-FM-03` |
| FIN-C08 | Research and development tax credits and incentives | An R&D claim prepared for the revenue authority, with its supporting documentation (RSM M-RSM-14) | KPMG `M-KPMG-19`; RSM `M-RSM-14`; BDO `M-BDO-03`,`M-BDO-10`; Forvis Mazars `M-FM-11`; Andersen `B-ANDERSEN-01`; Pitcher Partners `B-PITCHER-02` |
| FIN-C09 | Private client and personal tax | Personal tax compliance and planning | BDO `M-BDO-03`; RSM `M-RSM-01`; Baker Tilly `M-BT-03`; Forvis Mazars `M-FM-03`; Grant Thornton `M-GT-03`; EY `M-EY-01`; KPMG `M-KPMG-03`; Andersen `B-ANDERSEN-01`; Nexia `B-NEXIA-01`; Nangia `B-NANGIA-01`; Pitcher Partners `B-PITCHER-02` |
| FIN-C10 | Global employer services, mobility and employment tax | Mobility, reward and employment-tax compliance | Deloitte `M-DEL-14`; BDO `M-BDO-03`; RSM `M-RSM-01`; KPMG `M-KPMG-03`; Forvis Mazars `M-FM-03`; Grant Thornton `M-GT-03`; Baker Tilly `M-BT-03`; PwC `M-PWC-01`; Andersen `B-ANDERSEN-01`; Nexia `B-NEXIA-01`; SNG Grant Thornton `B-SNG-02` |
| FIN-C11 | Tax assurance, tax risk management and tax governance | A tax control framework, risk-based prevention of disputes | BDO `M-BDO-03`; Forvis Mazars `M-FM-12`; PwC `M-PWC-13` |
| FIN-C12 | Tax accounting and tax provision | Provision calculations for the financial statements | EY `M-EY-03`; KPMG `M-KPMG-18`; Forvis Mazars `M-FM-10` |
| FIN-C13 | Jurisdiction-specific levies and filings outside the first-wave packs (GST in India, Zakat, Australian agent services) | Registrations, periodic and annual returns, refunds, assessments (Dhruva: "Filing of annual return GSTR-9 and 9C"; TAG-Audit: "preparation and submission of tax and zakat returns") | Grant Thornton Bharat `B-GTBHARAT-02`; Dhruva `B-DHRUVA-02`; BDO India `B-BDOIN-02`; TAG-Audit `B-TAG-03`; Pitcher Partners `B-PITCHER-02` |

#### 3.2.4 Legal services (10 offerings)

| Row | Offering (normalised) | What the client receives, as the firms publish it | Firms offering it, with source ids |
|---|---|---|---|
| FIN-D01 | Contracts and commercial law | Contract drafting, negotiation support, contract lifecycle management | Deloitte `M-DEL-04`; Baker Tilly `M-BT-01`; Forvis Mazars `M-FM-04` |
| FIN-D02 | Corporate law, M&A law and reorganisations | Legal due diligence, transaction documents, reorganisation steps | Deloitte `M-DEL-04`; EY `M-EY-04`; PwC `M-PWC-01`; Baker Tilly `M-BT-01`; Forvis Mazars `M-FM-04`; Andersen `B-ANDERSEN-02` |
| FIN-D03 | Employment and people law | Employment law advice in restructurings, transfers and day-to-day matters | Deloitte `M-DEL-04`; EY `M-EY-04`; PwC `M-PWC-01`; Baker Tilly `M-BT-01`; Forvis Mazars `M-FM-04`; Andersen `B-ANDERSEN-02` |
| FIN-D04 | Data protection, privacy, intellectual property and technology law | Privacy gap analysis, records of processing, impact assessments, IP agreements and filings (Baker Tilly M-BT-07) | Deloitte `M-DEL-04`; EY `M-EY-04`; Baker Tilly `M-BT-07`; Andersen `B-ANDERSEN-02` |
| FIN-D05 | Entity governance, corporate secretarial and legal compliance of subsidiaries | Entity records, minutes, annual returns, yearly legal-requirement follow-up (Forvis Mazars M-FM-13; RSM M-RSM-12) | PwC `M-PWC-14`; Forvis Mazars `M-FM-04`,`M-FM-13`; BDO `M-BDO-05`; RSM `M-RSM-12`; Nexia `B-NEXIA-01`; PKF `B-PKF-02`; Moore Global `B-MOORE-01`; Grant Thornton Bharat `B-GTBHARAT-03`; BDO India `B-BDOIN-01` |
| FIN-D06 | Legal function transformation, legal managed services and legal technology | Operating-model and technology change for a legal department | Deloitte `M-DEL-04`; EY `M-EY-04`,`M-EY-19`; PwC `M-PWC-01`,`M-PWC-04` |
| FIN-D07 | Litigation and dispute resolution | Representation in disputes | Baker Tilly `M-BT-01`; Forvis Mazars `M-FM-04`; Andersen `B-ANDERSEN-02` |
| FIN-D08 | Legal and regulatory advisory, including sustainability law | Advice on the regulatory landscape | Deloitte `M-DEL-04`; PwC `M-PWC-01`; EY `M-EY-01` |
| FIN-D09 | Real estate law | Property transactions and advice | Baker Tilly `M-BT-01` |
| FIN-D10 | Director appointments, non-executive directorships and fiduciary services | A person holding an office for the client (PKF: "Director appointments"; RSM: "Non-executive directorships") | PKF `B-PKF-02`; RSM `M-RSM-12` |

#### 3.2.5 Risk advisory (12 offerings)

| Row | Offering (normalised) | What the client receives, as the firms publish it | Firms offering it, with source ids |
|---|---|---|---|
| FIN-E01 | Enterprise risk management | A risk framework, risk assessments, risk reporting | KPMG `M-KPMG-12`; RSM `M-RSM-05`; Forvis Mazars `M-FM-08`; Baker Tilly `M-BT-06`; Deloitte `M-DEL-07`; PwC `M-PWC-07`; EY `M-EY-11`; BDO `M-BDO-09`; Grant Thornton `M-GT-05`; Aon `A-AON-04`; Marsh `A-MARSH-02`; Oliver Wyman `A-OW-03`; Nexia `B-NEXIA-01`; PKF `B-PKF-01`; Moore Global `B-MOORE-01`; SNG Grant Thornton `B-SNG-02` |
| FIN-E02 | Internal control design and testing, SOX attestation support | A control framework, control testing results | Forvis Mazars `M-FM-08`; PwC `M-PWC-07`; BDO `M-BDO-09`; RSM `M-RSM-09`; Deloitte `M-DEL-06`; Protiviti `A-PROT-03`; Grant Thornton Japan `B-TAIYO-03` |
| FIN-E03 | Regulatory compliance and compliance management | A compliance programme, regulatory change assessment | KPMG `M-KPMG-12`,`M-KPMG-14`; RSM `M-RSM-05`; Baker Tilly `M-BT-06`; Forvis Mazars `M-FM-08`; PwC `M-PWC-07`; Deloitte `M-DEL-07`; BDO `M-BDO-09`; Protiviti `A-PROT-05`; Kroll `A-KROLL-01`; FTI Consulting `A-FTI-01`; Dhruva `B-DHRUVA-01`; Nangia `B-NANGIA-01` |
| FIN-E04 | Financial risk: credit, market and liquidity risk, risk and data modelling | Risk models, model validation, regulatory risk reporting | KPMG `M-KPMG-14`; PwC `M-PWC-07`; Deloitte `M-DEL-07` |
| FIN-E05 | Financial crime: anti-money laundering, sanctions, enhanced due diligence | Risk-rating methodology, independent testing, look-back projects, training (RSM M-RSM-08) | RSM `M-RSM-08`; KPMG `M-KPMG-13`; Deloitte `M-DEL-07`; PwC `M-PWC-06`; BDO `M-BDO-08`; Oliver Wyman `A-OW-03` |
| FIN-E06 | Third-party risk and third-party due diligence | Due diligence on counterparties (Forvis Mazars: "who you are doing business with") | Forvis Mazars `M-FM-05`,`M-FM-09`; BDO `M-BDO-08`; Protiviti `A-PROT-04` |
| FIN-E07 | Business continuity, crisis and resilience | A continuity plan, a crisis response plan | Baker Tilly `M-BT-06`; PwC `M-PWC-01`,`M-PWC-07`; Aon `A-AON-04` |
| FIN-E08 | Technology risk, IT audit and information systems assurance | IT audit reports, information-systems controls assurance | KPMG `M-KPMG-07`; RSM `M-RSM-05`,`M-RSM-07`; EY `M-EY-01`; BDO `M-BDO-09`; Forvis Mazars `M-FM-08` |
| FIN-E09 | Contract compliance and major project advisory | Contract compliance reviews | KPMG `M-KPMG-12` |
| FIN-E10 | Sustainability, climate and ESG risk advisory | ESG strategy, climate risk assessment, reporting readiness | PwC `M-PWC-07`; KPMG `M-KPMG-12`; Baker Tilly `M-BT-06`; Forvis Mazars `M-FM-01`; RSM `M-RSM-01`; Grant Thornton `M-GT-04`; BDO `M-BDO-09`; Aon `A-AON-04`; Oliver Wyman `A-OW-03`; PKF `B-PKF-01`; Nexia `B-NEXIA-01` |
| FIN-E11 | Governance: board and audit committee | Governance protocols, board support | Baker Tilly `M-BT-06`; Forvis Mazars `M-FM-08`,`M-FM-13` |
| FIN-E12 | Insurance broking, risk transfer, captives and claims advocacy | Insurance placed, captive solutions, claims advocacy (Marsh: "consulting, brokerage, and claims advocacy services") | Marsh `A-MARSH-02`; Aon `A-AON-03` |

#### 3.2.6 Deals and transactions (16 offerings)

| Row | Offering (normalised) | What the client receives, as the firms publish it | Firms offering it, with source ids |
|---|---|---|---|
| FIN-F01 | M&A lead advisory and corporate finance | Deal origination, structuring, negotiation and execution | PwC `M-PWC-05`; KPMG `M-KPMG-08`; Deloitte `M-DEL-08`; EY `M-EY-05`; Baker Tilly `M-BT-05`; Forvis Mazars `M-FM-05`; Grant Thornton `M-GT-04`; BDO `M-BDO-07`; Kroll `A-KROLL-01`; Andersen `B-ANDERSEN-01`; Nexia `B-NEXIA-01`; Moore Global `B-MOORE-01`; PKF `B-PKF-01`; SNG Grant Thornton `B-SNG-04` |
| FIN-F02 | Financial due diligence (buy side), including working capital and completion mechanisms | A due diligence report: quality of earnings, quality of assets, working capital and net debt, debt-like items, unrecorded liabilities (RSM M-RSM-11) | EY `M-EY-16`; Grant Thornton `M-GT-10`; RSM `M-RSM-11`; Baker Tilly `M-BT-05`; KPMG `M-KPMG-17`; Forvis Mazars `M-FM-05`; BDO `M-BDO-07`; Andersen `B-ANDERSEN-01`; Grant Thornton Bharat `B-GTBHARAT-01`; SNG Grant Thornton `B-SNG-04`; TAG-Audit `B-TAG-02`; BDO India `B-BDOIN-01`; Pitcher Partners `B-PITCHER-02`; Protiviti `A-PROT-06`; Nexia `B-NEXIA-01` |
| FIN-F03 | Vendor due diligence, vendor assist and exit readiness | A vendor due diligence report for the purchaser and funders (Grant Thornton M-GT-10) | Grant Thornton `M-GT-10`; RSM `M-RSM-11` |
| FIN-F04 | Commercial, operational, IT, cyber, AI, human resources and ESG due diligence | Diligence reports by workstream (EY M-EY-16) | EY `M-EY-16`; Grant Thornton `M-GT-10`; RSM `M-RSM-11`,`M-RSM-01`; Baker Tilly `M-BT-05`; BDO `M-BDO-07` |
| FIN-F05 | Valuation (transactions, financial reporting, tax, share schemes, disputes) | A valuation report or opinion (KPMG: "independent valuation opinions") | KPMG `M-KPMG-15`; Grant Thornton `M-GT-08`; EY `M-EY-14`; Forvis Mazars `M-FM-05`; Baker Tilly `M-BT-05`; BDO `M-BDO-07`; Kroll `A-KROLL-01`; FTI Consulting `A-FTI-03`; Andersen `B-ANDERSEN-01`; Nexia `B-NEXIA-01`; TAG-Audit `B-TAG-02`; SNG Grant Thornton `B-SNG-04`; Grant Thornton Bharat `B-GTBHARAT-01`; Nangia `B-NANGIA-01`; Pitcher Partners `B-PITCHER-02` |
| FIN-F06 | Fairness opinions and independent board advice | An independent fairness opinion to a board (EY M-EY-14) | EY `M-EY-05`,`M-EY-14`; KPMG `M-KPMG-15`; Kroll `A-KROLL-01`; FTI Consulting `A-FTI-03` |
| FIN-F07 | Financial and business modelling | A financial model, a business plan model | Grant Thornton `M-GT-10`; EY `M-EY-14`; BDO `M-BDO-07`; SNG Grant Thornton `B-SNG-04`; Pitcher Partners `B-PITCHER-02` |
| FIN-F08 | Separation, integration and carve-out | Separation and integration plans | Grant Thornton `M-GT-10`; EY `M-EY-01`; Forvis Mazars `M-FM-05`; PwC `M-PWC-05`; Deloitte `M-DEL-08` |
| FIN-F09 | Restructuring, turnaround and performance improvement | A turnaround strategy, cash management, creditor negotiation, viability reports (RSM M-RSM-10) | KPMG `M-KPMG-16`; Grant Thornton `M-GT-07`; RSM `M-RSM-10`; EY `M-EY-15`; Deloitte `M-DEL-08`; PwC `M-PWC-05`; Baker Tilly `M-BT-05`,`M-BT-08`; Forvis Mazars `M-FM-09`; BDO `M-BDO-07`; FTI Consulting `A-FTI-02`; Oliver Wyman `A-OW-03`; Kroll `A-KROLL-01`; Nexia `B-NEXIA-01`; BDO India `B-BDOIN-01`; Grant Thornton Japan `B-TAIYO-03` |
| FIN-F10 | Formal insolvency appointments and procedures | An office-holder acting in a formal insolvency (RSM: "Formal insolvency and bankruptcy") | Grant Thornton `M-GT-07`; RSM `M-RSM-10`; Baker Tilly `M-BT-05`; KPMG `M-KPMG-16`; Forvis Mazars `M-FM-09`; Nexia `B-NEXIA-01`; TAG-Audit `B-TAG-02`; SNG Grant Thornton `B-SNG-04`; Pitcher Partners `B-PITCHER-02`; Kroll `A-KROLL-01` |
| FIN-F11 | Debt advisory, fundraising and financing | Funding options, lender or investor process support | Grant Thornton `M-GT-07`; RSM `M-RSM-10`; Forvis Mazars `M-FM-05`; BDO `M-BDO-07`; FTI Consulting `A-FTI-02` |
| FIN-F12 | Independent business reviews and viability reports | An independent review of a business for its lenders or stakeholders | RSM `M-RSM-10`; Forvis Mazars `M-FM-05`,`M-FM-09`; KPMG `M-KPMG-15` |
| FIN-F13 | Asset tracing and recovery | Recovered assets | Grant Thornton `M-GT-07`; RSM `M-RSM-10`; Baker Tilly `M-BT-08` |
| FIN-F14 | Sale and purchase agreement advice, completion accounts and locked box | Advice on deal mechanisms, a completion accounts review (RSM M-RSM-11) | RSM `M-RSM-11` |
| FIN-F15 | Infrastructure, real estate and project finance advisory | Project finance and real estate advice | Deloitte `M-DEL-08`; EY `M-EY-01`; Forvis Mazars `M-FM-05`; Baker Tilly `M-BT-05` |
| FIN-F16 | Agency, trustee, issuer, restructuring-administration and settlement-administration services | Administration of claims, notices and distributions for a transaction or proceeding | Kroll `A-KROLL-01` |

#### 3.2.7 Forensic and investigations (6 offerings)

| Row | Offering (normalised) | What the client receives, as the firms publish it | Firms offering it, with source ids |
|---|---|---|---|
| FIN-G01 | Fraud, corruption, financial-reporting and regulatory investigations | Investigation findings for management, counsel or a regulator | Grant Thornton `M-GT-06`; KPMG `M-KPMG-13`; PwC `M-PWC-06`; EY `M-EY-07`; RSM `M-RSM-05`,`M-RSM-07`; Forvis Mazars `M-FM-09`; Deloitte `M-DEL-07`; BDO `M-BDO-08`; FTI Consulting `A-FTI-01`; Kroll `A-KROLL-01`; PKF `B-PKF-01`; Moore Global `B-MOORE-01`; Grant Thornton Bharat `B-GTBHARAT-01`; Nangia `B-NANGIA-01`; SNG Grant Thornton `B-SNG-02`; Grant Thornton Japan `B-TAIYO-03` |
| FIN-G02 | Digital forensics, forensic technology and discovery | Preserved and analysed digital evidence | Grant Thornton `M-GT-06`; KPMG `M-KPMG-13`; PwC `M-PWC-06`; BDO `M-BDO-08`; FTI Consulting `A-FTI-01`; Grant Thornton Bharat `B-GTBHARAT-01` |
| FIN-G03 | Dispute advisory, expert witness and damages quantification | Expert evidence before a court or tribunal (KPMG M-KPMG-15) | Grant Thornton `M-GT-06`,`M-GT-08`; KPMG `M-KPMG-13`,`M-KPMG-15`; RSM `M-RSM-10`; Forvis Mazars `M-FM-09`; PwC `M-PWC-06`; BDO `M-BDO-08`; FTI Consulting `A-FTI-01`,`A-FTI-03`; Kroll `A-KROLL-01`; Moore Global `B-MOORE-01`; Andersen `B-ANDERSEN-01`; Oliver Wyman `A-OW-02` |
| FIN-G04 | Ethics and compliance programmes, anti-bribery and corruption, monitorships | A compliance programme design, programme assessments | KPMG `M-KPMG-13`; PwC `M-PWC-06`; EY `M-EY-07`; Forvis Mazars `M-FM-07`; BDO `M-BDO-08` |
| FIN-G05 | Fraud risk management and prevention | A fraud risk assessment, preventive controls | RSM `M-RSM-05`; PwC `M-PWC-06`; BDO `M-BDO-08` |
| FIN-G06 | Insurance claims and forensic accounting for claims | Claim quantification | Grant Thornton `M-GT-06`; Aon `A-AON-04`; Marsh `A-MARSH-02` |

#### 3.2.8 Actuarial (2 offerings)

| Row | Offering (normalised) | What the client receives, as the firms publish it | Firms offering it, with source ids |
|---|---|---|---|
| FIN-H01 | Actuarial services for insurers and corporates (reserving, pricing, capital modelling, model review, actuarial support to audits) | Actuarial analysis and advice; Oliver Wyman lists "reserving, pricing, capital modeling, reinsurance, captives, transactions, and expert testimony" | PwC `M-PWC-02`; KPMG `M-KPMG-14`; Oliver Wyman `A-OW-02`; Aon `A-AON-04`; Milliman `A-MILL-05`; SNG Grant Thornton `B-SNG-04` |
| FIN-H02 | Pensions: scheme solvency, covenant strength, retirement benefits | Pension scheme advice | PwC `M-PWC-01`; Grant Thornton `M-GT-07`; RSM `M-RSM-10`; Aon `A-AON-02`; Mercer `A-MERCER-02`,`A-MERCER-03` |

#### 3.2.9 Grants and public funding (1 offerings)

| Row | Offering (normalised) | What the client receives, as the firms publish it | Firms offering it, with source ids |
|---|---|---|---|
| FIN-I01 | Grants, credits and incentives: identification, application and follow-up | Applications, project descriptions and financial data summaries drafted; follow-up with authorities (Forvis Mazars M-FM-11) | Forvis Mazars `M-FM-11`; KPMG `M-KPMG-19`; RSM `M-RSM-14`; BDO `M-BDO-10`; Andersen `B-ANDERSEN-02`; Grant Thornton Bharat `B-GTBHARAT-01`; Dhruva `B-DHRUVA-01`; BDO India `B-BDOIN-01` |

#### 3.2.10 Managed compliance services (2 offerings)

| Row | Offering (normalised) | What the client receives, as the firms publish it | Firms offering it, with source ids |
|---|---|---|---|
| FIN-J01 | Managed services for risk, regulatory, finance, tax and legal operations | A recurring operation run by the firm (PwC: "We manage risk and regulatory operations end to end") | PwC `M-PWC-07`,`M-PWC-11`; KPMG `M-KPMG-20`; EY `M-EY-08`,`M-EY-19`; Deloitte `M-DEL-10`; BDO India `B-BDOIN-01`; Grant Thornton Bharat `B-GTBHARAT-03`; Nangia `B-NANGIA-01` |
| FIN-J02 | ESG outsourcing and sustainability managed services | An outsourced sustainability reporting operation | RSM `M-RSM-01`; KPMG `M-KPMG-07` |
### 3.3 Who does the work: roles and seniority

**Career levels as each firm publishes them.** No two published ladders are identical, and three
firms publish none on the pages read.

| Firm (entity whose page was read) | Levels, in the page's own order | Source |
|---|---|---|
| PwC UK | Associate, Senior Associate, Manager, Senior Manager, Director (the page calls them grades; Partner appears only as a recruitment link) | `C-CAR-PWC-01` |
| KPMG Poland, audit | Intern; Associate (I, II, III); Senior Associate (I, II, III); Assistant Manager; Manager (I, II, III); Senior Manager (I, II, III); Director; Partner | `C-CAR-KPMG-01` |
| KPMG US | Managing Director; Principal ("equity owners"); Partner ("equity owners and licensed CPAs") | `C-CAR-KPMG-02` |
| EY Switzerland | Trainee, Assistant, Consultant or Associate; Senior; Manager; Senior Manager; Director; Associate Partner; Partner ("co-owner") | `C-CAR-EY-01` |
| Deloitte Australia | Analyst / Consultant; Senior Analyst / Consultant; Manager; Senior Manager; Director / Managing Director; Partner | `C-CAR-DEL-01` |
| Grant Thornton UK | no ladder; the vacancy filter lists Assistant Manager, Associate Director, Director, Executive and others | `C-CAR-GT-01` |
| Dhruva Advisors | Partners, Senior Advisors, Associate Partners, Principals | `B-DHRUVA-03` |
| FTI Consulting, Protiviti, Milliman | titles seen on service pages only: Senior Managing Director, Managing Director, Principal | `A-FTI-03`, `A-PROT-03`, `A-MILL-02` |
| RSM US, Oliver Wyman, BDO | no ladder on the pages read | `C-CAR-RSM-01`, `A-OW-04` |

**Roles that carry a professional responsibility.** These are the roles a department design must
never imitate, because each is tied to a licence or to independence:

| Role, as worded in the source | What the source says | Source |
|---|---|---|
| Engagement partner | "the partner (or for some engagements, managing director) responsible for the overall quality of each audit engagement" | `C-DEL-03` |
| Engagement quality reviewer | "is independent of the engagement team and objectively evaluates the significant judgments made by the engagement team and the conclusions reached" | `C-EY-01` |
| Quality Review Partner | assigned to "audits of high profile clients, public interest entities and engagements identified as high risk" | `C-PWC-01` |
| Lead audit partner, key audit partners | subject to rotation; the firm's own description of the applicable rule is in the source and is not restated here | `C-EY-01` |
| Partner (US firm) | "equity owners and licensed CPAs" | `C-CAR-KPMG-02` |
| Licensed insolvency practitioner | "Only a licensed Insolvency Practitioner can be appointed as: trustee in bankruptcy" (UK register page) | `C-UK-01` |
| Credentialed actuary | "300+ credentialed actuaries" | `A-OW-02` |
| Company secretary, law graduate, chartered accountant | the professions staffing a secretarial team in India | `B-GTBHARAT-03` |
| Chief audit executive | works "closely with the board to establish the internal audit function, position it independently, and oversee its performance" | `C-IIA-01` |

The design consequence: the pyramid of a firm (many preparers, fewer reviewers, one signatory
who holds the licence) maps to Foundry as **preparer agent, independent reviewer agent, and a
human professional who is outside Foundry**. `REQ-CONS-FIN-004` and `REQ-CONS-FIN-007` encode it.

### 3.4 Engagement steps and client inputs, as published

Firm service pages are written to sell, and most do not publish steps. The steps below are every
sequence found on the pages retrieved; no other page read lists steps, and no page read lists the
inputs a client must supply except the one noted.

| Offering | Steps, in the page's order | Source |
|---|---|---|
| SOX compliance (FIN-E02) | Risk Assessment, Scoping & Project Management; Walkthrough & Control Design Assessment; Testing of Operating Effectiveness; Aggregation & Evaluation of Deficiencies; Monitoring and Validation of Remediation Activities; Reporting of Results to Management; External Auditor Liaison | `A-PROT-03` |
| Tax controversy (FIN-C06) | Pre-audit prevention; Audit management; Post-audit settlement and resolution | `M-PWC-13` |
| Forensics (FIN-G01) | Prepare; Respond; Emerge stronger | `M-PWC-06` |
| Internal audit (FIN-A05) | plan engagements; conduct the engagement work to develop findings and conclusions; work with management on recommendations or action plans (the standards body's description of the cycle) | `C-IIA-01` |
| Financial statement audit (FIN-A01) | a "top-down, risk-based audit starts with obtaining an understanding of the entity and its environment, including its system of internal control" | `C-PWC-01` |
| Financial due diligence (FIN-F02) | agree a formal feedback plan; consistent scoping across jurisdictions; a common methodology; "clear and concise reports" | `M-RSM-11` |
| Grants and incentives (FIN-I01) | claim planning; drafting applications, project descriptions and financial data summaries; follow-up with local authorities | `M-FM-11` |
| Restructuring (FIN-F09) | turnaround (value creation); restructuring (value stabilisation); insolvency (value preservation) | `M-KPMG-16` |

**Client inputs.** The only published list of inputs found is RSM's list of documentation that
supports an R&D claim: project planning documents, records of resources allocated, design of
experiments, project records, notebooks, "Design, system architecture and source code", records
of trial runs, progress reports and minutes, test protocols and test data, photographs and
samples (`M-RSM-14`). It matters for this project: most of that list already lives in a software
repository.

**Financial due diligence content.** RSM publishes the checklist headings: quality of earnings,
quality of assets, working capital and net debt, debt-like items, unrecorded liabilities
(`M-RSM-11`). EY lists the workstreams: financial, tax, commercial, operational, human resources,
AI, IT, product and technology, sustainability, cyber (`M-EY-16`).

### 3.5 Quality and risk controls the firms say they apply

Read from the transparency reports of one member firm per network and from the networks' pages.
A named system is quoted as the firm names it; the document does not claim the control operates
as described.

| Control | PwC (Greek member firm, `C-PWC-01`) | EY (US firm, `C-EY-01`) | Others |
|---|---|---|---|
| Client and engagement acceptance and continuance | a network decision-support system named "Acceptance", weighing "whether the risks related to an existing client or a potential client are manageable" | "The EY global policy on client and engagement acceptance and continuance" | — |
| Independence | Central Entity Service; Independence Checkpoint (pre-clearance of personal securities); Authorisation for Services; Joint Business Relationships | dedicated "Professional Practice and Independence" resources | BDO: "Ethical standards", "Independent reviews" (`M-BDO-02`) |
| Rotation | "A rotation tracking system" covering lead engagement partners, key audit partners and quality reviewers | rotation of the lead audit partner and the engagement quality reviewer, as the firm describes the applicable rule | — |
| Engagement quality review | Quality Review Partners | "eligibility criteria for engagement quality reviewers" | Deloitte US: EQR (`C-DEL-03`); KPMG International: EQC reviewers (`C-KPMG-02`) |
| Consultation | "the circumstances under which consultation on accounting, auditing and risk management matters is mandatory" | "a culture of consultation on difficult or contentious matters" | — |
| Methodology and platform | "the PwC Audit"; Aura; Maestro (`M-PWC-15`) | EY Global Audit Methodology; EY Canvas | BDO: "Global methodology" (`M-BDO-02`); Grant Thornton: "A global audit approach" (`M-GT-02`) |
| Monitoring | Engagement Compliance Reviews; Real-Time Assurance while audits are in progress | Audit Quality Review programme; inspectors "independent of the engagements and teams they are inspecting" | — |
| Root-cause analysis | "Root cause analysis informs a Quality Improvement Plan" | "Identified deficiencies require root cause analysis, an assessment of severity and pervasiveness, and remedial actions" | — |
| Training | — | a stated yearly minimum of continuing professional education hours for audit professionals, with a technical share | BDO: "Continuous training and development programmes" (`M-BDO-02`) |
| Speak-up channel | "a network-wide confidential ethics helpline", open to third parties | "The EY Ethics Hotline" | SNG Grant Thornton: "24-hour Fraud Hotline" (`B-SNG-02`) |
| Limits of tooling | — | "These tools support, but do not replace, the work of EY professionals or their responsibility to exercise judgment" | — |

The standard behind these systems is the IAASB's quality-management family: firms are directed
"to improve the robustness of their monitoring and remediation", by "A risk-based approach
focused on achieving quality objectives" (`C-IAASB-02`). The ethics side is the IESBA Code: five
fundamental principles and "a conceptual framework to help professionals identify, evaluate and
address threats"; the self-review threat "occurs when a professional evaluates or relies on work
previously performed by themselves or their firm" (`C-IESBA-01`).

**What Foundry takes from this.** Six of these controls have a mechanical counterpart, and §6.1
turns each into a requirement: acceptance becomes an engagement scope record
(`REQ-CONS-FIN-005`); independence and self-review become a preparer-reviewer separation check
(`REQ-CONS-FIN-007`); engagement quality review becomes the professional-review block of the
work product (`REQ-CONS-FIN-004`); consultation becomes a mandatory question list when a
reserved act is touched (`REQ-CONS-FIN-001`); monitoring becomes the usage and outcome ledger
(`REQ-CONS-FIN-008`); the statement that tools do not replace judgement becomes the claims gate
(`REQ-CONS-FIN-002`).

### 3.6 Neutral structure: the families of professional work

| Family | What the body says | Source | Rows of §3.2 it governs |
|---|---|---|---|
| Audits, reviews, other assurance, related services | The IAASB handbook separates auditing standards, an auditing standard for less complex entities, a sustainability assurance standard, and one volume for assurance engagements, review engagements and related services | `C-IAASB-05` | FIN-A01 to FIN-A06 |
| Agreed-upon procedures | "A broad range of stakeholders, such as regulators, funding bodies and creditors, use agreed-upon procedures reports" | `C-IAASB-03` | FIN-A06, FIN-I01 |
| Sustainability assurance | "designed for use by both professional accountants and non-accountant assurance practitioners" | `C-IAASB-04` | FIN-A04 |
| Internal audit | Five domains: Purpose of Internal Auditing; Ethics and Professionalism; Governing the Internal Audit Function; Managing the Internal Audit Function; Performing Internal Audit Services | `C-IIA-01` | FIN-A05 |
| Service-organisation controls reporting | "a suite of service offerings CPAs may provide" | `C-AICPA-01` | FIN-A03 |
| Internal control and enterprise risk | A framework for objectives "related to operations, reporting, and compliance"; a separate enterprise risk management framework | `C-COSO-01`, `C-COSO-02` | FIN-E01, FIN-E02 |
| Valuation | Seven general standards (framework, scope of work, bases of value, approaches, data and inputs, models, documentation and reporting) and eight asset standards | `C-IVSC-01` | FIN-F05 |
| Transfer pricing | Guidelines built on "the 'arm's length principle'" | `C-OECD-03` | FIN-C04 |
| Financial and sustainability reporting | Two boards under one foundation, one for accounting standards and one for sustainability disclosure standards | `C-IFRS-01` | FIN-A07, FIN-A04 |
| Actuarial practice | "model standards of actuarial practice and, as such, are not binding on any actuary"; they work through national associations | `C-IAA-02` | FIN-H01, FIN-H02 |
| Cross-border insolvency | A model law for States; it does not unify substantive insolvency law | `C-UNCITRAL-01` | FIN-F10 |

Three of these bodies say outright that their text binds only through a national adopter: the
IESBA Code ("The degree and type of enforcement depend on each jurisdiction's legal and
regulatory framework", `C-IESBA-01`), the actuarial standards (`C-IAA-02`) and the insolvency
model law (`C-UNCITRAL-01`). That is the reason every department in §6 refuses to work without a
stated jurisdiction (`REQ-CONS-FIN-005`, `REQ-CONS-FIN-009`).

---

