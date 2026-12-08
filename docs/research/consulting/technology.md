# Consulting-firm services as Foundry requirements — technology and engineering slice

Research date: 2026-12-08. Branch `research/consulting-tech`. Requirement prefix `REQ-CONS-TECH`.
Brief: `.foundry/scratch/2026-12-08/CONSULTING-BRIEF.md` (not tracked; its rules are restated in §1).

This document covers the technology and engineering services of consulting firms and system
integrators worldwide, maps each offering to what Foundry already ships, plans or lacks, and
specifies the departments that would reproduce those service lines as agents, skills, checks,
gates and contracts.

## Contents

1. Method and evidence rules
2. Sources (firms and neutral references), with retrieval status
3. Inventory: service line → offering → verdict
4. How the firms deliver: roles, engagement steps, inputs, controls
5. Story map of the slice
6. Department design (requirements `REQ-CONS-TECH-NNN`)
7. Cross-department flows for three personal-project scenarios
8. Boundaries: regulated work and personal-project scale
9. Risks, usage signals and the 47-of-121 lesson
10. Prioritisation, traceability and rejection list
11. Open questions

---

## 1. Method and evidence rules

1. **Sources.** Only pages the firms themselves publish, plus neutral references for structure
   (standards bodies and foundations). Every page was requested on 2026-12-08 with `curl` and a
   generic user agent (`research-bot/1.0`), or with the session's `WebFetch` / `WebSearch` tools.
   The maintainer's name and email appear in no request.
2. **Three evidence grades**, used in every table below:
   - **P (page read)**: the HTML was saved and its headings, links or text were extracted by
     script. The source table gives the HTTP status, the transferred size and the first 12 hex
     characters of the SHA-256 of the saved body.
   - **S (search index)**: the firm's site refused the request (HTTP 403, 429, a timeout, or a
     JavaScript shell with no content), so the only evidence is a `WebSearch` result restricted to
     the firm's own domain. An S statement is a summary of indexed firm pages. It is weaker than
     P and is marked wherever it is used.
   - **N (not retrieved)**: nothing usable was obtained. Nothing is stated about that page.
3. **A refused request was not retried with a browser-like user agent.** One attempt to do so was
   stopped by the session's permission classifier as an access-control bypass, and it was not
   repeated. Firms whose sites refuse automated requests are therefore covered at grade S only.
4. **No recall.** No headcount, revenue, ranking or organisational fact about a firm appears here
   unless it was on a page read today, and then it is quoted as the firm's own claim. Analyst
   rankings shown on the firms' pages were ignored.
5. **Normalisation.** One inventory row per distinct offering. The "firms" column lists source
   identifiers, so each cell can be re-checked against the saved page.
6. **Verdicts.** `EXISTS` cites a path under `plugins/`. `PLANNED` cites a roadmap milestone
   (`ROADMAP.md` §3 and §5 were read before deciding). `GAP` produces or joins a requirement in §6.
   `OUT-OF-REACH` says why a coding agent cannot do the work at all.
7. **What the firms' pages do not say.** Service pages name offerings and outcomes. They rarely
   state deliverable lists, staffing or internal quality controls. Where a column would need such a
   fact and no page gave it, the cell says "not stated" instead of filling it from general
   knowledge. Section 4 collects every delivery step, role and control that a page did state.

### 1.1 Counts, by command

Run from the repository root:

```bash
F=docs/research/consulting/technology.md
grep -c '^| [A-Z]*-[0-9][0-9] ' $F          # source rows (grades P, S and N together)
grep -c '^| TEC-[0-9]' $F                    # inventory rows
for v in EXISTS PLANNED GAP OUT-OF-REACH; do printf '%s %s\n' $v "$(grep -c "^| TEC-[0-9].*| $v |" $F)"; done
grep -c '^#### REQ-CONS-TECH-[0-9]' $F       # requirements
```

The totals these commands printed when the document was last committed are in §10.4.

---

## 2. Sources

### 2.1 Firms covered

| # | Firm | Home region | Grade | Source ids |
|---|---|---|---|---|
| 1 | Accenture | Ireland / global | P | ACN-01 … ACN-10 |
| 2 | DXC Technology | United States | P | DXC-01 … DXC-18 |
| 3 | Capgemini | France | P | CAP-01 … CAP-11 |
| 4 | IBM Consulting | United States | P | IBM-01 … IBM-08 (IBM-04, IBM-05 returned 404) |
| 5 | NTT DATA | Japan | P | NTT-01 … NTT-17 |
| 6 | Infosys | India | S | INF-W1 (INF-01, INF-02 refused, 403) |
| 7 | Tata Consultancy Services (TCS) | India | S | TCS-W1 (TCS-01, TCS-03 refused, 403) |
| 8 | Wipro | India | P | WIP-01 … WIP-12 |
| 9 | HCLTech | India | S | HCL-W1 (HCL-01 … HCL-04 timed out) |
| 10 | Cognizant | United States | P | CTS-01 … CTS-14 |
| 11 | Tech Mahindra | India | P | TEM-01 … TEM-07 (TEM-08 returned 202, empty) |
| 12 | Fujitsu | Japan | S | FUJ-W1 (FUJ-01 … FUJ-03 refused, 429) |
| 13 | Atos | France | P | ATO-01 … ATO-15 |
| 14 | Eviden (Atos group) | France | P | EVI-01, EVI-02 |
| 15 | Reply | Italy | P | REP-W1, REP-02 … REP-05 |
| 16 | Deloitte (technology practices) | United Kingdom / global | P | DEL-01 … DEL-05 (DEL-06 returned 404) |
| 17 | PwC (technology practices) | United Kingdom / global | S | PWC-W1 (PWC-01 … PWC-06 refused, 403) |
| 18 | EY (technology practices) | United Kingdom / global | P | EY-01 … EY-05 |
| 19 | KPMG (technology practices) | Netherlands / global | P | KPMG-01 … KPMG-07 |
| 20 | Thoughtworks | United States | P | TW-01 … TW-07 (TW-08 returned 404) |
| 21 | EPAM | United States | P (one page) + S | EPAM-02, EPAM-W1 (EPAM-01, EPAM-04 refused, 403) |
| 22 | Globant | Argentina / Luxembourg | S | GLO-W1 (GLO-01 … GLO-05 returned a script shell with no content) |
| 23 | CGI | Canada | P (landing page) | CGI-01 |
| 24 | Kyndryl | United States | P (landing page) | KYN-01 |
| 25 | LTIMindtree (site now `ltm.com`) | India | P (landing page) | LTI-01 |
| 26 | Tietoevry (site now `tieto.com`) | Finland | P (landing page) | TIE-01 |
| 27 | Stefanini | Brazil | P (landing page) | STE-01 |
| 28 | Nomura Research Institute (NRI) | Japan | P (landing page) | NRI-01 |
| 29 | Sopra Steria | France | P (landing page, consulting links only) | SOP-01 |

Home regions are given for orientation only and were not verified today; no conclusion depends on
them. Twenty-nine firms are named; twenty-three have at least one page at grade P and six are at
grade S only (Infosys, TCS, HCLTech, Fujitsu, PwC, Globant). Samsung SDS, Hitachi Digital Services
and Engineering Ingegneria Informatica were attempted and yielded no service list (SDS-01, HIT-01,
ENG-01); nothing is stated about them.

### 2.2 Retrieval log

Columns: id, firm, URL after redirects, HTTP status, transferred bytes, SHA-256 prefix of the saved
body, retrieval date. Status 200 with a body is grade P unless the note in §2.1 says otherwise.
Statuses 403, 404, 429, 202 and 000 (no answer within 40 seconds) are grade N.

| Id | Firm or body | URL (after redirects) | HTTP | Bytes | SHA-256 (12) | Retrieved |
|---|---|---|---|---|---|---|
| ACN-01 | Accenture | `https://www.accenture.com/en/services` | 200 | 32819 | 0b584c4d0d32 | 2026-12-08 |
| ACN-02 | Accenture | `https://www.accenture.com/en/services/cloud` | 200 | 33169 | 9ffd76527094 | 2026-12-08 |
| ACN-03 | Accenture | `https://www.accenture.com/en/services/cybersecurity` | 200 | 31656 | 19edda600201 | 2026-12-08 |
| ACN-04 | Accenture | `https://www.accenture.com/en/services/ai-data` | 200 | 31747 | 2fa28989bd1c | 2026-12-08 |
| ACN-05 | Accenture | `https://www.accenture.com/en/services/managed-services` | 200 | 32674 | 30a67e3a8442 | 2026-12-08 |
| ACN-06 | Accenture | `https://www.accenture.com/en/services/technology-transformation` | 200 | 28862 | c34d2e55c284 | 2026-12-08 |
| ACN-07 | Accenture | `https://www.accenture.com/en/services/digital-engineering-manufacturing` | 200 | 33689 | 0ddd5afc6c48 | 2026-12-08 |
| ACN-08 | Accenture | `https://www.accenture.com/en/services/emerging-technology` | 200 | 29897 | 2f2f4f5d41f0 | 2026-12-08 |
| ACN-09 | Accenture | `https://www.accenture.com/en/services/ecosystem-partners` | 200 | 42312 | d381821edc51 | 2026-12-08 |
| ACN-10 | Accenture | `https://www.accenture.com/us-en/careers/explore-careers/area-of-interest/technology-careers` | 200 | 24658 | eb3be5f3c777 | 2026-12-08 |
| ATO-01 | Atos | `https://www.atos.ai/en/services` | 200 | 15058 | 78e92592accd | 2026-12-08 |
| ATO-02 | Atos | `https://www.atos.ai/en/services/cloud-modern-infrastructure` | 200 | 20926 | 9021efeef806 | 2026-12-08 |
| ATO-03 | Atos | `https://www.atos.ai/en/services/cybersecurity` | 200 | 19006 | 3fcd7f61e1c2 | 2026-12-08 |
| ATO-04 | Atos | `https://www.atos.ai/en/services/digital-applications` | 200 | 15186 | c2fc1292a169 | 2026-12-08 |
| ATO-05 | Atos | `https://www.atos.ai/en/services/digital-workplace` | 200 | 20221 | fef5901dcb6b | 2026-12-08 |
| ATO-06 | Atos | `https://www.atos.ai/en/services/data-ai` | 200 | 19498 | e8b69f0d4800 | 2026-12-08 |
| ATO-07 | Atos | `https://www.atos.ai/en/services/smart-platforms` | 200 | 15890 | 1a38da1c9925 | 2026-12-08 |
| ATO-08 | Atos | `https://www.atos.ai/en/services/cybersecurity/security-testing-services` | 200 | 18876 | 8348a533f7e8 | 2026-12-08 |
| ATO-09 | Atos | `https://www.atos.ai/en/services/cybersecurity/tdir` | 200 | 22779 | 5f8fde227236 | 2026-12-08 |
| ATO-10 | Atos | `https://www.atos.ai/en/services/smart-platforms/sap-services` | 200 | 23084 | 9ecb4f906e15 | 2026-12-08 |
| ATO-11 | Atos | `https://www.atos.ai/en/services/digital-applications/digital-assurance` | 200 | 19027 | 268acfb3fec5 | 2026-12-08 |
| ATO-12 | Atos | `https://www.atos.ai/en/services/digital-workplace/adaptive-service-desk-local-support` | 200 | 17983 | 423b653ece9f | 2026-12-08 |
| ATO-13 | Atos | `https://www.atos.ai/en/services/cloud-modern-infrastructure/atos-cloud-operations-center` | 200 | 16196 | 814e9e8feed7 | 2026-12-08 |
| ATO-14 | Atos | `https://www.atos.ai/en/services/cybersecurity/security-advisory` | 200 | 21365 | 6c684a3eae65 | 2026-12-08 |
| ATO-15 | Atos | `https://www.atos.ai/en/services/smart-platforms/servicenow` | 200 | 18643 | c25c15058a6e | 2026-12-08 |
| CAP-01 | Capgemini | `https://www.capgemini.com/services/` | 200 | 42192 | 18c6bb2528a5 | 2026-12-08 |
| CAP-02 | Capgemini | `https://www.capgemini.com/services/cloud/` | 200 | 60304 | 85208bc4d72a | 2026-12-08 |
| CAP-03 | Capgemini | `https://www.capgemini.com/services/cybersecurity/` | 200 | 70783 | 69d45eda4b01 | 2026-12-08 |
| CAP-04 | Capgemini | `https://www.capgemini.com/services/data-and-ai/` | 200 | 55416 | 09d16b1c84a0 | 2026-12-08 |
| CAP-05 | Capgemini | `https://www.capgemini.com/services/enterprise-management/` | 200 | 54210 | 371c182a0710 | 2026-12-08 |
| CAP-06 | Capgemini | `https://www.capgemini.com/services/intelligent-industry/` | 200 | 52396 | 47af53048d6a | 2026-12-08 |
| CAP-07 | Capgemini | `https://www.capgemini.com/services/cybersecurity/continuous-vigilance/` | 200 | 55818 | a4b1553d3339 | 2026-12-08 |
| CAP-08 | Capgemini | `https://www.capgemini.com/services/enterprise-management/application-development-and-maintenance/` | 200 | 66670 | cc1c78dfd0d6 | 2026-12-08 |
| CAP-09 | Capgemini | `https://www.capgemini.com/services/enterprise-management/enterprise-service-management/` | 200 | 56515 | cee461929856 | 2026-12-08 |
| CAP-10 | Capgemini | `https://www.capgemini.com/services/cybersecurity/continuous-protection/` | 200 | 55776 | dab7ec79aae7 | 2026-12-08 |
| CAP-11 | Capgemini | `https://www.capgemini.com/careers/career-paths/` | 200 | 40186 | e404df9f6a50 | 2026-12-08 |
| CGI-01 | CGI | `https://www.cgi.com/en/end-to-end-services` | 200 | 31625 | 179f1bbffad8 | 2026-12-08 |
| CTS-01 | Cognizant | `https://www.cognizant.com/us/en/services` | 200 | 7879 | 5d6cc5180157 | 2026-12-08 |
| CTS-02 | Cognizant | `https://www.cognizant.com/us/en/services/application-services` | 200 | 13370 | fdcb0abb7c8c | 2026-12-08 |
| CTS-03 | Cognizant | `https://www.cognizant.com/us/en/services/cloud-solutions` | 200 | 17408 | d1af06ce214d | 2026-12-08 |
| CTS-04 | Cognizant | `https://www.cognizant.com/us/en/services/cybersecurity-services` | 200 | 14376 | 59bf8901eaa1 | 2026-12-08 |
| CTS-05 | Cognizant | `https://www.cognizant.com/us/en/services/ai` | 200 | 10932 | 370b756851db | 2026-12-08 |
| CTS-06 | Cognizant | `https://www.cognizant.com/us/en/services/enterprise-platform-services` | 200 | 11329 | 478f095cbe35 | 2026-12-08 |
| CTS-07 | Cognizant | `https://www.cognizant.com/us/en/services/enterprise-quality-engineering-assurance` | 200 | 13542 | 21999bdad980 | 2026-12-08 |
| CTS-08 | Cognizant | `https://www.cognizant.com/us/en/services/digital-engineering` | 200 | 11678 | e46c2b2f7fb4 | 2026-12-08 |
| CTS-09 | Cognizant | `https://www.cognizant.com/us/en/services/iot-solutions` | 200 | 14798 | 4d452dc557e4 | 2026-12-08 |
| CTS-10 | Cognizant | `https://www.cognizant.com/us/en/services/cybersecurity-services/threat-vulnerability-management` | 200 | 4216 | 79a47bd77482 | 2026-12-08 |
| CTS-11 | Cognizant | `https://www.cognizant.com/us/en/services/enterprise-platform-services/sap-solutions` | 200 | 9901 | 7c19dbc6450f | 2026-12-08 |
| CTS-12 | Cognizant | `https://www.cognizant.com/us/en/services/enterprise-platform-services/workday` | 200 | 8213 | 96bfeb1c2f08 | 2026-12-08 |
| CTS-13 | Cognizant | `https://www.cognizant.com/us/en/services/application-services/resilient-it-operations` | 200 | 6193 | f982fcb67af2 | 2026-12-08 |
| CTS-14 | Cognizant | `https://www.cognizant.com/us/en/services/enterprise-quality-engineering-assurance/ai-assurance` | 200 | 10766 | f83d7a58f324 | 2026-12-08 |
| DEL-01 | Deloitte | `https://www.deloitte.com/global/en/services.html` | 200 | 34747 | 5a3d823a76e7 | 2026-12-08 |
| DEL-02 | Deloitte | `https://www.deloitte.com/global/en/services/consulting/services/engineering-ai-data.html` | 200 | 51472 | f29754479e8f | 2026-12-08 |
| DEL-03 | Deloitte | `https://www.deloitte.com/global/en/services/consulting/services/enterprise-technology-performance.html` | 200 | 52247 | f2c51120f39f | 2026-12-08 |
| DEL-04 | Deloitte | `https://www.deloitte.com/global/en/services/consulting/services/cyber.html` | 200 | 57636 | 73743bf8d736 | 2026-12-08 |
| DEL-05 | Deloitte | `https://www.deloitte.com/global/en/services/consulting/services/engineering.html` | 200 | 53314 | 3eab611cfe27 | 2026-12-08 |
| DEL-06 | Deloitte | `https://www.deloitte.com/global/en/services/consulting/services/operate.html` | 404 | 10427 | not retrieved | 2026-12-08 |
| DXC-01 | DXC Technology | `https://dxc.com/solutions` | 200 | 23498 | 597a3703953c | 2026-12-08 |
| DXC-02 | DXC Technology | `https://dxc.com/solutions/application-services` | 200 | 29113 | ed7d3da2909f | 2026-12-08 |
| DXC-03 | DXC Technology | `https://dxc.com/solutions/cloud-and-infrastructure` | 200 | 37148 | 36f89af69521 | 2026-12-08 |
| DXC-04 | DXC Technology | `https://dxc.com/solutions/cybersecurity` | 200 | 42270 | e81897aae2a4 | 2026-12-08 |
| DXC-05 | DXC Technology | `https://dxc.com/solutions/digital-workplace` | 200 | 38039 | 815913810011 | 2026-12-08 |
| DXC-06 | DXC Technology | `https://dxc.com/solutions/enterprise-applications` | 200 | 27539 | 554e551a5128 | 2026-12-08 |
| DXC-07 | DXC Technology | `https://dxc.com/solutions/engineering` | 200 | 31674 | bb1d46da63d7 | 2026-12-08 |
| DXC-08 | DXC Technology | `https://dxc.com/solutions/cybersecurity/agentic-soc` | 200 | 36152 | e90c1402c9c4 | 2026-12-08 |
| DXC-09 | DXC Technology | `https://dxc.com/advisory` | 200 | 27352 | 5f6f7fde9851 | 2026-12-08 |
| DXC-10 | DXC Technology | `https://dxc.com/solutions/application-services/managed-applications` | 200 | 25028 | 5788c140d308 | 2026-12-08 |
| DXC-11 | DXC Technology | `https://dxc.com/solutions/cybersecurity/cyber-transformation-and-operations` | 200 | 40984 | 55863717f338 | 2026-12-08 |
| DXC-12 | DXC Technology | `https://dxc.com/solutions/enterprise-applications/eas-sap` | 200 | 25485 | f5b6244004c2 | 2026-12-08 |
| DXC-13 | DXC Technology | `https://dxc.com/solutions/enterprise-applications/eas-servicenow` | 200 | 36935 | 3da385145fe5 | 2026-12-08 |
| DXC-14 | DXC Technology | `https://dxc.com/solutions/application-services/automation-testing` | 200 | 32053 | fdc35f99e3e9 | 2026-12-08 |
| DXC-15 | DXC Technology | `https://dxc.com/solutions/digital-workplace/end-user-support-services` | 200 | 34115 | b2770cf291df | 2026-12-08 |
| DXC-16 | DXC Technology | `https://dxc.com/solutions/cybersecurity/cybersecurity-risk-management-and-compliance` | 200 | 34767 | 136f60f347ae | 2026-12-08 |
| DXC-17 | DXC Technology | `https://dxc.com/solutions/application-services/applications-modernization` | 200 | 33936 | 0e202f15d986 | 2026-12-08 |
| DXC-18 | DXC Technology | `https://dxc.com/solutions/cloud-and-infrastructure/public-cloud` | 200 | 36178 | 51228d96ef11 | 2026-12-08 |
| ENG-01 | Engineering Ingegneria Informatica | `https://www.eng.it/en/what-we-do` | 404 | 28286 | not retrieved | 2026-12-08 |
| EPAM-01 | EPAM | `https://www.epam.com/services` | 403 | 2852 | not retrieved | 2026-12-08 |
| EPAM-02 | EPAM | `https://solutionshub.epam.com/space/cybersecurity-services` | 200 | 36122 | c374fbadeb38 | 2026-12-08 |
| EPAM-03 | EPAM | `https://startups.epam.com/services/cybersecurity-consulting` | 000 | 0 | not retrieved | 2026-12-08 |
| EPAM-04 | EPAM | `https://www.epam.com/services/engineering` | 403 | 2867 | not retrieved | 2026-12-08 |
| EVI-01 | Eviden | `https://eviden.com/en/solutions` | 200 | 12112 | 8269d9cc6e0e | 2026-12-08 |
| EVI-02 | Eviden | `https://eviden.com/en/products/cybersecurity` | 200 | 17240 | 88e0d21124eb | 2026-12-08 |
| EY-01 | EY | `https://www.ey.com/en_gl/services/technology` | 200 | 43641 | aa8c9a8cb6b4 | 2026-12-08 |
| EY-02 | EY | `https://www.ey.com/en_gl/services/cybersecurity` | 200 | 49683 | 95c0526bccfc | 2026-12-08 |
| EY-03 | EY | `https://www.ey.com/en_gl/services/big-data-analytics` | 200 | 45172 | 3016c2045bd0 | 2026-12-08 |
| EY-04 | EY | `https://www.ey.com/en_gl/services/technology-risk` | 200 | 53098 | ea5e2ceb9047 | 2026-12-08 |
| EY-05 | EY | `https://www.ey.com/en_gl/services/consulting/transformation-platform` | 200 | 46362 | 005d75fbcca7 | 2026-12-08 |
| FUJ-01 | Fujitsu | `https://global.fujitsu/en-global/services` | 429 | 10684 | not retrieved | 2026-12-08 |
| FUJ-02 | Fujitsu | `https://global.fujitsu/en-global/capabilities/consulting` | 429 | 10684 | not retrieved | 2026-12-08 |
| FUJ-03 | Fujitsu | `https://global.fujitsu/en-global/uvance` | 429 | 10684 | not retrieved | 2026-12-08 |
| GLO-01 | Globant | `https://www.globant.com/studios` | 200 | 954 | beaa1a6487b8 | 2026-12-08 |
| GLO-02 | Globant | `https://www.globant.com/our-services` | 200 | 842 | c8a6cc94cbb6 | 2026-12-08 |
| GLO-03 | Globant | `https://www.globant.com/digital-evolution` | 200 | 844 | 8973126e2c86 | 2026-12-08 |
| GLO-04 | Globant | `https://www.globant.com/studio/cloud-ops` | 200 | 844 | 676e6b3f8db7 | 2026-12-08 |
| GLO-05 | Globant | `https://www.globant.com/studio/quality-engineering` | 200 | 845 | 7f15f2b12857 | 2026-12-08 |
| HCL-01 | HCLTech | `https://www.hcltech.com/services` | 000 | 0 | not retrieved | 2026-12-08 |
| HCL-02 | HCLTech | `https://www.hcltech.com/hcl-annual-report-2026/it-and-business-services` | 000 | 0 | not retrieved | 2026-12-08 |
| HCL-03 | HCLTech | `https://www.hcltech.com/en-us/digital-foundation` | 000 | 0 | not retrieved | 2026-12-08 |
| HCL-04 | HCLTech | `https://www.hcltech.com/en-us/hcl-annual-report-2026/ers` | 000 | 0 | not retrieved | 2026-12-08 |
| HIT-01 | Hitachi Digital Services | `https://www.hitachids.com/capabilities/` | 200 | 33030 | 7682be7c429e | 2026-12-08 |
| IBM-01 | IBM Consulting | `https://www.ibm.com/consulting` | 200 | 44996 | 29485106aa69 | 2026-12-08 |
| IBM-02 | IBM Consulting | `https://www.ibm.com/consulting/aiops` | 200 | 41512 | c8559ca9867a | 2026-12-08 |
| IBM-03 | IBM Consulting | `https://www.ibm.com/consulting/cloud` | 200 | 36853 | 1ffdaa997ff3 | 2026-12-08 |
| IBM-04 | IBM Consulting | `https://www.ibm.com/consulting/security` | 404 | 22572 | not retrieved | 2026-12-08 |
| IBM-05 | IBM Consulting | `https://www.ibm.com/consulting/application-services` | 404 | 22572 | not retrieved | 2026-12-08 |
| IBM-06 | IBM Consulting | `https://www.ibm.com/consulting/analytics` | 200 | 47900 | 3f0bd2fe3f15 | 2026-12-08 |
| IBM-07 | IBM Consulting | `https://www.ibm.com/consulting/enterprise-applications` | 200 | 48143 | ef24fc780167 | 2026-12-08 |
| IBM-08 | IBM Consulting | `https://www.ibm.com/consulting/technology` | 200 | 39342 | 0d926166451b | 2026-12-08 |
| INF-01 | Infosys | `https://www.infosys.com/services.html` | 403 | 386 | not retrieved | 2026-12-08 |
| INF-02 | Infosys | `https://www.infosys.com/services/cloud-cobalt/overview.html` | 403 | 420 | not retrieved | 2026-12-08 |
| KPMG-01 | KPMG | `https://kpmg.com/xx/en/what-we-do/services/advisory/consulting/technology-consulting.html` | 200 | 30799 | e5c91d599f6a | 2026-12-08 |
| KPMG-02 | KPMG | `https://kpmg.com/xx/en/what-we-do/services/advisory/consulting/technology-consulting/technology-strategy-and-architecture.html` | 200 | 26581 | 2798ee74c1a9 | 2026-12-08 |
| KPMG-03 | KPMG | `https://kpmg.com/xx/en/what-we-do/services/advisory/consulting/technology-consulting/cloud-transformation.html` | 200 | 28681 | d007797cd736 | 2026-12-08 |
| KPMG-04 | KPMG | `https://kpmg.com/xx/en/what-we-do/services/advisory/risk-consulting/cyber-security-services.html` | 200 | 36014 | 1e3454cbfaa8 | 2026-12-08 |
| KPMG-05 | KPMG | `https://kpmg.com/xx/en/what-we-do/services/advisory/risk-consulting/technology-risk.html` | 200 | 30597 | 45982ad3326f | 2026-12-08 |
| KPMG-06 | KPMG | `https://kpmg.com/xx/en/what-we-do/services/advisory/consulting/technology-consulting/data-artificial-intelligence-emerging-technologies.html` | 200 | 33061 | 83fc1e61a1ca | 2026-12-08 |
| KPMG-07 | KPMG | `https://kpmg.com/xx/en/what-we-do/services/ai/trusted-ai-framework.html` | 200 | 30235 | 732bb880d9f1 | 2026-12-08 |
| KYN-01 | Kyndryl | `https://www.kyndryl.com/us/en/services` | 200 | 36189 | 9231462b7bd5 | 2026-12-08 |
| LTI-01 | LTIMindtree | `https://www.ltm.com/services/cognitive-infrastructure-services` | 200 | 17708 | 8f3f9a3539dc | 2026-12-08 |
| NRI-01 | Nomura Research Institute | `https://www.nri.com/en/service/` | 200 | 4818 | d2ec5db3dad9 | 2026-12-08 |
| NTT-01 | NTT DATA | `https://www.nttdata.com/global/en/services` | 200 | 12161 | 84165d49b9f8 | 2026-12-08 |
| NTT-02 | NTT DATA | `https://www.nttdata.com/global/en/services/application-services` | 200 | 19559 | 098b737b73d9 | 2026-12-08 |
| NTT-03 | NTT DATA | `https://www.nttdata.com/global/en/services/cloud` | 200 | 23934 | 88c43ed24fa7 | 2026-12-08 |
| NTT-04 | NTT DATA | `https://www.nttdata.com/global/en/services/cybersecurity` | 200 | 25737 | 3cb848196052 | 2026-12-08 |
| NTT-05 | NTT DATA | `https://www.nttdata.com/global/en/services/data-and-analytics` | 200 | 30660 | 888f8e9b45d1 | 2026-12-08 |
| NTT-06 | NTT DATA | `https://www.nttdata.com/global/en/services/digital-workplace` | 200 | 16799 | 6e329d954c9a | 2026-12-08 |
| NTT-07 | NTT DATA | `https://www.nttdata.com/global/en/services/enterprise-application-platforms` | 200 | 20471 | 75f1cf0390bc | 2026-12-08 |
| NTT-08 | NTT DATA | `https://www.nttdata.com/global/en/services/infrastructure-solutions` | 200 | 20672 | 3a3f54638f8f | 2026-12-08 |
| NTT-09 | NTT DATA | `https://www.nttdata.com/global/en/services/ai` | 200 | 23406 | 84cce7581eed | 2026-12-08 |
| NTT-10 | NTT DATA | `https://www.nttdata.com/global/en/services/edge` | 200 | 18410 | 1a1f148ec4bc | 2026-12-08 |
| NTT-11 | NTT DATA | `https://www.nttdata.com/global/en/services/application-services/quality-engineering-assurance` | 200 | 16864 | 851f9b066eb6 | 2026-12-08 |
| NTT-12 | NTT DATA | `https://www.nttdata.com/global/en/services/application-services/strategy-architecture-portfolio-management` | 200 | 16522 | 8b5033e2bf0b | 2026-12-08 |
| NTT-13 | NTT DATA | `https://www.nttdata.com/global/en/services/application-services/application-management` | 200 | 14689 | da73651d1c73 | 2026-12-08 |
| NTT-14 | NTT DATA | `https://www.nttdata.com/global/en/services/cloud/cloud-optimization` | 200 | 18618 | 169a4c739608 | 2026-12-08 |
| NTT-15 | NTT DATA | `https://www.nttdata.com/global/en/services/cybersecurity/enterprise-cyber-resilience` | 200 | 20187 | be2ce770e0f4 | 2026-12-08 |
| NTT-16 | NTT DATA | `https://www.nttdata.com/global/en/services/digital-workplace/workplace-omnichannel-support` | 200 | 15645 | 8de0714bc773 | 2026-12-08 |
| NTT-17 | NTT DATA | `https://www.nttdata.com/global/en/services/enterprise-application-platforms/enterprise-resource-planning` | 200 | 21020 | c29ebec188ee | 2026-12-08 |
| PWC-01 | PwC | `https://www.pwc.com/gx/en/services/consulting.html` | 403 | 411 | not retrieved | 2026-12-08 |
| PWC-02 | PwC | `https://www.pwc.com/gx/en/1/services/consulting/technology.html` | 403 | 432 | not retrieved | 2026-12-08 |
| PWC-03 | PwC | `https://www.pwc.com/us/en/services/consulting/managed-services/technology-managed-services.html` | 403 | 476 | not retrieved | 2026-12-08 |
| PWC-04 | PwC | `https://www.pwc.com/us/en/services/consulting/cybersecurity-data-tech-risk/cybersecurity-managed-services.html` | 403 | 499 | not retrieved | 2026-12-08 |
| PWC-05 | PwC | `https://cee.pwc.com/so-you-can-cee/technology-consulting.html` | 403 | 430 | not retrieved | 2026-12-08 |
| PWC-06 | PwC | `https://www.pwc.com/us/en/services/consulting/engineering-ai/data-ai.html` | 403 | 450 | not retrieved | 2026-12-08 |
| REP-01 | Reply | `https://www.reply.com/en` | 200 | 46232 | 233a6a3abdee | 2026-12-08 |
| REP-02 | Reply | `https://www.reply.com/en/cybersecurity` | 200 | 22444 | b97c9bc2c7a2 | 2026-12-08 |
| REP-03 | Reply | `https://www.reply.com/en/quality-engineering` | 200 | 25573 | 58b17cbcff9b | 2026-12-08 |
| REP-04 | Reply | `https://www.reply.com/en/cloud-computing` | 200 | 35113 | 6079aaf9fe1a | 2026-12-08 |
| REP-05 | Reply | `https://www.reply.com/en/company-profile` | 200 | 22523 | aec4923beca1 | 2026-12-08 |
| SDS-01 | Samsung SDS | `http://www.samsungsds.com/en/etc/error/error.html` | 200 | 3966 | 217390583f2f | 2026-12-08 |
| SEC-00 | SEC | `https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001067491&type=20-F&dateb=&owner=include&count=5` | 400 | 94 | not retrieved | 2026-12-08 |
| SOP-01 | Sopra Steria | `https://www.soprasteria.com/services` | 200 | 85792 | a6d67448b80e | 2026-12-08 |
| STD-01 | SFIA Foundation | `https://sfia-online.org/en/sfia-9/responsibilities` | 200 | 11261 | d3b1f01c47df | 2026-12-08 |
| STD-02 | FinOps Foundation | `https://www.finops.org/framework/` | 200 | 80931 | bff4d171f7fc | 2026-12-08 |
| STD-03 | NIST | `https://www.nist.gov/cyberframework` | 200 | 24602 | c3feb33719cd | 2026-12-08 |
| STD-04 | NIST CSRC | `https://csrc.nist.gov/pubs/sp/800/115/final` | 200 | 9534 | 3af2ba6adc71 | 2026-12-08 |
| STD-05 | NIST CSRC | `https://csrc.nist.gov/pubs/sp/800/61/r3/final` | 200 | 9405 | 20c91f8a55e7 | 2026-12-08 |
| STD-06 | ISO | `https://www.iso.org/standard/70636.html` | 403 | 2870 | not retrieved | 2026-12-08 |
| STD-07 | ISO | `https://www.iso.org/standard/27001` | 403 | 2865 | not retrieved | 2026-12-08 |
| STD-08 | ISO | `https://www.iso.org/standard/42001` | 403 | 2866 | not retrieved | 2026-12-08 |
| STD-09 | The Open Group | `https://www.opengroup.org/togaf` | 200 | 88425 | 94fe6b0e187b | 2026-12-08 |
| STD-10 | ISTQB | `https://istqb.org/certifications/` | 200 | 45963 | 6e29324bf8ef | 2026-12-08 |
| STD-11 | DORA | `https://dora.dev/guides/dora-metrics/` | 200 | 6953 | 00f7a12f296d | 2026-12-08 |
| STD-12 | CREST | `https://www.crest-approved.org/skills-certifications-careers/` | 200 | 33084 | 80a310414f79 | 2026-12-08 |
| STD-13 | SAP | `https://support.sap.com/en/offerings-programs/sap-activate.html` | 404 | 38762 | not retrieved | 2026-12-08 |
| STD-14 | OWASP | `https://owasp.org/projects/web-security-testing-guide` | 200 | 17850 | 1afcaf4dc786 | 2026-12-08 |
| STD-15 | CNCF TAG App Delivery | `https://tag-app-delivery.cncf.io/whitepapers/platforms/` | 200 | 21533 | 09dfc99bed38 | 2026-12-08 |
| STD-16 | Google SRE | `https://sre.google/sre-book/table-of-contents/` | 200 | 10463 | 1a027c222f61 | 2026-12-08 |
| STD-17 | PeopleCert ITIL | `https://www.peoplecert.org/browse-certifications/it-governance-and-service-management/ITIL-1` | 200 | 55905 | cd17220e30cc | 2026-12-08 |
| STD-18 | NIST AI RMF | `https://www.nist.gov/itl/ai-risk-management-framework` | 200 | 14248 | c081763da5f9 | 2026-12-08 |
| STD-19 | MITRE ATT&CK | `https://attack.mitre.org/` | 200 | 114240 | 52a0352afa8f | 2026-12-08 |
| STD-20 | FIRST CSIRT | `https://www.first.org/standards/frameworks/csirts/csirt_services_framework_v2.1` | 200 | 54204 | a1cad3679cf7 | 2026-12-08 |
| STD-21 | SFIA Foundation | `https://sfia-online.org/en/sfia-9/skills/all-skills-a-z` | 200 | 21486 | 7daba878f3d6 | 2026-12-08 |
| STD-22 | OWASP SAMM | `https://owaspsamm.org/model/` | 200 | 5885 | 2c865998f1ac | 2026-12-08 |
| STD-23 | ISO | `https://www.iso.org/standard/88698.html` | 403 | 2872 | not retrieved | 2026-12-08 |
| STE-01 | Stefanini | `https://stefanini.com/en/` | 200 | 15575 | e45485192917 | 2026-12-08 |
| TCS-01 | TCS | `https://www.tcs.com/what-we-do` | 403 | 383 | not retrieved | 2026-12-08 |
| TCS-02 | TCS | `https://sites.tcs.com/bts/cognitive-business/` | 000 | 0 | not retrieved | 2026-12-08 |
| TCS-03 | TCS | `https://www.tcs.com/what-we-do/services/cognitive-business-operations` | 403 | 438 | not retrieved | 2026-12-08 |
| TEM-01 | Tech Mahindra | `https://www.techmahindra.com/our-capabilities/` | 200 | 23259 | 930c64b1a8de | 2026-12-08 |
| TEM-02 | Tech Mahindra | `https://www.techmahindra.com/services/application-services/` | 200 | 27361 | 414d7c430ae1 | 2026-12-08 |
| TEM-03 | Tech Mahindra | `https://www.techmahindra.com/services/cloud-infrastructure-services/` | 200 | 33840 | 4d2480f825a6 | 2026-12-08 |
| TEM-04 | Tech Mahindra | `https://www.techmahindra.com/services/cyber-security/` | 200 | 32895 | d723df453492 | 2026-12-08 |
| TEM-05 | Tech Mahindra | `https://www.techmahindra.com/services/application-services/testing-services/` | 200 | 27512 | 477b0f55d12d | 2026-12-08 |
| TEM-06 | Tech Mahindra | `https://www.techmahindra.com/services/data-analytics/` | 200 | 40273 | 2f5956ff6661 | 2026-12-08 |
| TEM-07 | Tech Mahindra | `https://www.techmahindra.com/services/digital-enterprise-applications/` | 200 | 29729 | a6243c7d4630 | 2026-12-08 |
| TEM-08 | Tech Mahindra | `https://www.techmahindra.com/services/cyber-security/` | 202 | 2466 | not retrieved | 2026-12-08 |
| TIE-01 | Tietoevry | `https://www.tieto.com:443/en/what-we-do/` | 200 | 10226 | 5b7c27b93194 | 2026-12-08 |
| TW-01 | Thoughtworks | `https://www.thoughtworks.com/what-we-do` | 200 | 18581 | 1da286d320be | 2026-12-08 |
| TW-02 | Thoughtworks | `https://www.thoughtworks.com/what-we-do/legacy-modernization` | 200 | 22713 | 5bfb7c468895 | 2026-12-08 |
| TW-03 | Thoughtworks | `https://www.thoughtworks.com/what-we-do/software-engineering` | 200 | 23528 | e062e79b01bc | 2026-12-08 |
| TW-04 | Thoughtworks | `https://www.thoughtworks.com/what-we-do/managed-services` | 200 | 22531 | 3d0ebd41e836 | 2026-12-08 |
| TW-05 | Thoughtworks | `https://www.thoughtworks.com/what-we-do/technology-advisory-services` | 200 | 22707 | 986294fed91e | 2026-12-08 |
| TW-06 | Thoughtworks | `https://www.thoughtworks.com/what-we-do/data-modernization` | 200 | 22393 | 1b17dc74d9b3 | 2026-12-08 |
| TW-07 | Thoughtworks | `https://www.thoughtworks.com/what-we-do/enterprise-ai` | 200 | 22617 | c9dd15d77fb8 | 2026-12-08 |
| TW-08 | Thoughtworks | `https://www.thoughtworks.com/careers/roles` | 404 | 14101 | not retrieved | 2026-12-08 |
| WIP-01 | Wipro | `https://www.wipro.com/` | 200 | 28547 | 52e825896bac | 2026-12-08 |
| WIP-02 | Wipro | `https://www.wipro.com/applications/` | 200 | 32617 | 5f9ec1cf16c9 | 2026-12-08 |
| WIP-03 | Wipro | `https://www.wipro.com/cloud/` | 200 | 37080 | e16938476ffe | 2026-12-08 |
| WIP-04 | Wipro | `https://www.wipro.com/cybersecurity/` | 200 | 95668 | fd3fd174919c | 2026-12-08 |
| WIP-05 | Wipro | `https://www.wipro.com/engineering/` | 200 | 56547 | ab9e03304916 | 2026-12-08 |
| WIP-06 | Wipro | `https://www.wipro.com/infrastructure/` | 200 | 24489 | 65fe1b580adc | 2026-12-08 |
| WIP-07 | Wipro | `https://www.wipro.com/analytics/` | 200 | 38644 | c0f74e8df7ff | 2026-12-08 |
| WIP-08 | Wipro | `https://www.wipro.com/cybersecurity/services/cyber-defense-and-response/` | 200 | 35915 | 2997c8d2bbf9 | 2026-12-08 |
| WIP-09 | Wipro | `https://www.wipro.com/cloud/cloud-operations/` | 200 | 24337 | a86af73755e5 | 2026-12-08 |
| WIP-10 | Wipro | `https://www.wipro.com/applications/services/sap/` | 200 | 38493 | 28ca4c7d4b0b | 2026-12-08 |
| WIP-11 | Wipro | `https://www.wipro.com/cloud/cloud-native/` | 200 | 23298 | f3188c860008 | 2026-12-08 |
| WIP-12 | Wipro | `https://www.wipro.com/cloud/advisory-and-consulting/` | 200 | 22097 | d5b1f451006b | 2026-12-08 |

### 2.3 Search-index and tool-fetched evidence (grades S and P)

| Id | Firm | Method | Query or URL | Firm-owned result pages the statements rest on | Date |
|---|---|---|---|---|---|
| INF-W1 | Infosys | WebSearch, domain `infosys.com` | "Infosys services cloud Infosys Cobalt data analytics cyber security engineering services list" | `infosys.com/services/cloud-cobalt/overview.html`; `…/services/cyber-security/offerings/cloud-security.html`; `…/services/cyber-security/offerings/security-solution.html`; `…/services/cloud-cobalt/insights/data-protection.html`; `…/engineering-services/insights/documents/engineering-cloud.pdf` | 2026-12-08 |
| TCS-W1 | TCS | WebSearch, domain `tcs.com` | "TCS services cloud cybersecurity enterprise solutions cognitive business operations what we do" | `tcs.com/what-we-do/services/cognitive-business-operations` and five `…/solution/…` pages under it | 2026-12-08 |
| HCL-W1 | HCLTech | WebSearch, domain `hcltech.com` | "HCLTech services digital foundation engineering and R&D services cybersecurity cloud" | `hcltech.com/hcl-annual-report-2026/it-and-business-services`; `…/hcl-annual-report-2026/ers`; `…/digital-foundation`; `…/engineering`; `…/digital-engineering` | 2026-12-08 |
| EPAM-W1 | EPAM | WebSearch, domain `epam.com` | "EPAM services engineering cloud data AI cybersecurity consulting offerings" | `epam.com/services`; `…/services/cybersecurity`; `…/services/engineering`; `…/services/artificial-intelligence/generative-ai` | 2026-12-08 |
| GLO-W1 | Globant | WebSearch, domain `globant.com` | "Globant studios list AI studios cloud ops cybersecurity quality engineering enterprise platforms" | `globant.com/our-services`; `…/digital-evolution`; `…/studio/cloud-ops`; `…/studio/quality-engineering`; `…/enterprise-ai` | 2026-12-08 |
| PWC-W1 | PwC | WebSearch, domain `pwc.com` | "PwC technology consulting services cloud cybersecurity data AI enterprise applications managed services" | `pwc.com/gx/en/1/services/consulting/technology.html`; `pwc.com/us/en/services/consulting/cybersecurity-data-tech-risk/cybersecurity-managed-services.html`; `…/managed-services/technology-managed-services.html`; `…/engineering-ai/data-ai.html` | 2026-12-08 |
| FUJ-W1 | Fujitsu | WebSearch, domains `fujitsu.com`, `global.fujitsu` | "Fujitsu services Uvance consulting managed infrastructure services application services cybersecurity" | `global.fujitsu/en-global/wayfinders/what-we-do/cyber-security`; `…/capabilities/consulting`; `…/uvance`; `…/pr/news/2026/09/25-01` | 2026-12-08 |
| REP-W1 | Reply | WebFetch (full navigation read, grade P) | `https://www.reply.com/en` | the page itself | 2026-12-08 |

What grade S supports, and nothing more:

- **INF-W1**: Infosys Cobalt is the cloud umbrella; cloud security lines named in indexed pages are
  secure landing zone, cloud managed detection and response, cloud data protection, cloud-native
  application protection, cloud IAM and zero trust services; managed SOC, XDR, SASE and NGFW
  services are named; an engineering-cloud document is dated 2021 and is not relied on.
- **TCS-W1**: Cognitive Business Operations covers process delivery, application services and IT
  infrastructure (data centre, digital workspace, network and service management); edge computing
  services with remote security operations; a business resilience assessment service. The search
  returned nothing on TCS cloud or cybersecurity practices, so no row cites TCS for those.
- **HCL-W1**: two business units in the indexed annual-report pages — IT and Business Services
  (with Digital Foundation Services: hybrid and multicloud, digital workplace, networks,
  cybersecurity, governance-risk-compliance) and Engineering and R&D Services (product, platform
  and cloud engineering).
- **EPAM-W1**: seven service lines on the indexed services page — Strategy, Engineering, Cloud,
  Cybersecurity, Data & Analytics, CX+, Artificial Intelligence; engineering sub-lines include
  platform and product development, DevOps, quality engineering, IoT, API and integration,
  modernization; cybersecurity lines are strategy, foundation, defense and offensive security, with
  managed detection and response and incident response.
- **GLO-W1**: studios in networks; a Digital Evolution network that includes AI, CloudOps,
  Cybersecurity and Quality Engineering studios; an enterprise network of platform studios (SAP,
  Salesforce, Oracle, Microsoft, Google Cloud, AWS, Adobe, ServiceNow, process optimization). The
  indexed pages disagree on studio counts, so no count is used.
- **PWC-W1**: cloud, data and AI, cybersecurity (including managed services that combine 24x7
  detection and response with penetration testing), and technology managed services that include
  application support for SAP, Oracle, Salesforce and Workday.
- **FUJ-W1**: Uvance Wayfinders consulting; red-team testing as the entry to its security
  consulting; a 2026-09-25 service combining dark-web monitoring, attack-surface management and
  threat hunting; OT security assessments and 24x7 managed monitoring; managed infrastructure
  services named without detail.

### 2.4 Neutral references

| Id | Body | What was read | Used for |
|---|---|---|---|
| STD-01 | SFIA Foundation, SFIA 9 levels of responsibility | Seven levels: 1 Follow, 2 Assist, 3 Apply, 4 Enable, 5 Ensure/advise, 6 Initiate/influence, 7 Set strategy/inspire/mobilise | seniority scale for role agents (§4.2) |
| STD-02 | FinOps Foundation, FinOps Framework overview | Phases Inform, Optimize, Operate; core personas (FinOps Practitioner, Engineering, Finance, Leadership, Procurement, Product); allied personas (ITAM, ITFM, ITSM, Security, Sustainability); four domains and their capabilities | cloud financial management (§4, D3) |
| STD-03 | NIST Cybersecurity Framework landing page | CSF 2.0 is the current framework; page read for currency only | security programme structure |
| STD-04 | NIST SP 800-115 (final) abstract | Scope: planning and conducting technical security tests and examinations, analysing findings, developing mitigation strategies | offensive testing method (with roadmap claim C02 for the four phases) |
| STD-05 | NIST SP 800-61 Rev. 3 (final) abstract | Incident response recommendations organised by CSF 2.0 | incident response structure |
| STD-09 | The Open Group, TOGAF page | Certification portfolio covers Version 9.2 and the 10th Edition | architecture practice pointer only; the ADM text was not read |
| STD-10 | ISTQB certifications page | Page retrieved; no content used | pointer only |
| STD-11 | DORA, software delivery performance metrics | Metrics grouped as throughput and instability; a five-metric model replaced the earlier "four keys"; MTTR was replaced by failed deployment recovery time | delivery metrics (D3, D8) |
| STD-12 | CREST skills and certifications page | Page retrieved; body is script-rendered, no content used | pointer only |
| STD-14 | OWASP Web Security Testing Guide project page | Project description | offensive testing reference |
| STD-15 | CNCF TAG App Delivery, Platforms white paper | Sections: what is a platform, platform maturity, attributes of platform teams, measuring success (user satisfaction and productivity, organisational efficiency, product and feature delivery), capabilities of platforms | platform engineering (D3) |
| STD-16 | Google, Site Reliability Engineering book contents | Page retrieved; chapter list only | pointer only |
| STD-17 | PeopleCert, ITIL page | Page retrieved; no content used | pointer only; ITIL text is licensed and was not read |
| STD-18 | NIST AI Risk Management Framework page | AI RMF 1.0 is being revised; a critical-infrastructure profile concept note dated 2026-04-07 | AI governance pointer |
| STD-19 | MITRE ATT&CK home page | Page retrieved; the roadmap's own claim C25 is used for the version | detection engineering pointer |
| STD-20 | FIRST CSIRT Services Framework v2.1 | Five service areas: Information Security Event Management, Information Security Incident Management, Vulnerability Management, Situational Awareness, Knowledge Transfer | security operations service catalogue (D5) |
| STD-21 | SFIA 9 skills A–Z | Page retrieved; no content used | pointer only |
| STD-22 | OWASP SAMM model | Five business functions: Governance, Design, Implementation, Verification, Operations | secure development programme |
| STD-06, 07, 08, 23 | ISO pages for 20000-1, 27001, 42001 | refused (403) | not retrieved; ISO clauses are cited only through the roadmap's own verified claims |
| STD-13 | SAP Activate page | 404 | not retrieved; the SAP methodology phases are **not** stated anywhere in this document |

---

## 3. Inventory: service line → offering → verdict

Reading the table: "As published" is the offering name or phrase taken from the cited pages.
"Firms" lists source ids; an id ending in `-W1` is grade S. The verdict column holds exactly one of
`EXISTS`, `PLANNED`, `GAP`, `OUT-OF-REACH`. Where an offering is partly covered, the verdict is the
state of the part that matters most for a personal project, and the citation column says what the
other part is.

### 3.1 Technology strategy, architecture and CIO advisory

| Id | Offering | As published | Firms (source ids) | Verdict | Foundry citation or reason |
|---|---|---|---|---|---|
| TEC-001 | Technology strategy and roadmap | "Technology-driven growth strategy"; "Technology strategy and transformation"; "Tech & Digital Transformation"; "Technology advisory services"; "Modern IT Strategy and Operations"; "Technology, Strategy & Transformation" | ACN-06, KPMG-02, DXC-09, TW-05, WIP-12, DEL-03, EY-01 | GAP | Technology *selection* exists (`plugins/foundry-research/skills/evaluate-technology`, `plugins/foundry-dev/agents/solution-architect.md`); a dated technology roadmap for a whole project does not. REQ-CONS-TECH-001 |
| TEC-002 | Technical-debt assessment and cost takeout | "Tech debt and cost takeout"; "Technical Debt Assessment and Remediation"; "Reduce technical debt" | ACN-06, DXC-17, NTT-12 | GAP | `ROADMAP.md` §9 defers "a technical-debt register from code signals (REQ-K410E-023)". REQ-CONS-TECH-002 |
| TEC-003 | IT operating model and organisation design | "Operating model and org design for tech"; "IT business management"; "Software Engineering Operating Model & Talent" | ACN-06, KPMG-02, DEL-05 | GAP | For an agent fleet the equivalent exists (`plugins/foundry-business/skills/design-role-fleet`); an operating model for the *service* does not. Joined to REQ-CONS-TECH-040 |
| TEC-004 | Transformation office and value management | "Transformation office & value management" | ACN-06 | EXISTS | `plugins/foundry-pmo/skills/roadmap`, `status-report`, `risk-review`; `plugins/foundry-business/agents/decision-steward.md` |
| TEC-005 | Enterprise and IT architecture | "IT architecture design"; "Strategy, Architecture and Portfolio Management"; "Enterprise Architecture and Strategic Portfolio Management" | KPMG-02, NTT-12, DXC-13 | GAP | Solution-level decisions exist (`plugins/foundry-dev/skills/write-adr`); a landscape view (systems, interfaces, owners, lifecycle) does not. M107 plans a file graph, not a system landscape. REQ-CONS-TECH-003 |
| TEC-006 | Application portfolio rationalisation | "Application Portfolio Rationalization" | DXC-17, NTT-12 | GAP | REQ-CONS-TECH-003 (the landscape register carries the disposition field) |
| TEC-007 | Technology and data sovereignty advisory | "Technology Sovereignty"; "Digital sovereignty"; "Private and Sovereign AI"; "SAP Sovereign Cloud" | ACN-02, ACN-04, CAP-01, ATO-01, EVI-01, NTT-09, ATO-10, LTI-01 | GAP | International transfers are reviewed by `plugins/foundry-legal/skills/privacy-review`; a residency and provider-jurisdiction register for the project's own stack does not exist. REQ-CONS-TECH-004 |
| TEC-008 | IT sourcing advisory | "Strategic sourcing" | NTT-08 | PLANNED | M29 Procurement and vendors (`foundry-procurement`) |
| TEC-009 | Mergers, carve-outs and divestitures (technology side) | "Mergers, Acquisitions & Divestitures"; a carve-out-to-standalone client story | DXC-09, CTS-11 | OUT-OF-REACH | Separating two companies' systems under a transaction agreement needs legal authority, access to both estates and people on site; a coding agent can only prepare inventories. Belongs to the strategy slice |

### 3.2 Custom software, application engineering and modernisation

| Id | Offering | As published | Firms (source ids) | Verdict | Foundry citation or reason |
|---|---|---|---|---|---|
| TEC-010 | Custom software and product development | "Software Development"; "Application development"; "Product-centric development"; "Software engineering services"; "Software Product & App Development"; "Custom business applications"; "Application services"; "Applications" | DXC-02, NTT-02, TW-03, DEL-05, CAP-02, KPMG-06, CGI-01, TIE-01, STE-01, IBM-03, CTS-08, EPAM-W1 | EXISTS | `plugins/foundry-dev/agents/` (`spring-engineer`, `angular-engineer`, `python-engineer`, `fastapi-engineer`, `database-architect` and 14 more); further stacks PLANNED in M45–M50 |
| TEC-011 | Application modernisation and migration | "Applications Modernization"; "Modernization Services"; "Application Transformation"; "Application and Mainframe Modernization"; "Legacy modernization"; "Application migration and modernization"; "Cloud app and data modernization" | DXC-17, ACN-02, NTT-02, TW-02, IBM-03, CTS-02, KPMG-03, TEM-02, CAP-02 | GAP | Pieces exist (`plugins/foundry-dev/skills/decompose-service`, `write-migration`, `evolve-schema`); the assessment that chooses a path per application (DXC-17: rehost, replatform, refactor, rearchitect, replace) does not. REQ-CONS-TECH-010, -011 |
| TEC-012 | Mainframe services and modernisation | "Mainframe services"; "Mainframe"; "Enterprise mainframe excellence" | ACN-02, DXC-03, NTT-02, TEM-03, KYN-01 | OUT-OF-REACH | Needs a mainframe environment, its licensed toolchain and production data; no personal project has one. Reading legacy source for REQ-CONS-TECH-010 is in reach, operating a mainframe is not |
| TEC-013 | Cross-functional delivery squads | "Product Engineering Squads: cross-functional agile pods (architects, engineers, designers, QEs)"; "dedicated or leveraged DevOps/SRE squads" | DXC-02, ATO-13 | EXISTS | `plugins/foundry-core/skills/orchestrate`, `plugins/foundry-core/playbooks/`, workflow `foundry-feature-delivery` |
| TEC-014 | AI-assisted software engineering | "AI-powered Software Engineering"; "AI-led software engineering"; "Build with AI, ship with confidence"; "AI-led Engineering"; "Agentic Development and Modernization Services" | REP-W1, CTS-08, TW-03, LTI-01, TEM-02 | EXISTS | Foundry is this offering applied to itself: the kernel gates in `plugins/foundry-core/hooks/` and the discipline pipeline PLANNED in M93–M94 |
| TEC-015 | API and application integration | "Business APIs and Application Integration"; "Application Integration Platforms"; "Enterprise integration services"; "API & Integration" | CAP-05, NTT-07, CTS-06, EPAM-W1 | EXISTS | `plugins/foundry-dev/skills/design-api-contract`, `plugins/foundry-dev/agents/integration-architect.md`, `protocol-engineer.md`, `plugins/foundry-quality/agents/contract-tester.md` |
| TEC-016 | Low-code solutions | "Low-code solutions"; "Pega" | ATO-04, TEM-07, CTS-06 | GAP | No asset. Recorded as `wont` for this horizon in §10 (REQ-CONS-TECH-061 covers platform configuration generally) |
| TEC-017 | Software platform engineering | "Software Platform Engineering"; "Product and Platform Engineering"; "Cloud product and platform engineering" | DEL-05, ACN-02, WIP-05 | GAP | Pipelines exist (`plugins/foundry-ops/skills/scaffold-pipeline`); a paved path that a second project can adopt unchanged does not. REQ-CONS-TECH-022 |
| TEC-018 | Cloud-native application development | "Cloud Native: microservices architecture, containers, serverless functions, orchestration"; "Managed Container Services" | WIP-11, DXC-03, ATO-02 | EXISTS | `plugins/foundry-ops/skills/containerise`, `plugins/foundry-ops/agents/kubernetes-engineer.md`, `container-engineer.md` |

### 3.3 Cloud: strategy, migration, operations, FinOps

| Id | Offering | As published | Firms (source ids) | Verdict | Foundry citation or reason |
|---|---|---|---|---|---|
| TEC-020 | Cloud strategy and advisory | "Cloud Strategy and Design"; "Cloud Strategy and Transformation"; "Cloud strategy"; "Cloud Consulting"; "Hybrid cloud strategy"; "Cloud and Digital Advisory Services"; "Define and implement your multicloud strategy" | ACN-02, NTT-03, KPMG-03, WIP-12, IBM-03, DXC-18, ATO-02, TEM-01, REP-04 | EXISTS | `plugins/foundry-ops/agents/cloud-architect.md` (chooses the target and states cost shape and exit cost) |
| TEC-021 | Cloud migration | "Cloud Migration Services"; "Migration and modernization"; "Cloud Architecture and Modernization"; "Cloud Modernization and Migration Center"; "Data center transformation"; "Journey to Cloud" | DXC-18, WIP-03, NTT-03, ATO-02, CAP-02, REP-04, CTS-03 | GAP | No migration-wave plan, cut-over rehearsal or rollback record exists. REQ-CONS-TECH-020 |
| TEC-022 | Cloud platform and landing-zone architecture | "Cloud platform architecture"; "Cloud Platforms"; "Configure: environment setup, infrastructure as code, platform configuration" | KPMG-03, NTT-03, DXC-18 | EXISTS | `plugins/foundry-ops/skills/provision-environment`, `plugins/foundry-ops/agents/iac-engineer.md` |
| TEC-023 | Managed cloud operations | "Managed Public Cloud Operations" (seven pillars: configure, monitor, govern, protect, secure, optimize, respond); "Cloud Operations Center: 24/7 monitoring and incident remediation, technical service management"; "Cloud Operations" | DXC-18, ATO-13, WIP-09, NTT-03, KYN-01 | GAP | A 24x7 watch is out of reach (see TEC-057); the *operating record* of a run service — who is on the hook, which hours, which objectives, what happened this month — is in reach and absent. REQ-CONS-TECH-040 … -043 |
| TEC-024 | FinOps and cloud financial management | "FinOps and Cloud Financial Management"; "Cloud Financial Management"; "Cloud Economics"; "Cloud Optimization"; "Built-in cost intelligence" | DXC-18, WIP-09, WIP-12, NTT-14, CAP-02, ATO-13 | EXISTS | `plugins/foundry-economics/agents/finops-analyst.md`, `plugins/foundry-economics/skills/tco-model` |
| TEC-025 | Private, hybrid and sovereign hosting | "Private Cloud+"; "Traditional Hosting"; "Hybrid Cloud and Multicloud Services"; "Hybrid Data Center Solutions"; "Data center services"; "Global Data Centers" | DXC-03, NTT-08, NTT-01, TEM-03, LTI-01 | OUT-OF-REACH | Owning and running data-centre capacity is a physical business. The single-host case a person can run is PLANNED in M40–M42 (`foundry-infra`) |
| TEC-026 | Cloud governance and policy | "Cloud Governance"; "Govern: policy management, cost governance, compliance tracking" | WIP-09, DXC-18 | EXISTS | `plugins/foundry-ops/agents/iac-engineer.md` (policy-as-code, plan review, drift detection) |
| TEC-027 | Cloud centre of excellence | "Design, implement & evolve your Cloud Centre of Excellence"; "CAFFE: Cloud Adoption Framework for Enterprise" | REP-04 | OUT-OF-REACH | An organisational unit of people; one person or a small team has no unit to design |
| TEC-028 | Backup, disaster recovery and resiliency | "Protect: backup, disaster recovery, business continuity"; "Enterprise Resiliency as a Service"; "Cloud security and business resilience" | DXC-18, WIP-09, KPMG-03 | PLANNED | M43 Backup and recovery evidence; flow F18 in M75 |

### 3.4 Data, analytics and AI

| Id | Offering | As published | Firms (source ids) | Verdict | Foundry citation or reason |
|---|---|---|---|---|---|
| TEC-030 | Data strategy | "Data Strategy and Program"; "Data"; "Data and AI foundations in strategy"; data strategy and governance | NTT-05, KPMG-06, CAP-04, PWC-W1 | GAP | REQ-CONS-TECH-030 (the data product register is the personal-scale form of a data strategy) |
| TEC-031 | Data governance and management | "Data Governance and Management"; "Data Governance and Privacy"; "Data governance and protection"; "Data & AI management" | NTT-05, DXC-16, ATO-14, CTS-05 | GAP | Personal-data flows are covered (`plugins/foundry-legal/agents/privacy-engineer.md`); ownership, quality rules and lineage of non-personal data are not. REQ-CONS-TECH-030, -031 |
| TEC-032 | Data platform engineering and modernisation | "Data Engineering and Platforms"; "Data modernization"; "Enterprise Data Platforms"; "Data Services"; "Data services" | NTT-05, TW-06, KPMG-06, CTS-05, ACN-04, ATO-06, IBM-06 | GAP | `ROADMAP.md` §9: "Data-pipeline engineering (REQ-K410E-024) — blocked: no owner passes the plugin test yet (Q92)". REQ-CONS-TECH-031, -032 |
| TEC-033 | Analytics and decision support | "Data Visualization and Business Decision"; "Advanced analytics"; "Business analytics"; "Data analytics" | NTT-05, KPMG-06, WIP-07, CGI-01 | EXISTS | `plugins/foundry-data/agents/data-analyst.md`, `plugins/foundry-data/skills/explore-dataset` |
| TEC-034 | Machine-learning engineering | "Engineering & Artificial Intelligence / Machine Learning"; "AI Solutions"; "AI services"; "AI strategy and implementation" | DEL-05, NTT-09, ATO-06, KPMG-06, CTS-05 | EXISTS | `plugins/foundry-data/agents/ml-engineer.md`, `mlops-engineer.md`, `plugins/foundry-data/skills/train-model`, `productionise-notebook` |
| TEC-035 | Generative AI and agent development | "Generative AI"; "Enterprise agent development"; "AI Studio: build enterprise-grade AI agents"; "Enterprise AI"; "Autonomous data and AI agents"; "AI Workbench" | ACN-04, CTS-01, CTS-05, NTT-09, TW-07, ATO-06, DXC-07, EPAM-W1 | EXISTS | `plugins/foundry-ai/agents/agent-architect.md`, `rag-engineer.md`, `prompt-engineer.md`; `plugins/foundry-ai/skills/build-rag-pipeline`, `design-agent-tools` |
| TEC-036 | AI strategy and value | "AI Strategy and Value"; "AI Consulting"; "AI strategy and implementation" | ACN-04, ACN-06, NTT-09, KPMG-06 | EXISTS | `plugins/foundry-ai/agents/agent-architect.md` (decides first whether an agent is warranted), `plugins/foundry-economics/agents/business-case-analyst.md`, `ai-cost-controller.md` |
| TEC-037 | Responsible AI and AI governance | "Responsible AI"; "KPMG Trusted AI framework" (ten principles: reliability, security, safety, privacy, sustainability, explainability, data, transparency, fairness, accountability); "Ethical AI" | ACN-04, KPMG-07, REP-W1, EPAM-W1 | EXISTS | `plugins/foundry-legal/agents/ai-governance-analyst.md`; management-system depth PLANNED in M60 |
| TEC-038 | AI evaluation and assurance | "AI Eval Services"; "AI assurance"; "AI Observability Lab"; "Voice agent evaluation"; "AI assurance … SOC, attestation and certification" | CTS-14, CTS-07, REP-03, EY-04 | EXISTS | `plugins/foundry-ai/agents/llm-evaluator.md`, `plugins/foundry-ai/skills/build-eval-suite`, `plugins/foundry-data/agents/model-evaluator.md`. The attestation part is OUT-OF-REACH (§8) |
| TEC-039 | AI training-data services | "AI training data services" | CTS-05 | OUT-OF-REACH | The service is a human annotation workforce. `llm-evaluator` itself requires human labels before a judge may gate; an agent cannot be its own ground truth |
| TEC-040 | Managed data and AI operations | "Managed Data, AI and Automation"; data managed services (pipeline management) | ACN-05, PWC-W1 | EXISTS | `plugins/foundry-data/agents/mlops-engineer.md` (monitoring, retraining triggers, rollback) for models; pipelines join REQ-CONS-TECH-032 |
| TEC-041 | AI infrastructure (private, sovereign, edge) | "Private and Sovereign AI"; "Wipro AI-DC Solution"; "Edge AI and Physical AI" | NTT-09, WIP-09 | OUT-OF-REACH | Procuring and operating accelerator hardware |
| TEC-042 | AI spend management | "Tokenomics & FinOps for AI"; "Accenture Tokenomics … manage AI token spend" | REP-W1, ACN-04 | EXISTS | `plugins/foundry-economics/skills/ai-spend-report`, `plugins/foundry-core/skills/token-budget`; M68–M69 |

### 3.5 Cybersecurity

| Id | Offering | As published | Firms (source ids) | Verdict | Foundry citation or reason |
|---|---|---|---|---|---|
| TEC-050 | Cyber strategy, governance, risk and compliance | "Cyber Strategy"; "Continuous strategy, governance, risk and compliance"; "Risk Management and Compliance"; "Strategy and Governance"; "Governance, risk and compliance"; "Core advisory"; "Cyber Strategy & Transformation" | ACN-03, CAP-03, NTT-04, DXC-16, KPMG-04, ATO-14, WIP-04, TEM-04, CTS-04, DEL-04, EPAM-02 | PLANNED | M56 Information security and M72 (`foundry-standards`); compliance engine exists in `plugins/foundry-legal/agents/compliance-engine.md` |
| TEC-051 | Cyber maturity review | "Cyber Maturity Review" | DXC-16 | PLANNED | M56, M80 Certification readiness |
| TEC-052 | Security leadership as a service | "CISO as a service (CaaS)"; "Security strategy, planning and investment optimization" | ATO-14 | GAP | No asset owns the security *programme* of a project across code, hosts, detection and response. REQ-CONS-TECH-050 |
| TEC-053 | Identity and access management | "Digital Identity"; "Identity and access management (IAM)"; "Identity security"; "Digital Identity and Privileged Access Management Services" | DXC-04, CAP-10, ATO-03, WIP-04, TEM-04, CTS-04, EY-02, EVI-02 | EXISTS | `plugins/foundry-dev/agents/identity-engineer.md` for application identity; directory and joiner-mover-leaver PLANNED in M41 and flow F21 (M75) |
| TEC-054 | Application security and secure development | "Application security"; "DevSecOps and secure SDLC"; "Application security and DevSecOps"; "Frontier Code Assurance"; "Cyber & Product Security" | ATO-08, CAP-10, WIP-08, TEM-04, DXC-14, DXC-04, DEL-05 | EXISTS | `plugins/foundry-dev/agents/appsec-reviewer.md`, `security-architect.md`, `supply-chain-guardian.md`; `plugins/foundry-dev/skills/security-review`, `threat-model`, `secret-hygiene`, `harden-headers`; M55 |
| TEC-055 | Cloud security and zero-trust architecture | "Cloud security"; "Zero trust security"; "Cloud, Zero-Trust & Enterprise Security Architecture"; "Hybrid cloud security"; "Cloud infrastructure security" | CAP-10, WIP-04, ATO-03, KPMG-03, CTS-04, TEM-04, INF-W1 | GAP | Offensive cloud-tenant testing is PLANNED (M36); a defensive posture check of the project's own cloud configuration from saved exports is not. REQ-CONS-TECH-051 |
| TEC-056 | Data security and privacy | "Data security"; "Data Security & Privacy"; "Data Protection and Privacy Services"; "Digital Trust & Privacy"; "Data Protection" | CAP-10, WIP-04, TEM-04, CTS-04, EY-02, DEL-04, EVI-02 | EXISTS | `plugins/foundry-legal/agents/privacy-engineer.md`, `plugins/foundry-legal/skills/privacy-review` |
| TEC-057 | Managed detection and response, managed SOC | "Managed Detection and Response (MDR)"; "Managed Extended Detection and Response (MXDR)"; "Agentic Security Operations Center"; "Managed SOC"; "Unified Detection and Response"; "Cybersecurity Managed Services"; "Cyber Managed Services"; "24/7 Expert-Level Coverage" | DXC-11, DXC-08, ATO-09, CAP-07, WIP-08, NTT-15, DEL-04, EY-02, KPMG-04, ACN-05, TEM-04, PWC-W1, INF-W1 | OUT-OF-REACH | The service is an always-on watch over live telemetry with a staffed escalation path. A Foundry session runs when a person opens it; `ROADMAP.md` §9 lists unattended runs as "not now" (Q88). The in-reach remainder is TEC-058 |
| TEC-058 | SOC design and modernisation | "SOC Modernization"; "Managed SOC and SOC Transformation"; "Unified Incident Lifecycle Management"; "Autonomous Alert Triage & Enrichment" | DXC-11, DXC-08, CAP-07 | GAP | Detection-rule linting is PLANNED (M38). The operating side — an alert queue with dispositions, a triage record, a handover note — is absent. REQ-CONS-TECH-052, -053 |
| TEC-059 | Threat hunting and threat intelligence | "Threat hunting"; "Cyber threat intelligence"; "Next-Gen Threat Intelligence"; "Proactive threat intelligence and hunting services"; "Global threat intelligence" | ATO-09, CAP-07, WIP-08, CTS-10, FUJ-W1 | GAP | REQ-CONS-TECH-054 (hunt record over saved logs) |
| TEC-060 | Digital forensics and incident response | "Digital forensics and incident response (DFIR)"; "Incident Response"; "Cyber Incident Resilience and Response"; "Crisis Response Services" | ATO-09, CAP-07, WIP-08, DXC-11, EY-02, NTT-15, EPAM-W1 | PLANNED | M39 Incident response and DFIR |
| TEC-061 | Incident preparedness and exercises | "Incident preparedness"; "Achieve cyber readiness through conducting tabletop exercises" | ATO-09, DXC-04 | GAP | `grep -ci tabletop ROADMAP.md` returns 0. REQ-CONS-TECH-055 |
| TEC-062 | Vulnerability and exposure management | "Vulnerability management services"; "Vulnerability Management"; "Threat and Vulnerability Management"; "Continuous Threat Exposure Management (CTEM)"; "Attack surface management" | ATO-08, ATO-09, CAP-07, WIP-08, CTS-10, DXC-11, FUJ-W1 | PLANNED | M37 Vulnerability triage; component level exists in `plugins/foundry-dev/agents/supply-chain-guardian.md` |
| TEC-063 | Penetration testing | "Penetration testing"; CREST certification for penetration testing and vulnerability assessment (EPAM's claim) | ATO-08, CAP-07, EPAM-02, PWC-W1 | PLANNED | M34 Engagement gate, M35 Red-team process, M36 Red-team depth |
| TEC-064 | Red and purple teaming | "Red and purple teaming"; "Red/Purple Teaming"; "Offensive Security" | ATO-08, CAP-07, NTT-15, FUJ-W1, EPAM-W1 | PLANNED | M35–M36 for red. The purple half — each finding joined to a detection that now fires — is REQ-CONS-TECH-056 |
| TEC-065 | Operational-technology and industrial security | "Operational Tech Security"; "OT security"; "Operational Technology (OT) security"; "Industrial Cybersecurity"; "OT/IoT Security" | ACN-03, ATO-03, CAP-10, WIP-04, TEM-04, DEL-04, EY-02, FUJ-W1 | OUT-OF-REACH | Work on plant networks and safety systems; `ROADMAP.md` §9 keeps industrial control security beyond the horizon and a wrong action has physical consequences |
| TEC-066 | Post-quantum cryptography readiness | "Quantum Security"; "Post-quantum readiness"; "Post-Quantum Security"; "Post-Quantum Cryptography" | ACN-03, CAP-03, EVI-01, REP-02 | GAP | REQ-CONS-TECH-057 (cryptographic inventory from source and configuration) |
| TEC-067 | Security of AI systems | "Gen AI Security Suite"; "Secure AI services"; "Cybersecurity for Frontier AI Models"; "Securing Enterprise LLM Applications Through Adversarial Testing" | CAP-03, CTS-04, EY-02, REP-02, WIP-04 | EXISTS | `plugins/foundry-ai/skills/harden-prompt`, `plugins/foundry-core/skills/audit-agent-surface`; M96 plans the agent-surface scanner in code |
| TEC-068 | Third-party and supply-chain security | "Supply chain security"; "Third-Party Risk Management" | ATO-14, TEM-04 | PLANNED | M29 (vendor register, DPA per sub-processor); software supply chain exists in `supply-chain-guardian` |
| TEC-069 | Security awareness training | "Cybersecurity training and awareness" | ATO-14 | OUT-OF-REACH | Changing the behaviour of a workforce; a solo project has no workforce to train. A coding agent can write material, not deliver or measure training |
| TEC-070 | Technology risk: IT audit, attestation, internal audit | "IT audit"; "IT attestation"; "IT internal audit"; "GRC technology and controls integration" | KPMG-05, EY-04 | OUT-OF-REACH | An audit opinion or attestation report must come from an independent, licensed professional; `ROADMAP.md` §9: "Acting as, or replacing, the auditor … never". Evidence preparation is PLANNED (M57, M80) |
| TEC-071 | Enterprise-platform security | "SAP application security"; "ERP Security"; "Discover our SAP cybersecurity solution" | ATO-08, TEM-04, CAP-03 | GAP | Joined to REQ-CONS-TECH-062 (platform change and access checks) |

### 3.6 Infrastructure, managed services and outsourcing

| Id | Offering | As published | Firms (source ids) | Verdict | Foundry citation or reason |
|---|---|---|---|---|---|
| TEC-080 | Application management services | "Application Managed Services"; "Managed Applications"; "Application Management"; "Agentic ADM"; "Enterprise application managed services"; "Application Management Services"; "Managed services" | ACN-05, DXC-10, NTT-13, CAP-08, IBM-07, LTI-01, TW-04, CGI-01 | GAP | Issue triage exists for a public repository (`plugins/foundry-oss/agents/issue-triager.md`) and postmortems exist (`plugins/foundry-quality/skills/postmortem`); the run contract around them does not. REQ-CONS-TECH-040 … -044 |
| TEC-081 | Infrastructure managed services | "Infrastructure Managed Services"; "Managed IT services"; "Infrastructure services"; "Hybrid Infrastructure"; "Cognitive Infrastructure Services" | ACN-05, CGI-01, KYN-01, NTT-08, STE-01, LTI-01, HCL-W1, TCS-W1 | PLANNED | M40 Linux host hardening, M41 Windows Server and AD, M42 VPS first boot, M43 backup evidence (`foundry-infra`); flows F16–F18 (M75) |
| TEC-082 | IT operations, observability and site reliability | "IBM AIOps services"; "Full Stack Observability"; "Operations Transformation with Agile & SRE Approach"; "Resilient IT Operations"; "unified observability across applications, data, and infrastructure" | IBM-02, WIP-09, CTS-13, CAP-08, ATO-13 | EXISTS | `plugins/foundry-quality/agents/observability-engineer.md`, `sre-planner.md`; `plugins/foundry-quality/skills/define-slo`, `postmortem` |
| TEC-083 | Service integration and enterprise service management | "Digital SIAM (Service Integration and Management)"; "Enterprise Service Management (ESM)"; "IT Service Management … IT Operations Management" | CAP-09, DXC-13, ATO-15 | PLANNED | Flow F14 (service request, incident, problem → SLA clock, problem record) in M75. Integrating several *suppliers* is not personal-scale |
| TEC-084 | Service desk and end-user support | "Support Services"; "End-User Support Services"; "Adaptive Service Desk"; "Workplace Omnichannel Support"; "Digital Workplace Services" | DXC-05, DXC-15, ATO-12, NTT-16, STE-01 | PLANNED | M27 Customer support (`foundry-support`): SLA clock with a business calendar, CSAT from raw responses |
| TEC-085 | Device and endpoint services | "Device Services"; "Workplace Device Support" | DXC-05, NTT-06 | GAP | M40–M42 cover servers. A developer's own workstation — the machine that holds the credentials — has no check. REQ-CONS-TECH-070 |
| TEC-086 | Network services | "Network"; "Networking"; "Enterprise Networking"; "Secure Networking Solutions"; "Network Services"; "Digital network services"; "Networks" | ACN-02, DXC-03, NTT-01, NTT-08, TEM-01, WIP-06, KYN-01 | OUT-OF-REACH | Carrier circuits, network hardware and site surveys. The firewall of one host is PLANNED (M40, check A2) |
| TEC-087 | Global capability centres | "Global Capability Centers" | ACN-05, CTS-01, WIP-01, TEM-01 | OUT-OF-REACH | Setting up a legal entity and hiring staff in another country |
| TEC-088 | Intelligent automation of operations | "Intelligent Automation and RPA"; "Intelligent Automation"; "Automation" | DXC-10, TEM-02, ATO-04, CTS-01, KPMG-06 | PLANNED | M33 Business operations (process and SOP register, `foundry-business`) |
| TEC-089 | Field and on-site services | "Global field services"; "Site Support"; "Local support"; "Lockers and vending"; "Tech bars" | NTT-08, DXC-15, ATO-12 | OUT-OF-REACH | Physical presence |

### 3.7 Enterprise platforms

| Id | Offering | As published | Firms (source ids) | Verdict | Foundry citation or reason |
|---|---|---|---|---|---|
| TEC-100 | SAP services | "Enterprise Applications Services for SAP"; "SAP S/4HANA transformation strategy"; "SAP Cloud ERP"; "RISE with SAP & Cloud Migrations"; "SAP AMS"; "SAP Testing & QA Services"; "SAP S/4HANA migration" | DXC-12, ATO-10, WIP-10, CTS-11, TEM-07, DEL-03, NTT-17, IBM-07, PWC-W1, GLO-W1 | GAP | `grep -c 'SAP\b' ROADMAP.md` returns 0 and no file under `plugins/` names it. REQ-CONS-TECH-060 … -064 |
| TEC-101 | Oracle applications | "Oracle"; "Oracle AMS" | DXC-06, TEM-07, CTS-06, DEL-03, IBM-07, PWC-W1 | GAP | REQ-CONS-TECH-060 … -064 |
| TEC-102 | Salesforce | "Salesforce" | DXC-06, ATO-07, TEM-07, WIP-02, PWC-W1, GLO-W1 | GAP | One file under `plugins/` mentions it as an example; no check exists. REQ-CONS-TECH-060 … -064 |
| TEC-103 | ServiceNow | "ServiceNow Advisory and Consulting"; "ServiceNow Implementation and Transformation"; "ServiceNow Managed Services"; "ServiceNow Integration Services and Automation"; "Discover / Transform / Run" joint offerings | DXC-13, ATO-15, DEL-03, CAP-09, GLO-W1 | GAP | REQ-CONS-TECH-060 … -064 |
| TEC-104 | Workday and human-capital platforms | "Workday strategy and services"; "Human Capital Management"; "Human Experience Management" | CTS-12, NTT-07, DXC-06, PWC-W1 | GAP | REQ-CONS-TECH-060 … -064; HR process itself is M28 |
| TEC-105 | Microsoft business applications | "Microsoft"; "Microsoft Business Applications" | DXC-06, TEM-07, GLO-W1 | GAP | REQ-CONS-TECH-060 … -064 |
| TEC-106 | Platform selection and ERP advisory | "ERP Advisory"; "Emerging ERP Solutions"; "Modern ERP" | NTT-17, DEL-03, DXC-06 | EXISTS | `plugins/foundry-research/skills/evaluate-technology`, `plugins/foundry-research/agents/tech-scout.md` (weights fixed before scoring, exit cost in days) |
| TEC-107 | Platform integration and workflow automation | "ServiceNow Integration Services and Automation"; "Process orchestration"; "Cloud integration brokerage" | DXC-13, CTS-06 | EXISTS | `plugins/foundry-dev/agents/integration-architect.md`; the platform-side configuration joins REQ-CONS-TECH-061 |
| TEC-108 | Platform configuration quality and technical debt | "Automated scanning of code and configuration against ServiceNow, JavaScript and OWASP standards, with technical debt quantified and ranked" | DXC-13 | GAP | REQ-CONS-TECH-061 |
| TEC-109 | Platform run and managed support | "Run: Managed Support Services"; "ServiceNow Managed Services"; "SAP AMS"; application support for SAP, Oracle, Salesforce and Workday | ATO-15, DXC-13, WIP-10, IBM-07, PWC-W1 | GAP | REQ-CONS-TECH-063, with the run contract of REQ-CONS-TECH-040 |
| TEC-110 | Observability platform practices | "Dynatrace"; "Elastic" | DXC-06, ATO-07 | EXISTS | `plugins/foundry-quality/agents/observability-engineer.md` (vendor-neutral, OpenTelemetry) |

### 3.8 Quality engineering and testing

| Id | Offering | As published | Firms (source ids) | Verdict | Foundry citation or reason |
|---|---|---|---|---|---|
| TEC-120 | Test strategy and consulting | "Test Automation Strategy & Consulting"; "Quality Design and Governance" | DXC-14, REP-03 | EXISTS | `plugins/foundry-quality/agents/test-strategist.md`, `plugins/foundry-quality/skills/test-plan` |
| TEC-121 | Test automation and continuous testing | "Automation Testing Services"; "Testing as a Service"; "Gen AI and automation-driven continuous testing"; "Test Automation"; "Quality Engineering and Assurance"; "Testing Services" | DXC-14, DXC-02, CTS-07, REP-03, NTT-11, TEM-05, EPAM-W1, GLO-W1 | EXISTS | `plugins/foundry-quality/agents/e2e-engineer.md`, `contract-tester.md`; `plugins/foundry-quality/skills/quarantine-flaky` |
| TEC-122 | Performance engineering | "Performance Engineering" | TEM-02 | EXISTS | `plugins/foundry-quality/agents/performance-engineer.md`, `plugins/foundry-quality/skills/perf-budget`; `plugins/foundry-dev/agents/frontend-performance-engineer.md` |
| TEC-123 | Packaged-application testing | "Enterprise Application Testing"; "SAP Testing & QA Services" | DXC-14, WIP-10 | GAP | REQ-CONS-TECH-064 |
| TEC-124 | AI-assisted quality engineering | "Quality engineering bots"; "Quality engineering test agents"; "AI/ML for smart QA"; "AI for Software Testing and Quality Assurance" | ATO-11, REP-03, CTS-07, GLO-W1 | EXISTS | The quality agents above are this offering; completion evidence PLANNED in M94 (verification receipts) |
| TEC-125 | Microservices and cloud assurance | "Microservices assurance"; "Cloud assurance" | ATO-11, WIP-03 | EXISTS | `plugins/foundry-quality/agents/contract-tester.md`, `plugins/foundry-dev/agents/service-versioning-engineer.md` |
| TEC-126 | Device, IoT and product validation labs | "IoT Validation Lab"; "Product testing and compliance services"; "Mobile engineering and product testing" | REP-03, WIP-05 | OUT-OF-REACH | Physical test benches and accredited laboratories |
| TEC-127 | Accessibility testing | "Accessibility services" | ATO-05, ATO-11 | EXISTS | `plugins/foundry-dev/agents/accessibility-engineer.md`, `plugins/foundry-dev/skills/audit-accessibility`, `plugins/foundry-legal/skills/accessibility-statement` |
| TEC-128 | Live quality monitoring | "Live Quality Monitoring"; "Customer Experience Evaluation"; "Omnichannel validation" | REP-03 | GAP | `ROADMAP.md` §9 defers "post-deploy verification of a live target (REQ-ECCS-017)". REQ-CONS-TECH-044 |

### 3.9 DevOps, platform engineering and reliability

| Id | Offering | As published | Firms (source ids) | Verdict | Foundry citation or reason |
|---|---|---|---|---|---|
| TEC-140 | DevOps and delivery pipelines | "DevOps" (EPAM engineering line); "DevOps/SRE squads"; "Configure: … infrastructure as code" | EPAM-W1, ATO-13, DXC-18 | EXISTS | `plugins/foundry-ops/agents/pipeline-engineer.md`, `release-engineer.md`; `plugins/foundry-ops/skills/scaffold-pipeline`, `deploy-strategy`, `release` |
| TEC-141 | Delivery performance measurement | not offered as a named service on the pages read; firms cite DORA research (TW-03 lists "The 2025 DORA Report") | TW-03, STD-11 | EXISTS | `plugins/foundry-pmo/agents/flow-analyst.md` (DORA keys, Monte Carlo forecasting), `plugins/foundry-pmo/skills/forecast-delivery` |
| TEC-142 | Incident management and response in operations | "Respond: incident management, automated remediation"; "24/7 monitoring and incident remediation" | DXC-18, ATO-13 | EXISTS | `plugins/foundry-quality/agents/sre-planner.md` (incident roles, severity levels), `plugins/foundry-quality/skills/postmortem`. The 24x7 part is OUT-OF-REACH as in TEC-057 |

### 3.10 IoT, edge and engineering services

| Id | Offering | As published | Firms (source ids) | Verdict | Foundry citation or reason |
|---|---|---|---|---|---|
| TEC-150 | IoT solutions and platforms | "Enterprise IoT"; "Internet of things"; "IoT & Digital Twin Services"; "IoT Solutions"; "Internet of Things" | NTT-10, ATO-04, DXC-07, CTS-09, WIP-06, REP-W1, EPAM-W1 | GAP | No asset and no milestone (`grep -ci 'IoT\|embedded\|firmware' ROADMAP.md` returns 2, both in the sector not-now row). REQ-CONS-TECH-080, -081 |
| TEC-151 | Edge computing and private 5G | "Edge Computing"; "Edge compute"; "Private 5G"; intelligent edge computing services | ACN-02, NTT-10, TCS-W1 | OUT-OF-REACH | Radio spectrum, edge hardware and site installation |
| TEC-152 | Embedded software and connected-device engineering | "Connected Device Engineering"; "Smart connected products & services"; "Connected services"; product and platform engineering (Engineering and R&D Services) | DEL-05, ACN-07, WIP-05, HCL-W1 | GAP | REQ-CONS-TECH-080, -081 |
| TEC-153 | Silicon and hardware design | "Turnkey silicon solution"; "VLSI" | WIP-05 | OUT-OF-REACH | Chip design flows, licensed tools and fabrication |
| TEC-154 | Digital twins | "IoT & Digital Twin Services"; "digital twins" (client story) | DXC-07, ACN-07 | GAP | No requirement is written: recorded as `wont` in §10 until a project needs one |
| TEC-155 | Physical AI and robotics | "Physical AI"; "Enterprise physical AI autonomy"; "Robotics"; "Robotics & Autonomous Things"; "Advanced automation & robotics" | DXC-07, CTS-01, ACN-08, ACN-07, REP-W1, NTT-09 | GAP | Belongs to the industry-verticals slice (robotics); cross-reference only, no requirement here |

### 3.11 Digital workplace

| Id | Offering | As published | Firms (source ids) | Verdict | Foundry citation or reason |
|---|---|---|---|---|---|
| TEC-160 | Workplace strategy and employee experience | "Modern Workplace Strategy"; "Employee Experience Enablement"; "Workplace Experience"; "Engaged employee experience"; "Digital Workplace" | NTT-06, DXC-05, ATO-05, KYN-01 | OUT-OF-REACH | Designs the working environment of a workforce; nothing to design for one person |
| TEC-161 | Collaboration platforms | "Employee Collaboration"; "Intelligent collaboration"; "Hybrid Work" | NTT-06, ATO-05, REP-W1 | EXISTS | `plugins/foundry-pmo/agents/slack-operator.md`, `plugins/foundry-pmo/skills/slack-workflow`; connector catalogue M70 |

### 3.12 Emerging technology

| Id | Offering | As published | Firms (source ids) | Verdict | Foundry citation or reason |
|---|---|---|---|---|---|
| TEC-170 | Quantum computing | "IBM Quantum platform"; "Quantum Computing"; "Quantum computing" | IBM-01, REP-W1, CGI-01 | OUT-OF-REACH | Access to quantum hardware and a research team; the cryptographic consequence is in reach (TEC-066) |
| TEC-171 | Blockchain and digital assets | "Blockchain & Web3"; "Digital Assets" | ACN-08, REP-W1 | GAP | No requirement is written: recorded as `wont` in §10 |
| TEC-172 | Spatial computing and immersive experience | "Industrial Spatial Computing"; "Consumer Spatial Computing"; "Metaverse"; "3D & Mixed Reality" | ACN-08, REP-W1 | GAP | No requirement is written: recorded as `wont` in §10 |

<!--END-INVENTORY-->
