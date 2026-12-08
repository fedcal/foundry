# Consulting services as Foundry requirements: strategy and management

## 1. Header

| Field | Value |
|---|---|
| Slice | Strategy and management consulting worldwide: corporate and business-unit strategy, growth and innovation, business transformation, operating-model and organisation design, people and change, operations excellence, supply chain and procurement, programme, portfolio and project offices and delivery assurance, sustainability, ESG and climate strategy, pricing and commercial strategy, post-merger integration from the management side, public-sector advisory |
| Brief | `.foundry/scratch/2026-12-08/CONSULTING-BRIEF.md` (shared brief, read first) |
| Date of every retrieval | 2026-12-08 |
| Sources | 198 retrieved, 26 not retrieved (section 2.2; counted by command, section 2.4) |
| Firms with at least one retrieved source of their own | 24 organisations (26 labels: EY and EY-Parthenon are one network, Capgemini and Capgemini Invent one group) |
| Named firms with no retrieved source | McKinsey (every request failed at transport level), TCS, Infosys, Tech Mahindra, HCLTech (403 or 404). Nothing about them appears in the inventory |
| Offerings inventoried | **114** normalised rows, ids `SM-001` to `SM-114`, in 12 service lines |
| Verdicts | EXISTS **17** · PLANNED **24** · GAP **58** · OUT OF REACH **15** |
| Requirements raised | 40, `REQ-CONS-STRAT-001` to `REQ-CONS-STRAT-040` (section 6) |
| Departments designed | 11 (section 6.3), hosted by 6 existing or already planned plugins; one new plugin is proposed and left as a question (QS-03) |
| Foundry baseline | branch `research/consulting-strategy` at `0c23f71`; `ROADMAP.md` of that commit (section 3 plugin map, M15–M17, M23–M33, M59, M61, M71–M81, M106, section 6 link map, section 9); `AUTHORING.md`; the `author-new-plugin` runbook |
| Author role | `requirements-analyst` (foundry-pmo), following the `write-requirements` skill |
| Status | proposed, not decided |

**What this document is.** One research and requirements document. It does not write
`requirement.v1` artifacts to the blackboard, files under `docs/requirements/`, facts in memory or
issues in the tracker: the brief asks for one document, as the parity analyses under
`docs/research/parity/` did. The `write-requirements` step 0 was still run on 2026-12-08: no
`docs/requirements/REQ-*.md` file exists, no `REQ-CONS-*` id exists anywhere under `docs/`, no test
carries a `@REQ-` tag (`grep` count 0), and `gh` is authenticated. Traceability is therefore one
way: requirement to nothing. Coverage gaps equal the number of requirements (40) and orphan tests
equal 0.

**What was not copied.** No sentence of a firm's page is reproduced beyond short quoted phrases,
each marked with its source id. Service names are kept as identifiers so that a verdict can be
traced to the page that names the service.

**How a cell is sourced.** A firm appears in a row only when a page retrieved today names that
service; the source id follows the firm in square brackets. "Not stated in retrieved sources" means
the pages read do not say it. It does not mean the firm does not do it. Marketing pages name
services and seldom describe deliverables, staffing, steps, inputs or controls; those columns are
therefore filled per service line in section 4.13 from careers pages and standards bodies, and the
gaps are stated there.

**Two conflicts this document does not resolve.** They are questions for the maintainer
(section 9):

1. The brief records today's decision that construction starts now for all service lines.
   `ROADMAP.md` decisions D24 and D26 keep Phase 2 (M18–M33), where almost every department of this
   slice lands, behind the Track V gate (QS-01).
2. The brief asks for a complete department per service line. `ROADMAP.md` section 3.1 allows a
   new plugin only when the owner test fails, and section 3.3 states that "no new plugin" is an
   acceptable outcome. This document separates the two: a **department** is a registry entry with
   its own agents, skills, checks and gates; the **plugin** that hosts it is decided by the owner
   test (QS-02, QS-03).

**Verdict rule.** One verdict per offering, following the offering's primary job as it applies to
one person or a small team. EXISTS cites a tracked file (each path was checked with a file-exists
test when the tables were generated). PLANNED cites the roadmap milestone and, where one exists,
the `REQ-K410B` requirement already attached to it. GAP cites the requirement of section 6 that
closes it; 24 GAP rows point at `REQ-CONS-STRAT-009`, the register of offerings recorded as outside
personal-project scale (`wont`, kept so the boundary is not re-argued). OUT OF REACH states why no
coding agent can do the work.

---

## 2. Method and sources

### 2.1 How the sources were retrieved

- `curl` with the client string `Mozilla/5.0 (compatible; research-client/1.0)`, HTTP/1.1,
  compressed transfer, redirects followed; the raw HTML was saved and headings, link texts and body
  text were extracted by script. No personal or project detail was sent in any request.
- Where a site refused that client, the page was read through `WebFetch` and asked for verbatim
  headings and link texts (BCG and one Accenture page). A `WebFetch` answer passes through a small
  model, so those cells are marked by their `-wf` source ids or the method column.
- No client string was changed to imitate a browser in order to pass a refusal. A refused page is
  "not retrieved".
- A search-index query on McKinsey's domain returned page titles. Titles are locators, not reads;
  they are listed as `S-mck-ws` and used nowhere.
- Filing sites that ask automated clients for contact details were not queried.
- No headcount, revenue or office count is stated as a fact of this document.

### 2.2 Source ledger

Retrieval date for every row: 2026-12-08. "HTTP" is the status of the last attempt.

| Source id | Firm or body | URL | Method | HTTP | Status | Note |
|---|---|---|---|---|---|---|
| S-mck-cap | McKinsey | https://www.mckinsey.com/capabilities | curl | ERR | not retrieved | HTTP/2 stream error on every attempt; WebFetch: no data for 30 s |
| S-bcg-cap | BCG | https://www.bcg.com/capabilities | curl | 403 | not retrieved | curl refused; read through WebFetch instead (see S-bcg-cap-wf) |
| S-bain-cap | Bain | https://www.bain.com/consulting-services/ | curl | 200 | retrieved |  |
| S-ow-cap | Oliver Wyman | https://www.oliverwyman.com/our-expertise/capabilities.html | curl | 200 | retrieved | https://www.oliverwyman.com/en/capabilities/ |
| S-rb-cap | Roland Berger | https://www.rolandberger.com/en/Expertise/ | curl | 200 | retrieved | https://www.rolandberger.com/en/expertise |
| S-kea-cap | Kearney | https://www.kearney.com/service | curl | 200 | retrieved |  |
| S-lek-cap | L.E.K. | https://www.lek.com/capabilities | curl | 200 | retrieved |  |
| S-sand-cap | Strategy& | https://www.strategyand.pwc.com/gx/en/functions.html | curl | 200 | retrieved | https://www.strategyand.pwc.com/gx/en/capabilities.html |
| S-mond-cap | Monitor Deloitte | https://www.deloitte.com/global/en/services/consulting/services/monitor-deloitte.html | curl | 200 | retrieved |  |
| S-eyp-cap | EY-Parthenon | https://www.ey.com/en_gl/services/strategy/parthenon | curl | 200 | retrieved |  |
| S-kpmg-cap | KPMG | https://kpmg.com/xx/en/what-we-do/services/advisory.html | curl | 200 | retrieved |  |
| S-acn-cap | Accenture Strategy | https://www.accenture.com/us-en/services/strategy | curl | 200 | retrieved | curl returned a script shell with no headings; read through WebFetch instead (see S-acn-cap-wf) |
| S-cap-cap | Capgemini Invent | https://www.capgemini.com/about-us/who-we-are/our-brands/capgemini-invent/ | curl | 200 | retrieved |  |
| S-kf-cap | Korn Ferry | https://www.kornferry.com/capabilities | curl | 200 | retrieved |  |
| S-mer-cap | Mercer | https://www.mercer.com/en-us/solutions/ | curl | 200 | retrieved | https://www.mercer.com/en-us/ (the en-us solutions URL redirected to the home page) |
| S-gar-cap | Gartner | https://www.gartner.com/en/consulting | curl | 200 | retrieved |  |
| S-adl-cap | Arthur D. Little | https://www.adlittle.com/en/services | curl | 200 | retrieved | https://www.adlittle.com/en |
| S-sk-cap | Simon-Kucher | https://www.simon-kucher.com/en/consulting | curl | 200 | retrieved |  |
| S-nri-cap | NRI | https://www.nri.com/en/service/mcs | curl | 200 | retrieved | https://www.nri.com/en/service |
| S-abeam-cap | ABeam | https://www.abeam.com/eu/en/expertise/ | curl | 200 | retrieved | redirected to https://www.abeam.com/eu/en/ |
| S-tcs-cap | TCS | https://www.tcs.com/what-we-do/services/consulting | curl | 403 | not retrieved | curl and WebFetch both 403 |
| S-infy-cap | Infosys Consulting | https://www.infosys.com/services/consulting.html | curl | 403 | not retrieved | curl and WebFetch both 403 |
| S-wipro-cap | Wipro | https://www.wipro.com/consulting/ | curl | 200 | retrieved |  |
| S-ntt-cap | NTT DATA | https://www.nttdata.com/global/en/services | curl | 200 | retrieved | https://www.nttdata.com/global/en/404 |
| S-falconi-cap | Falconi | https://www.falconi.com/ | curl | 200 | retrieved | https://falconi.com/ |
| S-dalberg-cap | Dalberg | https://dalberg.com/what-we-do/ | curl | 200 | retrieved |  |
| S-ycp-cap | YCP | https://ycp.com/ | curl | 200 | retrieved | https://ycp.com/services |
| S-bain-str | Bain | https://www.bain.com/consulting-services/strategy/ | curl | 200 | retrieved |  |
| S-bain-org | Bain | https://www.bain.com/consulting-services/organization/ | curl | 200 | retrieved |  |
| S-bain-ops | Bain | https://www.bain.com/consulting-services/operations/ | curl | 200 | retrieved |  |
| S-bain-proc | Bain | https://www.bain.com/consulting-services/operations/procurement/ | curl | 200 | retrieved |  |
| S-bain-sus | Bain | https://www.bain.com/consulting-services/sustainability-corporate-responsibility/ | curl | 200 | retrieved |  |
| S-bain-tra | Bain | https://www.bain.com/consulting-services/transformation/ | curl | 200 | retrieved |  |
| S-bain-chg | Bain | https://www.bain.com/consulting-services/change-management-results-delivery/ | curl | 200 | retrieved |  |
| S-bain-ma | Bain | https://www.bain.com/consulting-services/mergers-acquisitions/ | curl | 200 | retrieved |  |
| S-bain-csm | Bain | https://www.bain.com/consulting-services/customer-strategy-and-marketing/ | curl | 200 | retrieved |  |
| S-bain-car | Bain | https://www.bain.com/careers/work-with-us/our-work-areas/ | curl | 200 | retrieved |  |
| S-ow-pt | Oliver Wyman | https://www.oliverwyman.com/en/capabilities/performance-transformation/ | curl | 200 | retrieved |  |
| S-ow-cig | Oliver Wyman | https://www.oliverwyman.com/en/capabilities/customer-innovation-growth/ | curl | 200 | retrieved |  |
| S-ow-ma | Oliver Wyman | https://www.oliverwyman.com/en/capabilities/mergers-acquisitions/ | curl | 200 | retrieved |  |
| S-ow-car | Oliver Wyman | https://www.oliverwyman.com/en/careers/ | curl | 200 | retrieved |  |
| S-rb-cp | Roland Berger | https://www.rolandberger.com/en/expertise/services/corporate-performance | curl | 200 | retrieved | https://www.rolandberger.com/en/expertise/services/corporate-performance/publications |
| S-rb-ops | Roland Berger | https://www.rolandberger.com/en/expertise/services/operations | curl | 200 | retrieved | https://www.rolandberger.com/en/expertise/services/operations/publications |
| S-rb-po | Roland Berger | https://www.rolandberger.com/en/expertise/services/people-organization | curl | 200 | retrieved | https://www.rolandberger.com/en/expertise/services/people-organization/publications |
| S-rb-sus | Roland Berger | https://www.rolandberger.com/en/expertise/services/sustainability | curl | 200 | retrieved | https://www.rolandberger.com/en/expertise/services/sustainability/publications |
| S-rb-sm | Roland Berger | https://www.rolandberger.com/en/expertise/services/sales-marketing | curl | 200 | retrieved | https://www.rolandberger.com/en/expertise/services/sales-marketing/publications |
| S-rb-pub | Roland Berger | https://www.rolandberger.com/en/Expertise/Industries/Public-Sector/ | curl | 200 | retrieved | https://www.rolandberger.com/en/expertise/industries/public-sector/publications |
| S-rb-car | Roland Berger | https://www.rolandberger.com/en/join/your-development/career-stages | curl | 200 | retrieved |  |
| S-kea-str | Kearney | https://www.kearney.com/service/strategy-growth | curl | 200 | retrieved |  |
| S-kea-org | Kearney | https://www.kearney.com/service/organization | curl | 200 | retrieved |  |
| S-kea-ops | Kearney | https://www.kearney.com/service/operations-performance | curl | 200 | retrieved |  |
| S-kea-proc | Kearney | https://www.kearney.com/service/procurement | curl | 200 | retrieved |  |
| S-kea-sus | Kearney | https://www.kearney.com/service/sustainability | curl | 200 | retrieved |  |
| S-kea-tra | Kearney | https://www.kearney.com/service/transformation | curl | 200 | retrieved |  |
| S-kea-car | Kearney | https://www.kearney.com/careers | curl | 200 | retrieved |  |
| S-lek-str | L.E.K. | https://www.lek.com/capabilities/strategy | curl | 200 | retrieved |  |
| S-lek-org | L.E.K. | https://www.lek.com/capabilities/organizational-strategy | curl | 200 | retrieved |  |
| S-lek-pmi | L.E.K. | https://www.lek.com/capabilities/organizational-strategy/post-merger-integration-pmi | curl | 200 | retrieved |  |
| S-lek-ops | L.E.K. | https://www.lek.com/capabilities/operations-supply-chain | curl | 200 | retrieved |  |
| S-lek-pri | L.E.K. | https://www.lek.com/capabilities/pricing-revenue-optimization | curl | 200 | retrieved |  |
| S-lek-perf | L.E.K. | https://www.lek.com/capabilities/performance-improvement | curl | 200 | retrieved |  |
| S-lek-sus | L.E.K. | https://www.lek.com/capabilities/sustainability | curl | 200 | retrieved |  |
| S-lek-car | L.E.K. | https://www.lek.com/join-lek | curl | 200 | retrieved | https://www.lek.com/careers |
| S-sand-efs | Strategy& | https://www.strategyand.pwc.com/gx/en/capabilities/enterprise-functional-strategy.html | curl | 200 | retrieved |  |
| S-sand-ffg | Strategy& | https://www.strategyand.pwc.com/gx/en/capabilities/fit-for-growth.html | curl | 200 | retrieved |  |
| S-sand-sus | Strategy& | https://www.strategyand.pwc.com/gx/en/capabilities/sustainability-strategy.html | curl | 200 | retrieved |  |
| S-sand-katz | Strategy& | https://www.strategyand.pwc.com/gx/en/capabilities/katzenbach-center.html | curl | 200 | retrieved |  |
| S-sand-vrms | Strategy& | https://www.strategyand.pwc.com/gx/en/capabilities/value-realization-managed-services.html | curl | 200 | retrieved |  |
| S-sand-join | Strategy& | https://www.strategyand.pwc.com/gx/en/join-us.html | curl | 200 | retrieved |  |
| S-del-st | Deloitte | https://www.deloitte.com/global/en/services/consulting/services/strategy-transactions.html | curl | 200 | retrieved |  |
| S-del-hc | Deloitte | https://www.deloitte.com/global/en/services/consulting/services/human-capital.html | curl | 200 | retrieved |  |
| S-del-etp | Deloitte | https://www.deloitte.com/global/en/services/consulting/services/enterprise-technology-performance.html | curl | 200 | retrieved |  |
| S-del-sus | Deloitte | https://www.deloitte.com/global/en/issues/climate/sustainability-and-climate.html | curl | 200 | retrieved |  |
| S-eyp-strat | EY-Parthenon | https://www.ey.com/en_gl/services/strategy | curl | 200 | retrieved |  |
| S-eyp-pw | EY | https://www.ey.com/en_gl/services/workforce | curl | 200 | retrieved |  |
| S-eyp-sco | EY | https://www.ey.com/en_gl/services/consulting/supply-chain-operations | curl | 200 | retrieved |  |
| S-eyp-chg | EY | https://www.ey.com/en_gl/services/workforce/change-management-experience | curl | 200 | retrieved |  |
| S-eyp-mai | EY-Parthenon | https://www.ey.com/en_gl/services/strategy-transactions/mergers-acquisitions-integration | curl | 200 | retrieved |  |
| S-eyp-car | EY-Parthenon | https://www.ey.com/en_gl/careers/parthenon | curl | 200 | retrieved |  |
| S-kpmg-str | KPMG | https://kpmg.com/xx/en/what-we-do/services/advisory/strategy.html | curl | 200 | retrieved |  |
| S-kpmg-con | KPMG | https://kpmg.com/xx/en/what-we-do/services/advisory/consulting.html | curl | 200 | retrieved |  |
| S-kpmg-sus | KPMG | https://kpmg.com/xx/en/what-we-do/services/sustainability.html | curl | 200 | retrieved |  |
| S-kpmg-ce | KPMG | https://kpmg.com/xx/en/what-we-do/services/advisory/consulting/kpmg-connected-enterprise.html | curl | 200 | retrieved |  |
| S-acn-str | Accenture | https://www.accenture.com/us-en/services/strategy-index | curl | 200 | retrieved | https://www.accenture.com/en/services/strategy?country=IT |
| S-acn-tal | Accenture | https://www.accenture.com/us-en/services/talent-organization | curl | 200 | retrieved | https://www.accenture.com/en/services/talent-organization |
| S-acn-sc | Accenture | https://www.accenture.com/us-en/services/supply-chain | curl | 200 | retrieved | https://www.accenture.com/en/services/supply-chain |
| S-acn-sus | Accenture | https://www.accenture.com/us-en/services/sustainability | curl | 200 | retrieved | https://www.accenture.com/en/services/sustainability |
| S-cap-em | Capgemini | https://www.capgemini.com/services/enterprise-management/ | curl | 200 | retrieved |  |
| S-cap-et | Capgemini | https://www.capgemini.com/services/enterprise-management/enterprise-transformation/ | curl | 200 | retrieved |  |
| S-cap-sb | Capgemini | https://www.capgemini.com/services/sustainable-business/ | curl | 200 | retrieved |  |
| S-cap-car | Capgemini Invent | https://www.capgemini.com/careers/career-paths/careers-at-capgemini-invent/ | curl | 200 | retrieved |  |
| S-cap-ml | Capgemini Invent | https://www.capgemini.com/about-us/who-we-are/our-brands/capgemini-invent/the-management-lab-by-capgemini-invent/ | curl | 200 | retrieved |  |
| S-kf-os | Korn Ferry | https://www.kornferry.com/capabilities/organization-strategy | curl | 200 | retrieved |  |
| S-kf-tr | Korn Ferry | https://www.kornferry.com/capabilities/total-rewards-program | curl | 200 | retrieved |  |
| S-kf-bt | Korn Ferry | https://www.kornferry.com/capabilities/business-transformation | curl | 200 | retrieved |  |
| S-kf-as | Korn Ferry | https://www.kornferry.com/capabilities/assessment-succession | curl | 200 | retrieved |  |
| S-kf-lpd | Korn Ferry | https://www.kornferry.com/capabilities/leadership-professional-development | curl | 200 | retrieved |  |
| S-mer-wot | Mercer | https://www.mercer.com/en-us/solutions/transformation/workforce-and-organization-transformation/ | curl | 200 | retrieved |  |
| S-mer-hrt | Mercer | https://www.mercer.com/en-us/solutions/transformation/hr-transformation/ | curl | 200 | retrieved |  |
| S-mer-rs | Mercer | https://www.mercer.com/en-us/solutions/talent-and-rewards/rewards-strategy/ | curl | 200 | retrieved |  |
| S-mer-ja | Mercer | https://www.mercer.com/en-us/solutions/talent-and-rewards/job-architecture/ | curl | 200 | retrieved |  |
| S-mer-pe | Mercer | https://www.mercer.com/en-us/solutions/talent-and-rewards/rewards-strategy/pay-equity/ | curl | 200 | retrieved |  |
| S-mer-sk | Mercer | https://www.mercer.com/en-us/solutions/talent-and-rewards/skills-based-talent-practices/ | curl | 200 | retrieved |  |
| S-mer-ecc | Mercer | https://www.mercer.com/en-us/solutions/talent-and-rewards/employee-communication/ | curl | 200 | retrieved |  |
| S-gar-sc | Gartner | https://www.gartner.com/en/supply-chain | curl | 200 | retrieved |  |
| S-gar-hr | Gartner | https://www.gartner.com/en/human-resources | curl | 200 | retrieved |  |
| S-gar-about | Gartner | https://www.gartner.com/en/about | curl | 200 | retrieved |  |
| S-adl-str | Arthur D. Little | https://www.adlittle.com/en/capabilities/strategy | curl | 200 | retrieved |  |
| S-adl-org | Arthur D. Little | https://www.adlittle.com/en/capabilities/organization | curl | 200 | retrieved |  |
| S-adl-ops | Arthur D. Little | https://www.adlittle.com/en/capabilities/operation | curl | 200 | retrieved |  |
| S-adl-proc | Arthur D. Little | https://www.adlittle.com/en/capabilities/procurement | curl | 200 | retrieved |  |
| S-adl-chg | Arthur D. Little | https://www.adlittle.com/en/capabilities/change-management | curl | 200 | retrieved |  |
| S-adl-hr | Arthur D. Little | https://www.adlittle.com/en/capabilities/human-resources | curl | 200 | retrieved |  |
| S-adl-sus | Arthur D. Little | https://www.adlittle.com/en/capabilities/sustainability | curl | 200 | retrieved |  |
| S-adl-cul | Arthur D. Little | https://www.adlittle.com/en/capabilities/culture-leadership | curl | 200 | retrieved |  |
| S-adl-car | Arthur D. Little | https://www.adlittle.com/en/careers/working-us/your-career | curl | 200 | retrieved |  |
| S-sk-csp | Simon-Kucher | https://www.simon-kucher.com/en/consulting/commercial-strategy-pricing-consulting | curl | 200 | retrieved |  |
| S-sk-psrm | Simon-Kucher | https://www.simon-kucher.com/en/consulting/commercial-strategy-pricing-consulting/pricing-strategy-revenue-management | curl | 200 | retrieved |  |
| S-sk-mon | Simon-Kucher | https://www.simon-kucher.com/en/consulting/commercial-strategy-pricing-consulting/pricing-strategy-revenue-management/monetization-strategy | curl | 200 | retrieved |  |
| S-sk-se | Simon-Kucher | https://www.simon-kucher.com/en/consulting/commercial-strategy-pricing-consulting/sales-excellence | curl | 200 | retrieved |  |
| S-sk-cpm | Simon-Kucher | https://www.simon-kucher.com/en/consulting/commercial-strategy-pricing-consulting/customer-product-market-strategy | curl | 200 | retrieved |  |
| S-sk-car | Simon-Kucher | https://www.simon-kucher.com/en/careers | curl | 200 | retrieved |  |
| S-nri-ms | NRI | https://www.nri.com/en/service/theme/management_strategy/index.html | curl | 200 | retrieved |  |
| S-nri-bm | NRI | https://www.nri.com/en/service/theme/business_management/index.html | curl | 200 | retrieved |  |
| S-nri-sus | NRI | https://www.nri.com/en/service/theme/sustainability/index.html | curl | 200 | retrieved |  |
| S-abeam-str | ABeam | https://www.abeam.com/eu/en/service/strategy/ | curl | 200 | retrieved |  |
| S-abeam-cons | ABeam | https://www.abeam.com/eu/en/about/consultants/ | curl | 200 | retrieved |  |
| S-wipro-pc | Wipro | https://www.wipro.com/consulting/services/people-and-change-consulting/ | curl | 200 | retrieved | https://www.wipro.com/consulting/people-and-change-consulting/ |
| S-wipro-sco | Wipro | https://www.wipro.com/consulting/services/supply-chain-and-operations/ | curl | 200 | retrieved | https://www.wipro.com/consulting/supply-chain-and-operations/ |
| S-ntt-bc | NTT DATA | https://www.nttdata.com/global/en/services/business-consulting | curl | 200 | retrieved |  |
| S-ntt-sus | NTT DATA | https://www.nttdata.com/global/en/services/sustainability-services | curl | 200 | retrieved |  |
| S-fal-proc | Falconi | https://falconi.com/solucao/excelencia-em-processos/ | curl | 200 | retrieved |  |
| S-fal-comp | Falconi | https://falconi.com/solucao/gestao-de-compras/ | curl | 200 | retrieved |  |
| S-fal-csc | Falconi | https://falconi.com/solucao/gestao-de-csc | curl | 200 | retrieved |  |
| S-fal-pub | Falconi | https://falconi.com/segmento/setor-publico/ | curl | 200 | retrieved |  |
| S-ycp-adv | YCP | https://ycp.com/business/management-services/advisory | curl | 200 | retrieved |  |
| S-ycp-pmo | YCP | https://ycp.com/business/management-services/pmo | curl | 200 | retrieved |  |
| S-ycp-ops | YCP | https://ycp.com/business/professional-solutions/operational-transformation | curl | 200 | retrieved |  |
| S-ycp-scs | YCP | https://ycp.com/business/professional-solutions/supply-chain-solutions | curl | 200 | retrieved |  |
| S-dal-adv | Dalberg | https://dalberg.com/who-we-are/dalberg-advisors/ | curl | 200 | retrieved | https://dalberg.com/what-we-do/dalberg-advisors/ |
| S-mck-de | McKinsey | https://www.mckinsey.de/capabilities | curl | ERR | not retrieved | HTTP/2 stream error |
| S-mck-br | McKinsey | https://www.mckinsey.com.br/our-capabilities | curl | ERR | not retrieved | HTTP/2 stream error |
| S-mck-h1 | McKinsey | https://www.mckinsey.com/capabilities/people-and-organizational-performance/how-we-help-clients | curl | ERR | not retrieved | HTTP/2 stream error; WebFetch: no data for 30 s |
| S-techm-bc | Tech Mahindra | https://www.techmahindra.com/services/consulting/ | curl | 404 | not retrieved |  |
| S-hcl-cons | HCLTech | https://www.hcltech.com/digital-consulting | curl | 404 | not retrieved |  |
| S-tcs-ar | TCS | https://www.tcs.com/investor-relations | curl | 403 | not retrieved |  |
| S-rb-im | Roland Berger | https://www.rolandberger.com/en/expertise/services/interim-management | curl | 200 | retrieved | https://www.rolandberger.com/en/expertise/services/interim-management/publications |
| S-acn-om | Accenture | https://www.accenture.com/us-en/services/talent-organization/operating-model-organization-design | curl | 200 | retrieved | https://www.accenture.com/en/services/talent-organization/operating-model-organization-design |
| S-acn-chg | Accenture | https://www.accenture.com/us-en/services/talent-organization/change-management | curl | 200 | retrieved | https://www.accenture.com/en/services/talent-organization/change-management |
| S-acn-cpr | Accenture | https://www.accenture.com/us-en/services/strategy/cost-productivity-reinvention | curl | 200 | retrieved | https://www.accenture.com/en/services/strategy/cost-productivity-reinvention |
| S-acn-pub | Accenture | https://www.accenture.com/us-en/industries/public-service | curl | 200 | retrieved | https://www.accenture.com/en/industries/public-service |
| S-acn-car | Accenture | https://www.accenture.com/us-en/careers/explore-careers/area-of-interest/consulting-careers | curl | 200 | retrieved |  |
| S-del-gps | Deloitte | https://www.deloitte.com/global/en/Industries/government-public.html | curl | 200 | retrieved | https://www.deloitte.com/global/en/industries.html |
| S-del-sbd | Deloitte | https://www.deloitte.com/global/en/services/consulting/services/strategy-business-design.html | curl | 404 | not retrieved |  |
| S-del-owt | Deloitte | https://www.deloitte.com/global/en/services/consulting/services/organization-work-transformation.html | curl | 404 | not retrieved |  |
| S-del-scn | Deloitte | https://www.deloitte.com/global/en/services/consulting/services/supply-chain-network-operations.html | curl | 200 | retrieved |  |
| S-del-pir | Deloitte | https://www.deloitte.com/global/en/services/consulting/services/performance-improvement-restructuring.html | curl | 200 | retrieved |  |
| S-del-ma | Deloitte | https://www.deloitte.com/global/en/services/consulting/services/mergers-acquisitions.html | curl | 200 | retrieved |  |
| S-kpmg-gov | KPMG | https://kpmg.com/xx/en/what-we-do/industries/government-public-sector.html | curl | 404 | not retrieved |  |
| S-kpmg-is | KPMG | https://kpmg.com/xx/en/what-we-do/services/advisory/deal-advisory/integration-separation.html | curl | 404 | not retrieved |  |
| S-eyp-gov | EY | https://www.ey.com/en_gl/industries/government-public-sector | curl | 200 | retrieved |  |
| S-eyp-hrt | EY | https://www.ey.com/en_gl/services/workforce/hr-transformation | curl | 200 | retrieved |  |
| S-eyp-rr | EY | https://www.ey.com/en_gl/services/workforce/recognition-reward-advisory | curl | 200 | retrieved |  |
| S-eyp-wa | EY | https://www.ey.com/en_gl/services/workforce/workforce-analytics | curl | 200 | retrieved |  |
| S-eyp-ccs | EY | https://www.ey.com/en_gl/services/assurance/climate-change-sustainability-services | curl | 404 | not retrieved |  |
| S-eyp-comm | EY-Parthenon | https://www.ey.com/en_gl/services/strategy/commercial-strategy | curl | 404 | not retrieved |  |
| S-eyp-gs | EY-Parthenon | https://www.ey.com/en_gl/services/strategy/growth-strategy | curl | 404 | not retrieved |  |
| S-lek-mcp | L.E.K. | https://www.lek.com/capabilities/major-capital-projects-advisory | curl | 200 | retrieved |  |
| S-lek-se | L.E.K. | https://www.lek.com/capabilities/organizational-strategy/strategy-execution | curl | 200 | retrieved |  |
| S-lek-proc | L.E.K. | https://www.lek.com/capabilities/operations-supply-chain/procurement | curl | 200 | retrieved |  |
| S-kea-pub | Kearney | https://www.kearney.com/industry/public-sector | curl | 200 | retrieved |  |
| S-kea-about | Kearney | https://www.kearney.com/about | curl | 200 | retrieved |  |
| S-gar-gov | Gartner | https://www.gartner.com/en/consulting/state-local-government-contracts | curl | 200 | retrieved |  |
| S-gar-prod | Gartner | https://www.gartner.com/en/products | curl | 200 | retrieved | https://www.gartner.com/en/about |
| S-mer-wf | Mercer | https://www.mercer.com/en-us/solutions/workforce-solutions/ | curl | 200 | retrieved |  |
| S-mer-ex | Mercer | https://www.mercer.com/en-us/solutions/talent-and-rewards/employee-experience/ | curl | 200 | retrieved |  |
| S-mer-exec | Mercer | https://www.mercer.com/en-us/solutions/talent-and-rewards/executive-compensation/ | curl | 200 | retrieved |  |
| S-kf-ta | Korn Ferry | https://www.kornferry.com/capabilities/talent-acquisition | curl | 200 | retrieved |  |
| S-kf-board | Korn Ferry | https://www.kornferry.com/capabilities/board-ceo-services | curl | 200 | retrieved |  |
| S-cap-inv-soc | Capgemini Invent | https://www.capgemini.com/about-us/who-we-are/our-brands/capgemini-invent/invent-for-society/ | curl | 200 | retrieved |  |
| S-cap-pe | Capgemini | https://www.capgemini.com/services/enterprise-management/people-experience/ | curl | 200 | retrieved |  |
| S-cap-ibo | Capgemini | https://www.capgemini.com/services/enterprise-management/intelligent-business-operations/ | curl | 200 | retrieved |  |
| S-ycp-ms | YCP | https://ycp.com/business/management-services | curl | 200 | retrieved |  |
| S-ycp-sus | YCP | https://ycp.com/business/professional-solutions/sustainability-solutions | curl | 200 | retrieved |  |
| S-fal-desd | Falconi | https://falconi.com/solucao/desdobramento-de-metas/ | curl | 200 | retrieved |  |
| S-fal-oqf | Falconi | https://falconi.com/o-que-fazemos/ | curl | 200 | retrieved |  |
| S-abeam-scm | ABeam | https://www.abeam.com/eu/en/service/scm/ | curl | 200 | retrieved |  |
| S-abeam-hcm | ABeam | https://www.abeam.com/eu/en/service/talent_organization/ | curl | 404 | not retrieved |  |
| S-nri-about | NRI | https://www.nri.com/en/company/index.html | curl | 200 | retrieved |  |
| S-wipro-sus | Wipro | https://www.wipro.com/sustainability/ | curl | 200 | retrieved |  |
| S-sk-about | Simon-Kucher | https://www.simon-kucher.com/en/about-us | curl | 200 | retrieved | https://www.simon-kucher.com/en/who-we-are/about-us |
| S-adl-about | Arthur D. Little | https://www.adlittle.com/en/about | curl | 200 | retrieved |  |
| S-ow-about | Oliver Wyman | https://www.oliverwyman.com/en/about-us/ | curl | 200 | retrieved |  |
| S-iso-20700 | ISO | https://www.iso.org/standard/63501.html | curl | 200 | retrieved |  |
| S-iso-21502 | ISO | https://www.iso.org/standard/74947.html | curl | 200 | retrieved |  |
| S-iso-30414 | ISO | https://www.iso.org/standard/69338.html | curl | 200 | retrieved |  |
| S-iso-56002 | ISO | https://www.iso.org/standard/68221.html | curl | 200 | retrieved |  |
| S-iso-20400 | ISO | https://www.iso.org/standard/63026.html | curl | 403 | not retrieved |  |
| S-cmc | ICMCI | https://www.cmc-global.org/content/about-cmc-global | curl | 404 | not retrieved |  |
| S-pmi-std | PMI | https://www.pmi.org/standards | curl | 200 | retrieved |  |
| S-apqc | APQC | https://www.apqc.org/process-frameworks | curl | 200 | retrieved |  |
| S-ghg | GHG Protocol | https://ghgprotocol.org/corporate-standard | curl | 200 | retrieved |  |
| S-ifrs-s | IFRS | https://www.ifrs.org/issued-standards/ifrs-sustainability-standards-navigator/ | curl | 200 | retrieved |  |
| S-gri | GRI | https://www.globalreporting.org/standards/ | curl | 200 | retrieved |  |
| S-ascm | ASCM | https://www.ascm.org/corporate-solutions/standards-tools/scor-ds/ | curl | 200 | retrieved |  |
| S-cips | CIPS | https://www.cips.org/intelligence-hub/procurement/procurement-cycle | curl | 404 | not retrieved |  |
| S-cipd | CIPD | https://www.cipd.org/en/the-people-profession/the-profession-map/ | curl | 200 | retrieved |  |
| S-mca | MCA | https://www.mca.org.uk/consulting-excellence | curl | 200 | retrieved |  |
| S-p3o | PeopleCert | https://www.peoplecert.org/browse-certifications/project-programme-and-portfolio-management/P3O-3961 | curl | 404 | not retrieved |  |
| S-bcg-cap-wf | BCG | https://www.bcg.com/capabilities | WebFetch | 200 | retrieved | 21 capability names |
| S-bcg-ps | BCG | https://www.bcg.com/capabilities/people-strategy/overview | WebFetch | 200 | retrieved |  |
| S-bcg-os | BCG | https://www.bcg.com/capabilities/organization-strategy/overview | WebFetch | 200 | retrieved |  |
| S-bcg-ops | BCG | https://www.bcg.com/capabilities/operations/overview | WebFetch | 200 | retrieved |  |
| S-bcg-prm | BCG | https://www.bcg.com/capabilities/pricing-revenue-management/overview | WebFetch | 200 | retrieved |  |
| S-bcg-cfs | BCG | https://www.bcg.com/capabilities/corporate-finance-strategy/overview | WebFetch | 200 | retrieved |  |
| S-bcg-bt | BCG | https://www.bcg.com/capabilities/business-transformation/overview | WebFetch | 200 | retrieved |  |
| S-bcg-ccs | BCG | https://www.bcg.com/capabilities/climate-change-sustainability/overview | WebFetch | 200 | retrieved |  |
| S-bcg-ma | BCG | https://www.bcg.com/capabilities/mergers-acquisitions-transactions-pmi/overview | WebFetch | 200 | retrieved |  |
| S-bcg-pub | BCG | https://www.bcg.com/industries/public-sector/overview | WebFetch | 200 | retrieved |  |
| S-bcg-car | BCG | https://careers.bcg.com/global/en/consulting | WebFetch | 404 | not retrieved |  |
| S-acn-cap-wf | Accenture | https://www.accenture.com/us-en/services/strategy | WebFetch | 200 | retrieved | seven strategy service cards |
| S-infy-ci | Infosys Consulting | https://www.infosysconsultinginsights.com/ | WebFetch | 302 | not retrieved | redirects to https://www.infosys.com/consulting/, which returned 403 |
| S-tcs-wf | TCS | https://www.tcs.com/what-we-do/services/consulting/solution/enterprise-agility-digital-business-transformation | WebFetch | 403 | not retrieved |  |
| S-mck-ws | McKinsey | search index, domain mckinsey.com | WebSearch | locator | not retrieved | ten page titles and URLs returned; no page body was read, so nothing from it is used in the inventory |

### 2.3 Observations made while reading (each from a retrieved page)

- Mercer's pages carry the banner "Mercer is now Marsh." [S-mer-wot]. The inventory keeps the
  label "Mercer" because the brief names the firm so.
- The Monitor Deloitte address returned Deloitte's global services page [S-mond-cap]; strategy
  services are listed there as "Strategy & Transactions" with "Strategy & Business Design" under
  it [S-del-st]. Rows therefore say "Deloitte".
- Strategy& publishes seven capability pages [S-sand-cap]; its former functions address redirects
  to them.
- KPMG groups "Strategy" under "Advisory" together with "Deal advisory" and "Consulting"
  [S-kpmg-cap].
- Gartner's consulting page separates a research subscription ("Analyst Consultations",
  "Executive Partners", "Proposal Reviews") from "Consulting: On-the-ground support" [S-gar-cap].
- Falconi's pages are in Portuguese; names are quoted in Portuguese.
- NRI and ABeam pages list themes without descriptions of deliverables [S-nri-ms] [S-abeam-str].

### 2.4 Counting commands

Run from the repository root; each prints the number this document states.

```bash
D=docs/research/consulting/strategy-management.md
grep -c '^| S-[a-z0-9-]* | .* | retrieved | ' "$D"        # sources retrieved
grep -c '^| S-[a-z0-9-]* | .* | not retrieved | ' "$D"    # sources not retrieved
grep -c '^| SM-[0-9]* | [A-Z]\{3\} | ' "$D"               # offerings (rows of section 5.2)
for v in EXISTS PLANNED GAP 'OUT OF REACH'; do printf '%s ' "$v"; grep -c "^| SM-[0-9]* | [A-Z]\{3\} | .* | \*\*$v\*\* | " "$D"; done
grep -c '^#### REQ-CONS-STRAT-[0-9]\{3\}' "$D"            # requirements
```

---

## 3. How the firms publish this slice

Top-level names exactly as each firm lists them on the page cited. The lists show how differently
the same work is cut: by function (Bain, L.E.K., Kearney), by outcome (Oliver Wyman, Strategy&),
by buyer role (Gartner), or by named programme (Falconi).

| Firm | Names as published | Source |
|---|---|---|
| Bain | "Accelerated Performance Transformation", "Agile", "Change Management & Implementation", "Customer Experience", "Learning & Development", "Mergers and Acquisitions", "Operations", "People and Organization", "Performance Improvement", "Private Equity", "Procurement", "Sales and Marketing", "Strategy", "Sustainability & Responsibility", "Transformation" | S-bain-cap |
| BCG | 21 capabilities, among them "Business Transformation", "Climate Change and Sustainability", "Corporate Finance and Strategy", "Cost Management", "Innovation Strategy and Delivery", "International Business", "M&A, Transactions, and PMI", "Operations", "Organization Strategy", "People Strategy", "Pricing and Revenue Management", "Social Impact" | S-bcg-cap-wf |
| Oliver Wyman | "Customer Innovation and Growth", "Finance, Risk, Turnaround, and Restructuring", "Mergers and Acquisitions", "Performance Transformation", "Quotient, AI by Oliver Wyman" | S-ow-cap |
| Roland Berger | "Corporate Performance", "CRO Management", "Digital", "Interim Management", "Mergers & Acquisitions", "Operations", "People & Organization", "Restructuring & Turnaround", "Sales & Marketing", "Sustainability", "Transaction Services" | S-rb-cap |
| Kearney | "Digital and Analytics", "Mergers and Acquisitions", "Operations and Performance", "Organization", "Procurement", "Product Excellence and Renewal Lab (PERLab)", "Sustainability", "Strategy and Growth", "Transformation", "Global Business Policy Council", "Kearney Foresight", "Kearney Innovate", "Kearney Activate" | S-kea-cap |
| L.E.K. | "Strategy", "Organization Design and Effectiveness", "Performance Improvement", "Pricing & Revenue Optimization", "Operations & Supply Chain", "Mergers & Acquisitions", "Marketing & Sales", "Digital", "Data & Analytics", "Artificial Intelligence", "Major Capital Projects Advisory", "Predictable Innovation" | S-lek-cap |
| Strategy& | "AI and technology", "Enterprise and functional strategy", "Fit for Growth", "Katzenbach Center", "Org DNA Profiler", "Sustainability strategy", "Value realization managed services" | S-sand-cap |
| Deloitte | under consulting: "Strategy & Transactions", "Human Capital", "Enterprise Technology & Performance", "Engineering, AI & Data", "Customer", "Cyber", "Risk, Regulatory & Forensic" | S-mond-cap |
| EY and EY-Parthenon | "Strategy Consulting" with "AI Strategy", "Commercial Strategy", "Disruptive Strategy", "Geopolitical Strategy", "Growth Strategy", "Software Strategy", "Sustainability Strategy", "Turnaround Strategy"; "M&A Integration"; "Supply chain and operations"; "Change management and experience"; "HR Transformation Services"; "Recognition and reward advisory"; "Workforce analytics" | S-eyp-cap |
| KPMG | "Advisory" with "Deal advisory", "Strategy", "Consulting"; "Sustainability" | S-kpmg-cap |
| Accenture | strategy cards: "Macroeconomic insights", "Cost & productivity reinvention", "Corporate strategy & growth", "Operating model & organization design", "Transaction Advisory", "Product & Service Innovation", "Technology strategy" | S-acn-cap-wf |
| Capgemini and Capgemini Invent | "Enterprise management" with "People experience", "Enterprise transformation", "Intelligent business operations"; "Sustainable business"; "Invent for society" | S-cap-cap, S-cap-em |
| Korn Ferry | "Board & CEO Services", "Organization Strategy", "Assessment & Succession", "Talent Acquisition", "Leadership & Professional Development", "Total Rewards", "Talent Suite", "Business Transformation", "Training & Certification" | S-kf-cap |
| Mercer | under workforce, rewards and transformation: "HR transformation", "Job architecture", "Skills-powered talent practices", "Workforce & organization transformation", "Rewards strategy", "Executive compensation", "Pay equity & transparency", "Sales compensation & effectiveness", "Employee communication & change", "Employee experience & engagement", "M&A advisory" | S-mer-cap |
| Gartner | "Analyst Consultations", "Consulting", "Executive Partners", "Proposal Reviews", "Gartner Score", "Accelerators", "BuySmart"; role pages such as "Human Resources" and "Supply Chain" | S-gar-cap |
| Arthur D. Little | capabilities: "AI & Digital", "Capital Investment", "Change Management", "Culture & Leadership", "Human Resources", "Information Technology", "M&A & Transaction", "Operation", "Organization", "Procurement", "Research & Development", "Risk & Resilience", "Sales & Marketing", "Strategy", "Sustainability", "Technology" | S-adl-cap |
| Simon-Kucher | "Commercial Strategy & Pricing Consulting" with "Customer, Product & Market Strategy", "Pricing & Revenue Management", "Sales Excellence", "Sustainability"; "Digital Growth - Elevate"; "Transaction Services & Private Equity" | S-sk-cap |
| NRI (Japan) | themes: "Management Strategy", "Business Management", "Sustainability", "Digital Transformation (DX)", "IT Management", "Marketing" | S-nri-cap |
| ABeam (Japan) | "Management Strategy/Reformation", "Data-Driven Management", "Startups and Open Innovation", "Supply Chain Management", "Engineering Chain Management", "Talent & Organization Management", "Financial Accounting and Business Management" | S-abeam-cap |
| NTT DATA (Japan) | services list including "Consulting" and "Sustainability Services" | S-ntt-cap |
| Wipro (India) | "AI Advisory and Tech Strategy", "Finance Transformation", "People and Change Consulting", "Sales & Marketing Consulting", "Supply Chain and Operations", "Sustainability" | S-wipro-cap |
| YCP (Asia) | "Advisory (Strategy)", "Project Management Office (PMO)", "Transaction (M&A)", "Digital Transformation", "Sustainability Solutions", "Supply Chain Solutions", "Operational Transformation" | S-ycp-cap |
| Falconi (Brazil) | "Desdobramento de Metas", "Gestão de Projetos de Capital", "Excelência Comercial", "Excelência em Processos", "Excelência Industrial", "Gestão Inteligente de Gastos", "Gestão de Compras", "Gestão de CSC", "Gestão de Ativos" | S-falconi-cap |
| Dalberg (global development) | Dalberg Advisors expertise areas including "Monitoring, Evaluation & Learning (MEL)", "Organizational Effectiveness", "Policy & Advocacy", "Responsible Business", "Strategy" | S-dal-adv |

---

## 4. Inventory

One row per distinct offering after normalising names across firms. The firm column lists every
firm whose retrieved page names the offering. The last column quotes what a page says the client
receives; most pages do not say.

### 4.1 Corporate and business strategy (`STR`, 14 offerings)

| Id | Offering | Firms that publish it (source) | What the client receives, as the firm states it |
|---|---|---|---|
| SM-001 | Corporate (enterprise) strategy | Bain [S-bain-str], BCG [S-bcg-cfs], L.E.K. [S-lek-cap], Strategy& [S-sand-efs], Kearney [S-kea-str], Oliver Wyman [S-ow-pt], Arthur D. Little [S-adl-str], Accenture [S-acn-cap-wf], EY-Parthenon [S-eyp-cap], KPMG [S-kpmg-cap], Deloitte [S-del-st], ABeam [S-abeam-cap], Falconi [S-fal-oqf], Dalberg [S-dal-adv] | Strategy&: choices on "Where to compete", "How to create value", "How to organize for growth", "How to sustain performance"  [S-sand-efs] |
| SM-002 | Business-unit (single project or product) strategy | Bain [S-bain-str], BCG [S-bcg-cfs], L.E.K. [S-lek-cap], NRI [S-nri-ms], YCP [S-ycp-adv] | not stated in retrieved sources |
| SM-003 | Growth strategy | L.E.K. [S-lek-cap], Kearney [S-kea-str], EY-Parthenon [S-eyp-cap], Accenture [S-acn-cap-wf], Simon-Kucher [S-sk-cpm], YCP [S-ycp-adv], Arthur D. Little [S-adl-str] | not stated in retrieved sources |
| SM-004 | Market entry and international expansion | YCP [S-ycp-adv], BCG [S-bcg-cap-wf] | not stated in retrieved sources |
| SM-005 | Scenario planning, foresight and geopolitical analysis | Arthur D. Little [S-adl-str], Kearney [S-kea-cap], Accenture [S-acn-cap-wf], EY-Parthenon [S-eyp-cap], Roland Berger [S-rb-cap] | not stated in retrieved sources |
| SM-006 | Strategic planning cycle and goal deployment | BCG [S-bcg-cfs], L.E.K. [S-lek-se], Falconi [S-fal-desd] | Falconi: maturity diagnostic, mapping of context, strategy and culture, "arquitetura de KPIs e métricas"  [S-fal-desd] |
| SM-007 | Innovation strategy and new business building | Bain [S-bain-str], BCG [S-bcg-cap-wf], Kearney [S-kea-str], L.E.K. [S-lek-cap], Oliver Wyman [S-ow-cig], Accenture [S-acn-cap-wf], NRI [S-nri-bm], ABeam [S-abeam-cap], Simon-Kucher [S-sk-cpm] | Accenture: "Ideate, build, deliver and scale new products and ventures"  [S-acn-cap-wf] |
| SM-008 | Business model reinvention | Strategy& [S-sand-efs], EY-Parthenon [S-eyp-cap], Capgemini Invent [S-cap-inv-soc] | not stated in retrieved sources |
| SM-009 | Competitive analysis | YCP [S-ycp-adv] | not stated in retrieved sources |
| SM-010 | Regulatory strategy | Arthur D. Little [S-adl-str] | not stated in retrieved sources |
| SM-011 | Tender management and bid strategy | Arthur D. Little [S-adl-str] | not stated in retrieved sources |
| SM-012 | AI strategy (where AI creates value) | Bain [S-bain-str], L.E.K. [S-lek-cap], EY-Parthenon [S-eyp-cap], Wipro [S-wipro-cap], Oliver Wyman [S-ow-cap] | not stated in retrieved sources |
| SM-013 | Family business strategy | BCG [S-bcg-cfs] | not stated in retrieved sources |
| SM-014 | Value creation plan (investor-led) | BCG [S-bcg-cfs], KPMG [S-kpmg-str], EY-Parthenon [S-eyp-strat] | not stated in retrieved sources |

### 4.2 Transformation and performance improvement (`TRF`, 6 offerings)

| Id | Offering | Firms that publish it (source) | What the client receives, as the firm states it |
|---|---|---|---|
| SM-015 | Enterprise transformation programme | Bain [S-bain-tra], BCG [S-bcg-bt], Kearney [S-kea-tra], Oliver Wyman [S-ow-pt], Capgemini [S-cap-et], Korn Ferry [S-kf-bt], Arthur D. Little [S-adl-ops], KPMG [S-kpmg-con], NRI [S-nri-bm], ABeam [S-abeam-cap] | BCG: "Structure the transformation program and bring pace, governance, and executional certainty through rigorous processes"  [S-bcg-bt] |
| SM-016 | Cost transformation and zero-based redesign | Bain [S-bain-cap], BCG [S-bcg-cap-wf], L.E.K. [S-lek-cap], Strategy& [S-sand-ffg], Accenture [S-acn-cpr], Roland Berger [S-rb-cp], Falconi [S-falconi-cap], Korn Ferry [S-kf-bt] | L.E.K.: costs "treated as a portfolio of investments"; "a delivery plan with implementation support"  [S-lek-perf] |
| SM-017 | Performance improvement and performance management system | Bain [S-bain-cap], L.E.K. [S-lek-perf], Arthur D. Little [S-adl-ops], Deloitte [S-del-pir], Roland Berger [S-rb-cp] | L.E.K.: "The evidence base is collaboratively built and shared with the client"  [S-lek-perf] |
| SM-018 | Turnaround, restructuring and interim management | Roland Berger [S-rb-cap], Oliver Wyman [S-ow-cap], BCG [S-bcg-bt], Arthur D. Little [S-adl-ops], EY-Parthenon [S-eyp-cap], Deloitte [S-del-pir] | not stated in retrieved sources |
| SM-019 | AI value realisation | Bain [S-bain-tra], BCG [S-bcg-bt], Gartner [S-gar-cap], Strategy& [S-sand-ffg] | not stated in retrieved sources |
| SM-020 | Agile enterprise and ways of working | Bain [S-bain-org], BCG [S-bcg-os], Accenture [S-acn-om], Arthur D. Little [S-adl-cul] | not stated in retrieved sources |

### 4.3 Organisation and operating model (`ORG`, 6 offerings)

| Id | Offering | Firms that publish it (source) | What the client receives, as the firm states it |
|---|---|---|---|
| SM-021 | Organisation design and target operating model | Bain [S-bain-org], BCG [S-bcg-os], L.E.K. [S-lek-org], Kearney [S-kea-org], Arthur D. Little [S-adl-org], Accenture [S-acn-om], Korn Ferry [S-kf-os], Mercer [S-mer-wot], Oliver Wyman [S-ow-pt], Roland Berger [S-rb-po], Deloitte [S-del-hc], Strategy& [S-sand-ffg] | L.E.K.: an operating model framework with "six key elements"  [S-lek-org] |
| SM-022 | Governance and decision rights | Arthur D. Little [S-adl-org], Bain [S-bain-org] | not stated in retrieved sources |
| SM-023 | Capability, role and job architecture | Arthur D. Little [S-adl-org], Korn Ferry [S-kf-os], Mercer [S-mer-ja] | Mercer: "a consistent foundation and framework for career progression", "underpinned with job evaluation and skills"  [S-mer-ja] |
| SM-024 | Organisational effectiveness diagnostic | L.E.K. [S-lek-cap], Kearney [S-kea-org], BCG [S-bcg-os], Dalberg [S-dal-adv], Strategy& [S-sand-cap] | not stated in retrieved sources |
| SM-025 | Leadership team effectiveness, board and CEO services | Bain [S-bain-org], Korn Ferry [S-kf-cap] | not stated in retrieved sources |
| SM-026 | Shared services, global business services and capability centres | BCG [S-bcg-os], Falconi [S-fal-csc], Accenture [S-acn-tal], Strategy& [S-sand-ffg], Bain [S-bain-ops], Capgemini [S-cap-em] | Falconi: "Definição da Estratégia e Modelo", "Implantação Estruturada", "Aprimoramento de CSCs Existentes"  [S-fal-csc] |

### 4.4 People and change (`PPL`, 21 offerings)

| Id | Offering | Firms that publish it (source) | What the client receives, as the firm states it |
|---|---|---|---|
| SM-027 | HR strategy and HR function transformation | Mercer [S-mer-hrt], EY [S-eyp-hrt], Deloitte [S-del-hc], Arthur D. Little [S-adl-hr], Wipro [S-wipro-pc], BCG [S-bcg-ps], Accenture [S-acn-tal], NRI [S-nri-ms], ABeam [S-abeam-cap], Gartner [S-gar-hr] | not stated in retrieved sources |
| SM-028 | Strategic workforce planning | EY [S-eyp-wa], Arthur D. Little [S-adl-hr], BCG [S-bcg-ps], Korn Ferry [S-kf-bt] | BCG: "Understand the talent and skills needed to deliver on business and tech strategy"  [S-bcg-ps] |
| SM-029 | Talent strategy and skills-based talent practices | Bain [S-bain-org], BCG [S-bcg-ps], Mercer [S-mer-sk], Korn Ferry [S-kf-os] | BCG: four aspects, "Anticipate", "Attract", "Develop", "Engage"  [S-bcg-ps] |
| SM-030 | Talent acquisition, executive search and recruitment outsourcing | Korn Ferry [S-kf-ta], EY [S-eyp-wa] | not stated in retrieved sources |
| SM-031 | Leadership assessment and succession planning | Korn Ferry [S-kf-as] | not stated in retrieved sources |
| SM-032 | Leadership development and executive coaching | BCG [S-bcg-ps], Korn Ferry [S-kf-lpd], Arthur D. Little [S-adl-cul], Strategy& [S-sand-katz], Accenture [S-acn-tal] | not stated in retrieved sources |
| SM-033 | Learning and capability building | Bain [S-bain-cap], EY [S-eyp-cap], Wipro [S-wipro-pc], Arthur D. Little [S-adl-hr], Kearney [S-kea-org], BCG [S-bcg-bt], Korn Ferry [S-kf-cap] | BCG: "Upskill and reskill talent in the flow of work"  [S-bcg-ps] |
| SM-034 | Culture change | Bain [S-bain-org], BCG [S-bcg-os], Strategy& [S-sand-katz], Arthur D. Little [S-adl-cul], Kearney [S-kea-tra], Mercer [S-mer-wot], Korn Ferry [S-kf-os], Falconi [S-fal-oqf] | Strategy&: "Align strategy and culture", "Activate behavior shifts", "Build transformative leaders"  [S-sand-katz] |
| SM-035 | Behaviour change | Bain [S-bain-org], BCG [S-bcg-os], Strategy& [S-sand-katz] | not stated in retrieved sources |
| SM-036 | Change management | Bain [S-bain-chg], EY [S-eyp-chg], Arthur D. Little [S-adl-chg], Accenture [S-acn-chg], Wipro [S-wipro-pc], NRI [S-nri-bm], L.E.K. [S-lek-pmi] | Accenture: "Develop a value-led, adaptable change strategy", "Engage people and personalize change", "Activate change and new ways of working", "Measure business outcomes, adjust and iterate"  [S-acn-chg] |
| SM-037 | Employee experience, engagement and listening | Mercer [S-mer-ex], Arthur D. Little [S-adl-hr], Capgemini [S-cap-pe] | not stated in retrieved sources |
| SM-038 | Employee communication | Mercer [S-mer-ecc] | Mercer: "Understand your needs", "Manage the end-to-end process"  [S-mer-ecc] |
| SM-039 | Total rewards strategy | Korn Ferry [S-kf-tr], Mercer [S-mer-rs], EY [S-eyp-rr] | Korn Ferry: "Define", "Structure", "Reward"; "Build a Career Framework with Work & Career Architecture"  [S-kf-tr] |
| SM-040 | Executive compensation | Korn Ferry [S-kf-tr], Mercer [S-mer-exec] | not stated in retrieved sources |
| SM-041 | Sales compensation | Korn Ferry [S-kf-tr], Mercer [S-mer-cap], Simon-Kucher [S-sk-se] | not stated in retrieved sources |
| SM-042 | Pay equity and pay transparency | Mercer [S-mer-pe] | not stated in retrieved sources |
| SM-043 | Compensation and benefits benchmarking data | Mercer [S-mer-cap], Korn Ferry [S-kf-tr] | Korn Ferry: "Benchmark Total Rewards with Success Profiles"  [S-kf-tr] |
| SM-044 | Workforce analytics and human capital reporting | EY [S-eyp-wa], Korn Ferry [S-kf-os], Oliver Wyman [S-ow-pt] | not stated in retrieved sources |
| SM-045 | Diversity and inclusion strategy | BCG [S-bcg-cap-wf], Korn Ferry [S-kf-bt] | not stated in retrieved sources |
| SM-046 | Career transition and outplacement | Korn Ferry [S-kf-bt] | not stated in retrieved sources |
| SM-047 | Work design and the split of work between people and AI | BCG [S-bcg-ps], Mercer [S-mer-wot], Deloitte [S-del-hc], Accenture [S-acn-tal] | not stated in retrieved sources |

### 4.5 Operations excellence (`OPS`, 7 offerings)

| Id | Offering | Firms that publish it (source) | What the client receives, as the firm states it |
|---|---|---|---|
| SM-048 | Operational excellence and continuous improvement | BCG [S-bcg-ops], YCP [S-ycp-ops], Falconi [S-fal-oqf], Arthur D. Little [S-adl-ops], Roland Berger [S-rb-ops] | not stated in retrieved sources |
| SM-049 | Process diagnostic, redesign and automation | Falconi [S-fal-proc], YCP [S-ycp-ops], Bain [S-bain-cap], Arthur D. Little [S-adl-ops], Capgemini [S-cap-ibo] | Falconi: "Diagnóstico de Processos", "Redesenho de Processos", "Automação de Processos"  [S-fal-proc] |
| SM-050 | Manufacturing excellence and production footprint | Bain [S-bain-ops], BCG [S-bcg-ops], L.E.K. [S-lek-ops], EY [S-eyp-sco], Arthur D. Little [S-adl-ops], ABeam [S-abeam-cap], YCP [S-ycp-ops] | not stated in retrieved sources |
| SM-051 | Service operations | Bain [S-bain-ops], BCG [S-bcg-ops] | not stated in retrieved sources |
| SM-052 | Maintenance, reliability and asset management | YCP [S-ycp-ops], Arthur D. Little [S-adl-ops], EY [S-eyp-sco], Falconi [S-falconi-cap] | not stated in retrieved sources |
| SM-053 | Capital projects excellence | Bain [S-bain-ops], BCG [S-bcg-ops], L.E.K. [S-lek-mcp], Falconi [S-falconi-cap], Arthur D. Little [S-adl-cap] | not stated in retrieved sources |
| SM-054 | Product development and R&D excellence | Bain [S-bain-ops], Kearney [S-kea-cap], Arthur D. Little [S-adl-cap], EY [S-eyp-sco], ABeam [S-abeam-cap] | not stated in retrieved sources |

### 4.6 Supply chain and procurement (`SCP`, 10 offerings)

| Id | Offering | Firms that publish it (source) | What the client receives, as the firm states it |
|---|---|---|---|
| SM-055 | Supply chain strategy and network design | Bain [S-bain-ops], BCG [S-bcg-ops], L.E.K. [S-lek-ops], Accenture [S-acn-sc], EY [S-eyp-sco], Wipro [S-wipro-sco], Deloitte [S-del-scn], NRI [S-nri-bm], ABeam [S-abeam-scm], YCP [S-ycp-scs], Kearney [S-kea-ops], Gartner [S-gar-sc] | Kearney: "cross-functional transformations that look at the end-to-end supply chain in an integrated way"  [S-kea-ops] |
| SM-056 | Supply chain planning (demand, supply, inventory) | L.E.K. [S-lek-ops], Accenture [S-acn-sc], YCP [S-ycp-ops], EY [S-eyp-sco], Kearney [S-kea-ops] | not stated in retrieved sources |
| SM-057 | Logistics, distribution and fulfilment | L.E.K. [S-lek-ops], EY [S-eyp-sco], Accenture [S-acn-sc] | not stated in retrieved sources |
| SM-058 | Procurement function and operating model | Bain [S-bain-proc], BCG [S-bcg-ops], Kearney [S-kea-proc], L.E.K. [S-lek-proc], EY [S-eyp-sco], Arthur D. Little [S-adl-proc], Falconi [S-fal-comp], YCP [S-ycp-scs] | Kearney: "The listen, shape, deliver framework: how to succeed in the first 100 days as a CPO"  [S-kea-proc] |
| SM-059 | Strategic sourcing and category management | Kearney [S-kea-proc], L.E.K. [S-lek-proc], Falconi [S-fal-comp], YCP [S-ycp-scs], Bain [S-bain-proc], Arthur D. Little [S-adl-proc] | not stated in retrieved sources |
| SM-060 | Spend analysis and procurement diagnostics | Bain [S-bain-proc], Kearney [S-kea-proc], L.E.K. [S-lek-proc], YCP [S-ycp-scs], BCG [S-bcg-ops] | Kearney: "Our benchmarking surveys offer a unique and powerful glimpse into the best practices in supply management"  [S-kea-proc] |
| SM-061 | Supplier relationship and performance management | Kearney [S-kea-proc], Falconi [S-fal-comp] | not stated in retrieved sources |
| SM-062 | Contract analysis and procurement governance | Bain [S-bain-proc], Falconi [S-fal-comp], Gartner [S-gar-cap] | not stated in retrieved sources |
| SM-063 | Supply risk and resilience | Arthur D. Little [S-adl-proc], Accenture [S-acn-sc] | not stated in retrieved sources |
| SM-064 | Sustainable supply chain and procurement | Arthur D. Little [S-adl-proc], Bain [S-bain-ops], BCG [S-bcg-ops], Deloitte [S-del-sus] | not stated in retrieved sources |

### 4.7 Programme, portfolio and project offices; delivery assurance (`PMO`, 5 offerings)

| Id | Offering | Firms that publish it (source) | What the client receives, as the firm states it |
|---|---|---|---|
| SM-065 | Programme and project management office | YCP [S-ycp-pmo], Bain [S-bain-chg], BCG [S-bcg-bt], Arthur D. Little [S-adl-chg], Falconi [S-fal-oqf] | YCP: "milestone tracking, cross-functional coordination, and delivery oversight"; "governance frameworks, reporting structures, and execution management support"  [S-ycp-pmo] |
| SM-066 | Transformation or value realisation office with benefit tracking | Strategy& [S-sand-vrms], BCG [S-bcg-bt], Bain [S-bain-chg], Kearney [S-kea-tra], Oliver Wyman [S-ow-pt] | Strategy&: "opportunity sizing, benefit tracking, risk management, and ownership handover"  [S-sand-vrms] |
| SM-067 | Delivery and impact assurance of a programme in flight | BCG [S-bcg-bt], YCP [S-ycp-pmo] | not stated in retrieved sources |
| SM-068 | Outcome-linked commercial and delivery models | Strategy& [S-sand-vrms], Gartner [S-gar-gov] | Strategy&: "flexible, milestone-based, self-funding, or shared-risk models"  [S-sand-vrms] |
| SM-069 | Chief transformation officer advisory and interim programme leadership | Bain [S-bain-tra], Roland Berger [S-rb-im] | not stated in retrieved sources |

### 4.8 Sustainability, ESG and climate strategy (`SUS`, 10 offerings)

| Id | Offering | Firms that publish it (source) | What the client receives, as the firm states it |
|---|---|---|---|
| SM-070 | Sustainability and ESG strategy with a roadmap | Bain [S-bain-sus], BCG [S-bcg-ccs], L.E.K. [S-lek-sus], Strategy& [S-sand-sus], Kearney [S-kea-sus], Arthur D. Little [S-adl-sus], Accenture [S-acn-sus], EY-Parthenon [S-eyp-cap], KPMG [S-kpmg-sus], Deloitte [S-del-sus], Simon-Kucher [S-sk-cap], NRI [S-nri-sus], ABeam [S-abeam-cap], YCP [S-ycp-sus], Capgemini [S-cap-sb], Roland Berger [S-rb-sus], NTT DATA [S-ntt-sus], Korn Ferry [S-kf-bt], Falconi [S-fal-oqf] | Accenture: "Define the sustainability ambition and roadmap for your organization"  [S-acn-sus] |
| SM-071 | Decarbonisation and net-zero pathway | BCG [S-bcg-ccs], L.E.K. [S-lek-sus], Arthur D. Little [S-adl-sus], Accenture [S-acn-sus], NRI [S-nri-sus], Capgemini Invent [S-cap-inv-soc], Deloitte [S-del-sus] | not stated in retrieved sources |
| SM-072 | Sustainability reporting and governance | KPMG [S-kpmg-sus], Deloitte [S-del-sus], YCP [S-ycp-sus], ABeam [S-abeam-cap], Arthur D. Little [S-adl-sus] | not stated in retrieved sources |
| SM-073 | Climate risk, adaptation and resilience | Bain [S-bain-sus], BCG [S-bcg-ccs], Arthur D. Little [S-adl-sus], Deloitte [S-del-sus] | not stated in retrieved sources |
| SM-074 | Circular economy | Bain [S-bain-sus], Arthur D. Little [S-adl-sus], NRI [S-nri-sus], BCG [S-bcg-ccs] | not stated in retrieved sources |
| SM-075 | Sustainable finance and investing | BCG [S-bcg-ccs], NRI [S-nri-sus], Deloitte [S-del-sus], Mercer [S-mer-cap] | not stated in retrieved sources |
| SM-076 | Carbon accounting and footprint measurement | BCG [S-bcg-ccs] | not stated in retrieved sources (a named solution, "CO2 AI", is listed without a description) |
| SM-077 | Carbon credits and offsets | Arthur D. Little [S-adl-sus] | not stated in retrieved sources |
| SM-078 | Nature and biodiversity | BCG [S-bcg-ccs], KPMG [S-kpmg-sus] | not stated in retrieved sources |
| SM-079 | Sustainability-driven growth and environmental claims | BCG [S-bcg-ccs], L.E.K. [S-lek-sus], Accenture [S-acn-sus] | not stated in retrieved sources |

### 4.9 Pricing and commercial strategy (`PRC`, 11 offerings)

| Id | Offering | Firms that publish it (source) | What the client receives, as the firm states it |
|---|---|---|---|
| SM-080 | Pricing strategy | Simon-Kucher [S-sk-psrm], BCG [S-bcg-prm], Bain [S-bain-csm], L.E.K. [S-lek-pri] | Simon-Kucher: "Value-based pricing", "capturing the true value your product delivers"  [S-sk-psrm] |
| SM-081 | Dynamic pricing | Simon-Kucher [S-sk-psrm] | not stated in retrieved sources |
| SM-082 | Monetisation strategy and recurring revenue models | Simon-Kucher [S-sk-mon], L.E.K. [S-lek-cap] | Simon-Kucher lists the models: direct sales, subscription, freemium, advertising, affiliate, licensing and royalties, transaction fees, data monetisation, partnerships, service monetisation  [S-sk-mon] |
| SM-083 | Revenue management | Simon-Kucher [S-sk-psrm], BCG [S-bcg-prm] | not stated in retrieved sources |
| SM-084 | Sector pricing and market access | L.E.K. [S-lek-cap] | not stated in retrieved sources |
| SM-085 | Commercial and sales excellence | Simon-Kucher [S-sk-se], L.E.K. [S-lek-cap], Oliver Wyman [S-ow-pt], Korn Ferry [S-kf-os], Bain [S-bain-csm], Falconi [S-falconi-cap] | not stated in retrieved sources |
| SM-086 | Go-to-market strategy | Simon-Kucher [S-sk-cpm], L.E.K. [S-lek-cap], Bain [S-bain-csm] | not stated in retrieved sources |
| SM-087 | Customer segmentation and value proposition | Simon-Kucher [S-sk-cpm], L.E.K. [S-lek-cap], Bain [S-bain-csm], Oliver Wyman [S-ow-cig], BCG [S-bcg-cap-wf] | not stated in retrieved sources |
| SM-088 | Product portfolio management | Simon-Kucher [S-sk-cpm], Bain [S-bain-csm] | not stated in retrieved sources |
| SM-089 | Sales negotiation and key account management | Simon-Kucher [S-sk-se] | not stated in retrieved sources |
| SM-090 | Pricing tools and enablement | BCG [S-bcg-prm], Simon-Kucher [S-sk-se] | not stated in retrieved sources |

### 4.10 Mergers, integration and separation (management side) (`PMI`, 9 offerings)

| Id | Offering | Firms that publish it (source) | What the client receives, as the firm states it |
|---|---|---|---|
| SM-091 | M&A strategy and deal origination | Bain [S-bain-ma], Oliver Wyman [S-ow-ma], BCG [S-bcg-ma], Deloitte [S-del-ma], NRI [S-nri-ms], YCP [S-ycp-ms] | Deloitte: "Stage 1: Assess opportunities and accelerate growth"  [S-del-ma] |
| SM-092 | Commercial, operational and technical due diligence | Bain [S-bain-ma], Oliver Wyman [S-ow-ma], L.E.K. [S-lek-cap], BCG [S-bcg-ma], EY-Parthenon [S-eyp-cap], Simon-Kucher [S-sk-cap] | not stated in retrieved sources |
| SM-093 | Post-merger integration and the integration management office | Bain [S-bain-ma], BCG [S-bcg-ma], Oliver Wyman [S-ow-ma], L.E.K. [S-lek-pmi], EY-Parthenon [S-eyp-mai], Kearney [S-kea-tra], NRI [S-nri-bm], KPMG [S-kpmg-str], Deloitte [S-del-ma], Mercer [S-mer-cap] | L.E.K.: "post-merger integration 'tool kit' and industry-specific functional integration playbooks"  [S-lek-pmi]; BCG: "a three-phase approach built upon 12 imperatives for success"  [S-bcg-ma] |
| SM-094 | Synergy identification and tracking | L.E.K. [S-lek-pmi], EY-Parthenon [S-eyp-mai] | L.E.K.: "robust tracking tools to assess deal synergies"  [S-lek-pmi] |
| SM-095 | Day-one readiness | EY-Parthenon [S-eyp-mai] | not stated in retrieved sources |
| SM-096 | Carve-outs, divestitures and separations | Bain [S-bain-ma], BCG [S-bcg-ma], Oliver Wyman [S-ow-ma], L.E.K. [S-lek-cap], EY-Parthenon [S-eyp-cap], KPMG [S-kpmg-str] | not stated in retrieved sources |
| SM-097 | Joint ventures and alliances | Bain [S-bain-ma], BCG [S-bcg-ma], Oliver Wyman [S-ow-ma], L.E.K. [S-lek-cap] | not stated in retrieved sources |
| SM-098 | M&A capability building | Bain [S-bain-ma] | not stated in retrieved sources |
| SM-099 | Talent and culture integration | EY-Parthenon [S-eyp-mai], L.E.K. [S-lek-pmi] | L.E.K.: "develop an effective combined organization while retaining key talent"  [S-lek-pmi] |

### 4.11 Public-sector advisory (`PUB`, 10 offerings)

| Id | Offering | Firms that publish it (source) | What the client receives, as the firm states it |
|---|---|---|---|
| SM-100 | Public-sector strategy and performance | Roland Berger [S-rb-pub], Kearney [S-kea-pub], Accenture [S-acn-pub], EY [S-eyp-gov], Deloitte [S-del-gps], Falconi [S-fal-pub], BCG [S-bcg-pub], Arthur D. Little [S-adl-cap], YCP [S-ycp-cap], KPMG [S-kpmg-cap], NRI [S-nri-cap], ABeam [S-abeam-cap] | Roland Berger: "Meeting public needs from analysis to implementation"  [S-rb-pub] |
| SM-101 | Economic development | BCG [S-bcg-pub] | not stated in retrieved sources |
| SM-102 | Digital government and citizen service design | BCG [S-bcg-pub], Accenture [S-acn-pub], EY [S-eyp-gov] | Accenture: "Design services for people, not agencies"  [S-acn-pub] |
| SM-103 | Public workforce capability | EY [S-eyp-gov], Accenture [S-acn-pub] | not stated in retrieved sources |
| SM-104 | Public financial management | EY [S-eyp-gov], Accenture [S-acn-pub] | not stated in retrieved sources |
| SM-105 | Policy and advocacy | Dalberg [S-dal-adv], Kearney [S-kea-cap] | not stated in retrieved sources |
| SM-106 | Monitoring, evaluation and learning | Dalberg [S-dal-adv] | not stated in retrieved sources |
| SM-107 | Government contract vehicles and tender participation | Gartner [S-gar-gov] | Gartner names contract vehicles, among them "Deliverables-Based Information Technology Services (DBITS)"  [S-gar-gov] |
| SM-108 | Social impact and development advisory | Dalberg [S-dal-adv], BCG [S-bcg-cap-wf], Capgemini Invent [S-cap-inv-soc] | not stated in retrieved sources |
| SM-109 | Defence, security and space | BCG [S-bcg-pub] | not stated in retrieved sources |

### 4.12 Research, benchmarking and executive advisory (`ADV`, 5 offerings)

| Id | Offering | Firms that publish it (source) | What the client receives, as the firm states it |
|---|---|---|---|
| SM-110 | Analyst inquiry and research subscription | Gartner [S-gar-cap] | Gartner: decisions "grounded in objective research and real-world practitioner experience"  [S-gar-cap] |
| SM-111 | Benchmarking against peers | Gartner [S-gar-sc], BCG [S-bcg-ops], Kearney [S-kea-proc], Mercer [S-mer-cap] | not stated in retrieved sources |
| SM-112 | Executive partner and peer advisory | Gartner [S-gar-cap] | not stated in retrieved sources |
| SM-113 | Published foresight and thought leadership | Roland Berger [S-rb-cap], Kearney [S-kea-cap], Capgemini Invent [S-cap-ml], Dalberg [S-dalberg-cap] | not stated in retrieved sources |
| SM-114 | Vendor and technology selection research | Gartner [S-gar-cap] | not stated in retrieved sources |

### 4.13 Who does the work, the steps, the inputs and the controls

The retrieved service pages name offerings. Very few state staffing, steps, inputs or controls for
one offering, so these four columns are given once per subject, with the source of each statement.

**Roles and seniority.** One firm in this set publishes its ladder with a description of each
level:

| Level (Roland Berger) | What the page says the level does | Source |
|---|---|---|
| Consulting/Business Analyst | "take on individual project tasks" | S-rb-car |
| Junior Consultant, Consultant | "conduct market research, interviews and client workshops", analyse findings and prepare presentations | S-rb-car |
| Senior Consultant | "responsible for several project modules or smaller projects" | S-rb-car |
| Project Manager | "manage an entire project, with responsibility for the budget, team and success" | S-rb-car |
| Principal | brings in new business; "operational management" of the largest projects; mentors | S-rb-car |
| Partner | named as the top stage; the text after the heading was not extracted | S-rb-car |

Other statements read today: Capgemini Invent names example roles "Change Management Consultant",
"User Researcher", "Data Analyst" and three entry bands (early career, experienced, executives)
[S-cap-car]; Bain lists work areas, not levels ("Management Consulting", "Analytics, Data, &
Research", "Product Management & Innovation" and others) [S-bain-car]; Arthur D. Little describes
consultant traits, not levels [S-adl-car]. Level ladders of the other firms: not stated in
retrieved sources (the BCG careers page returned 404, `S-bcg-car`).

The pattern the one published ladder shows is a pyramid of four functions: analysis (analyst,
consultant), module ownership (senior consultant), engagement management (project manager) and
client ownership with quality responsibility (principal, partner). Section 6 maps those four
functions to agent classes instead of copying titles.

**Engagement steps.** Per-firm statements read today:

| Firm | Steps as stated | Source |
|---|---|---|
| Accenture (change) | "Develop a value-led, adaptable change strategy" → "Engage people and personalize change" → "Activate change and new ways of working" → "Measure business outcomes, adjust and iterate" | S-acn-chg |
| Deloitte (M&A) | "Stage 1: Assess opportunities and accelerate growth" → "Stage 2: Prepare for the transaction" → "Stage 3: Set up for success from transaction close" → a fourth stage whose title was cut in extraction | S-del-ma |
| Korn Ferry (rewards) | "Define" → "Structure" → "Reward" | S-kf-tr |
| Falconi (goal deployment) | maturity diagnostic → mapping of context, strategy and culture → KPI architecture → ideation and co-creation sessions | S-fal-desd |
| Falconi (process) | "Diagnóstico de Processos" → "Redesenho de Processos" → "Automação de Processos" | S-fal-proc |
| L.E.K. (performance) | evidence base built with the client → improvement opportunities → "a delivery plan with implementation support" | S-lek-perf |
| Strategy& (value realisation) | "Opportunity identification and sizing" → value governance → "AI-enabled value tracking" → ownership handover | S-sand-vrms |
| BCG (people) | "Anticipate" → "Attract" → "Develop" → "Engage" | S-bcg-ps |
| BCG (integration) | "a three-phase approach built upon 12 imperatives"; the phases are not named on the page | S-bcg-ma |

Neutral structure: ISO 20700:2017 "provides guidelines for the effective delivery of management
consultancy services" [S-iso-20700]. Only the abstract was read; the standard's text is paid and
was not opened, so its clause structure is not stated here. For projects, ISO 21502 "gives
guidelines for project management" for any delivery approach and "does not provide guidance on the
management of programmes or portfolios" [S-iso-21502]; PMI lists separate standards for programme
management, portfolio management and earned value management [S-pmi-std].

**Inputs.** Stated on pages: a client's cost data treated "as a portfolio of investments"
[S-lek-perf]; spend data for classification (Bain names tools "Spend Classifier", "Contract
Analyzer", "Cash Finder", "Category Navigator") [S-bain-proc]; job and pay data for a job
architecture "underpinned with job evaluation and skills" [S-mer-ja]; benchmark surveys
[S-kea-proc]. Inputs for the other offerings: not stated in retrieved sources.

**Quality and risk controls.** Stated on pages: "Philosophy of evidence over opinion … the correct
solution is deduced from the data" [S-lek-perf]; "Free from vendor incentives" [S-gar-cap];
governance structures that tie "program execution, stakeholder accountability, and measurable
outcomes" [S-sand-vrms]; a "proprietary risk dialogue to remove roadblocks" [S-bain-chg];
"reinforce accountability" and "establish clear ownership of results" [S-bcg-bt]. Internal review
practices (partner review, independence and conflict checks, document retention): not stated in
retrieved sources. The MCA "Consulting Excellence" page was retrieved but its principles were not
extracted [S-mca]; the ICMCI page returned 404 [S-cmc]. Section 6 therefore derives its controls
from Foundry's own rules, and says so, instead of attributing a review practice to a firm.

**Reference frameworks retrieved for structure** (each read at abstract or landing-page level
only): APQC Process Classification Framework [S-apqc]; GHG Protocol Corporate Standard, which
"provides requirements and guidance for companies and other organizations preparing a
corporate-level GHG emissions inventory" [S-ghg]; GRI Standards in three series (Universal, Sector,
Topic) [S-gri]; IFRS Sustainability Standards navigator [S-ifrs-s]; ISO 30414:2018 with eleven
human capital reporting areas [S-iso-30414]; ISO 56002:2019 guidance for an innovation management
system [S-iso-56002]; CIPD Profession Map [S-cipd]. ISO 20400, CIPS and PeopleCert pages were not
retrieved.

---

## 5. Mapping to Foundry

### 5.1 What Foundry holds today for this slice

Read from the tree at `0c23f71`:

| Plugin | Assets that touch this slice |
|---|---|
| `foundry-business` | agents `decision-steward`, `evidence-grader`, `fleet-architect`; skills `review-decisions`, `grade-evidence`, `design-role-fleet`, `audit-agent-fleet`; checks `scripts/review-due.mjs`, `scripts/fleet-lint.mjs`; hook `action-ledger.mjs` |
| `foundry-pmo` | ten agents (among them `roadmap-planner`, `risk-manager`, `delivery-reporter`, `flow-analyst`, `requirements-analyst`); twelve skills (`roadmap`, `risk-review`, `status-report`, `forecast-delivery`, `write-requirements` and others) |
| `foundry-economics` | `business-case-analyst`, `cost-engineer`, `finops-analyst`, `funding-analyst`; `business-plan`, `tco-model`, `budget-tracking`, `estimate-project` |
| `foundry-growth` | `positioning-strategist`, `launch-strategist`, `collaborator-scout`, `fundraising-strategist`; hook `guard-claims.mjs` |
| `foundry-research` | `domain-researcher`, `evidence-verifier`, `tech-scout`; `research-domain`, `evaluate-technology` |

Planned and read: M24 (sales, with pricing through REQ-K410B-010), M25 (competitor register), M27
(support), M28 (`foundry-people`), M29 (`foundry-procurement`), M30 (contracts), M31 (product),
M32 (strategy and OKRs in `foundry-business`), M33 (business operations, home decided there), M61
(ESG and integrity packs), M76, M78 and M79 (flows F22–F41), M106 (organisation profile and metric
registry).

### 5.2 One verdict per offering

| Id | Line | Offering | Verdict | Asset, milestone or requirement | Note |
|---|---|---|---|---|---|
| SM-001 | STR | Corporate (enterprise) strategy | **GAP** | REQ-CONS-STRAT-021 | decision-steward makes a decision reviewable but no asset frames the options |
| SM-002 | STR | Business-unit (single project or product) strategy | **GAP** | REQ-CONS-STRAT-021 | same case type, scoped to one project |
| SM-003 | STR | Growth strategy | **GAP** | REQ-CONS-STRAT-021 | the execution half exists in foundry-growth (position-project, plan-launch, build-audience) |
| SM-004 | STR | Market entry and international expansion | **GAP** | REQ-CONS-STRAT-023 | ROADMAP section 6 row 2 covers the compliance consequences only (M15) |
| SM-005 | STR | Scenario planning, foresight and geopolitical analysis | **GAP** | REQ-CONS-STRAT-024 | neighbours REQ-K410B-004 (pre-mortem and assumption register, M32) |
| SM-006 | STR | Strategic planning cycle and goal deployment | **PLANNED** | M32 | okr-lint plus the objective cascade and cadence of REQ-K410B-007 |
| SM-007 | STR | Innovation strategy and new business building | **GAP** | REQ-CONS-STRAT-025 | structure reference: ISO 56002  [S-iso-56002] |
| SM-008 | STR | Business model reinvention | **GAP** | REQ-CONS-STRAT-021 | business-plan models the money, not the model choice |
| SM-009 | STR | Competitive analysis | **PLANNED** | M25 | REQ-K410B-021 competitor evidence register (owner plugin open, Q79) |
| SM-010 | STR | Regulatory strategy | **GAP** | REQ-CONS-STRAT-023 | regulatory burden is an input from foundry-legal; never a legal opinion |
| SM-011 | STR | Tender management and bid strategy | **PLANNED** | M24 | REQ-K410B-011 tender answers bound to evidence |
| SM-012 | STR | AI strategy (where AI creates value) | **GAP** | REQ-CONS-STRAT-021 | overlaps the technology slice; foundry-ai agent-architect decides whether an agent is warranted |
| SM-013 | STR | Family business strategy | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale |
| SM-014 | STR | Value creation plan (investor-led) | **EXISTS** | `plugins/foundry-economics/skills/business-plan/SKILL.md` | P&L, cash flow, unit economics and the switching value; valuation itself is excluded by that skill |
| SM-015 | TRF | Enterprise transformation programme | **GAP** | REQ-CONS-STRAT-027 | roadmap and plan.v1 exist; the benefit side does not |
| SM-016 | TRF | Cost transformation and zero-based redesign | **GAP** | REQ-CONS-STRAT-029 | finops-analyst covers cloud waste; spend aggregation is REQ-K410B-033 (M29) |
| SM-017 | TRF | Performance improvement and performance management system | **PLANNED** | M32 | OKR lint and cadence; metric registry in M106 |
| SM-018 | TRF | Turnaround, restructuring and interim management | **OUT OF REACH** | - | an interim manager holds an office in a company and restructuring is insolvency-adjacent professional advice; an agent can hold neither role |
| SM-019 | TRF | AI value realisation | **GAP** | REQ-CONS-STRAT-027 | cost side exists (ai-spend-report); the benefit side is the register |
| SM-020 | TRF | Agile enterprise and ways of working | **EXISTS** | `plugins/foundry-pmo/agents/scrum-facilitator.md` | with run-sprint and run-retrospective |
| SM-021 | ORG | Organisation design and target operating model | **EXISTS** | `plugins/foundry-business/skills/design-role-fleet/SKILL.md` | for the organisation a personal project has: one person, collaborators and an agent fleet |
| SM-022 | ORG | Governance and decision rights | **GAP** | REQ-CONS-STRAT-030 | decision-steward reviews decisions; nothing records who may take which |
| SM-023 | ORG | Capability, role and job architecture | **GAP** | REQ-CONS-STRAT-031 | agent roles exist (fleet-lint); the human skills side does not |
| SM-024 | ORG | Organisational effectiveness diagnostic | **EXISTS** | `plugins/foundry-business/skills/audit-agent-fleet/SKILL.md` | measured drift of the agent organisation; flow-analyst measures the delivery system |
| SM-025 | ORG | Leadership team effectiveness, board and CEO services | **OUT OF REACH** | - | facilitating a group of people and advising a board need presence in the room; the written half is REQ-K410B-003 (M32) |
| SM-026 | ORG | Shared services, global business services and capability centres | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale |
| SM-027 | PPL | HR strategy and HR function transformation | **PLANNED** | M28 | foundry-people is the department's home |
| SM-028 | PPL | Strategic workforce planning | **GAP** | REQ-CONS-STRAT-031 | roadmap-planner sequences by capacity but keeps no skills record |
| SM-029 | PPL | Talent strategy and skills-based talent practices | **GAP** | REQ-CONS-STRAT-031 | same register |
| SM-030 | PPL | Talent acquisition, executive search and recruitment outsourcing | **EXISTS** | `plugins/foundry-growth/skills/find-collaborators/SKILL.md` | finding a co-founder, co-maintainer or contractor; running a search firm is not in reach |
| SM-031 | PPL | Leadership assessment and succession planning | **OUT OF REACH** | - | assessing a person needs validated instruments, consent and employment-law review (M28 flags candidate ranking as high-risk); succession appears only as a bus-factor risk.v1 |
| SM-032 | PPL | Leadership development and executive coaching | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale |
| SM-033 | PPL | Learning and capability building | **GAP** | REQ-CONS-STRAT-032 | a learning plan bound to the skills register |
| SM-034 | PPL | Culture change | **OUT OF REACH** | - | nothing in a repository observes a workforce's culture; the community analogue is foundry-oss community-manager |
| SM-035 | PPL | Behaviour change | **OUT OF REACH** | - | for people; for agents it is what Foundry's hooks already do |
| SM-036 | PPL | Change management | **PLANNED** | M33 | REQ-K410B-024 change-communication consistency, on top of change-impact.v1 (M15) |
| SM-037 | PPL | Employee experience, engagement and listening | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale; contributor experience is foundry-oss community-manager |
| SM-038 | PPL | Employee communication | **PLANNED** | M33 | REQ-K410B-024 |
| SM-039 | PPL | Total rewards strategy | **PLANNED** | M28 | REQ-K410B-032 pay band register |
| SM-040 | PPL | Executive compensation | **OUT OF REACH** | - | rests on licensed market data and on advice to a remuneration committee |
| SM-041 | PPL | Sales compensation | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale |
| SM-042 | PPL | Pay equity and pay transparency | **PLANNED** | M28 | the job-ad pay information check; the statistical analysis and the legal conclusion stay with professionals |
| SM-043 | PPL | Compensation and benefits benchmarking data | **OUT OF REACH** | - | the data is a licensed survey product; Foundry ships no figure without a dated source |
| SM-044 | PPL | Workforce analytics and human capital reporting | **PLANNED** | M78 | flow F32; ISO 30414 stays a reporting pointer  [S-iso-30414]; per-person monitoring is refused by existing skills |
| SM-045 | PPL | Diversity and inclusion strategy | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale |
| SM-046 | PPL | Career transition and outplacement | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale |
| SM-047 | PPL | Work design and the split of work between people and AI | **EXISTS** | `plugins/foundry-business/agents/fleet-architect.md` | each role derived from work that exists; foundry-ai agent-architect decides agent versus code |
| SM-048 | OPS | Operational excellence and continuous improvement | **PLANNED** | M33 | process and SOP register; runbooks are the SOPs |
| SM-049 | OPS | Process diagnostic, redesign and automation | **GAP** | REQ-CONS-STRAT-033 | structure reference: APQC Process Classification Framework  [S-apqc] |
| SM-050 | OPS | Manufacturing excellence and production footprint | **OUT OF REACH** | - | a plant floor is not observable from a repository; hardware projects belong to the industry-verticals slice |
| SM-051 | OPS | Service operations | **PLANNED** | M27 | SLA clock and the queue staffing model of REQ-K410B-013 |
| SM-052 | OPS | Maintenance, reliability and asset management | **OUT OF REACH** | - | physical assets; the software analogue (dependency and certificate upkeep) is supply-chain-guardian and M44 |
| SM-053 | OPS | Capital projects excellence | **OUT OF REACH** | - | construction sites, contractors and engineering sign-off |
| SM-054 | OPS | Product development and R&D excellence | **EXISTS** | `plugins/foundry-pmo/skills/write-requirements/SKILL.md` | with the foundry-dev and foundry-quality disciplines; M31 adds the product links |
| SM-055 | SCP | Supply chain strategy and network design | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale; a hardware bill of materials belongs to the industry-verticals slice |
| SM-056 | SCP | Supply chain planning (demand, supply, inventory) | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale |
| SM-057 | SCP | Logistics, distribution and fulfilment | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale |
| SM-058 | SCP | Procurement function and operating model | **PLANNED** | M29 | foundry-procurement |
| SM-059 | SCP | Strategic sourcing and category management | **GAP** | REQ-CONS-STRAT-034 | evaluate-technology fixes weights before scoring for technology only |
| SM-060 | SCP | Spend analysis and procurement diagnostics | **PLANNED** | M29 | REQ-K410B-033 spend aggregation |
| SM-061 | SCP | Supplier relationship and performance management | **PLANNED** | M29 | REQ-K410B-033 vendor scorecards |
| SM-062 | SCP | Contract analysis and procurement governance | **PLANNED** | M30 | contract register with the notice sweep; M29 renewal sweep |
| SM-063 | SCP | Supply risk and resilience | **EXISTS** | `plugins/foundry-pmo/agents/risk-manager.md` | risk.v1 has a `vendor` category; software supply chain is supply-chain-guardian |
| SM-064 | SCP | Sustainable supply chain and procurement | **PLANNED** | M76 | flow F25; ISO 20400 is a guidance pointer in M29 (its ISO page returned 403 today) |
| SM-065 | PMO | Programme and project management office | **EXISTS** | `plugins/foundry-pmo/skills/status-report/SKILL.md` | with roadmap, risk-review, groom-backlog and forecast-delivery |
| SM-066 | PMO | Transformation or value realisation office with benefit tracking | **GAP** | REQ-CONS-STRAT-027 | decision-steward measures a decision; no asset ties a milestone to a benefit |
| SM-067 | PMO | Delivery and impact assurance of a programme in flight | **GAP** | REQ-CONS-STRAT-028 | delivery-reporter reports; nobody independent re-derives the status |
| SM-068 | PMO | Outcome-linked commercial and delivery models | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale; contract terms are a boundary item |
| SM-069 | PMO | Chief transformation officer advisory and interim programme leadership | **OUT OF REACH** | - | a human office-holder |
| SM-070 | SUS | Sustainability and ESG strategy with a roadmap | **GAP** | REQ-CONS-STRAT-035 | M61 and M79 cover standards packs that resolve to `undetermined` |
| SM-071 | SUS | Decarbonisation and net-zero pathway | **GAP** | REQ-CONS-STRAT-036 | structure reference: GHG Protocol Corporate Standard  [S-ghg] |
| SM-072 | SUS | Sustainability reporting and governance | **PLANNED** | M79 | flow F41 (register, baseline, data source); assurance of a report is a boundary item |
| SM-073 | SUS | Climate risk, adaptation and resilience | **OUT OF REACH** | - | needs hazard models and site data; a known exposure can still be a risk.v1 row |
| SM-074 | SUS | Circular economy | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale |
| SM-075 | SUS | Sustainable finance and investing | **OUT OF REACH** | - | investment advice is regulated; see the finance slice |
| SM-076 | SUS | Carbon accounting and footprint measurement | **GAP** | REQ-CONS-STRAT-036 | same inventory check |
| SM-077 | SUS | Carbon credits and offsets | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale |
| SM-078 | SUS | Nature and biodiversity | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale |
| SM-079 | SUS | Sustainability-driven growth and environmental claims | **GAP** | REQ-CONS-STRAT-037 | extends the guard-claims hook of foundry-growth with environmental terms as dated data |
| SM-080 | PRC | Pricing strategy | **PLANNED** | M24 | REQ-K410B-010 pricing analysis and versioned price book |
| SM-081 | PRC | Dynamic pricing | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale; a pricing engine is an application built with foundry-dev |
| SM-082 | PRC | Monetisation strategy and recurring revenue models | **GAP** | REQ-CONS-STRAT-038 | business-plan "models a price; it does not set one" |
| SM-083 | PRC | Revenue management | **PLANNED** | M24 | REQ-K410B-008 revenue metrics and forecast backtest |
| SM-084 | PRC | Sector pricing and market access | **OUT OF REACH** | - | pharmaceutical and medical-device market access is a regulated negotiation; see the industry-verticals slice |
| SM-085 | PRC | Commercial and sales excellence | **PLANNED** | M24 | sales-pipeline checks and REQ-K410B-009 |
| SM-086 | PRC | Go-to-market strategy | **EXISTS** | `plugins/foundry-growth/skills/plan-launch/SKILL.md` | with position-project |
| SM-087 | PRC | Customer segmentation and value proposition | **EXISTS** | `plugins/foundry-growth/skills/position-project/SKILL.md` | the real user against the imagined one; user research is REQ-K410B-022 (M31) |
| SM-088 | PRC | Product portfolio management | **GAP** | REQ-CONS-STRAT-026 | at personal scale the portfolio is the owner's set of projects |
| SM-089 | PRC | Sales negotiation and key account management | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale |
| SM-090 | PRC | Pricing tools and enablement | **PLANNED** | M24 | the price book as data |
| SM-091 | PMI | M&A strategy and deal origination | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale |
| SM-092 | PMI | Commercial, operational and technical due diligence | **EXISTS** | `plugins/foundry-core/workflows/audit-sweep.js` | a codebase audit with adversarial verification; licence-audit covers IP; financial due diligence belongs to the finance slice |
| SM-093 | PMI | Post-merger integration and the integration management office | **GAP** | REQ-CONS-STRAT-039 | at personal scale: merging two projects, taking over maintenance, absorbing a fork |
| SM-094 | PMI | Synergy identification and tracking | **GAP** | REQ-CONS-STRAT-027 | a synergy is a benefit row |
| SM-095 | PMI | Day-one readiness | **GAP** | REQ-CONS-STRAT-039 | the readiness checklist |
| SM-096 | PMI | Carve-outs, divestitures and separations | **GAP** | REQ-CONS-STRAT-039 | code-level extraction exists (decompose-service); project-level separation does not |
| SM-097 | PMI | Joint ventures and alliances | **EXISTS** | `plugins/foundry-growth/agents/collaborator-scout.md` | ownership, licensing, credit, decision rights and exit agreed before the work starts |
| SM-098 | PMI | M&A capability building | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale |
| SM-099 | PMI | Talent and culture integration | **GAP** | REQ-CONS-STRAT-039 | contributor and maintainer hand-over |
| SM-100 | PUB | Public-sector strategy and performance | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale: the client is a government |
| SM-101 | PUB | Economic development | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale |
| SM-102 | PUB | Digital government and citizen service design | **EXISTS** | `profiles/pa-italia.json` | a civic-technology project runs on that profile with the accessibility and privacy assets |
| SM-103 | PUB | Public workforce capability | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale |
| SM-104 | PUB | Public financial management | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale; the applicant side of public money is funding-analyst |
| SM-105 | PUB | Policy and advocacy | **GAP** | REQ-CONS-STRAT-040 | the evidence base is research-domain; advocacy itself is a person's act |
| SM-106 | PUB | Monitoring, evaluation and learning | **GAP** | REQ-CONS-STRAT-027 | baseline, indicator, measurement and review are the benefit register's fields |
| SM-107 | PUB | Government contract vehicles and tender participation | **PLANNED** | M24 | REQ-K410B-011 |
| SM-108 | PUB | Social impact and development advisory | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale |
| SM-109 | PUB | Defence, security and space | **GAP** | REQ-CONS-STRAT-009 | recorded as outside personal-project scale |
| SM-110 | ADV | Analyst inquiry and research subscription | **EXISTS** | `plugins/foundry-research/skills/research-domain/SKILL.md` | with evidence-verifier for a single load-bearing claim |
| SM-111 | ADV | Benchmarking against peers | **OUT OF REACH** | - | peer data is a proprietary product; a benchmark the user supplies is graded by grade-evidence and bound by REQ-CONS-STRAT-003 |
| SM-112 | ADV | Executive partner and peer advisory | **PLANNED** | M32 | REQ-K410B-003 isolated multi-role deliberation; a human peer is not in reach |
| SM-113 | ADV | Published foresight and thought leadership | **EXISTS** | `plugins/foundry-growth/skills/build-audience/SKILL.md` | publishing mined from work that already happened |
| SM-114 | ADV | Vendor and technology selection research | **EXISTS** | `plugins/foundry-research/skills/evaluate-technology/SKILL.md` | overlaps the technology slice |
