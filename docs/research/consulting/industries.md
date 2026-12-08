# Industry verticals — consulting-firm offerings as Foundry requirements

Slice: INDUSTRY VERTICALS (shared brief `.foundry/scratch/2026-12-08/CONSULTING-BRIEF.md`).
Requirement prefix: `REQ-CONS-IND`. Branch `research/consulting-industries`. Retrieval date for
every source in this document: **2026-12-08** (the date each fetch command wrote into the ledger).

<!--COUNTS-->

## 1. Method and sources

### 1.1 Rules applied

- A firm's service, structure or offering is stated here only when it was read on 2026-12-08 on a
  page that firm publishes. Each statement carries a source id from §1.3. Nothing about a firm
  comes from recall.
- A standard or regulation is named with its designation and publisher. An **edition, date,
  class or threshold is given only where it was read on 2026-12-08** on the publisher's page, in
  the regulation text or in a regulator's database; the source id follows it. Everywhere else the
  designation stands alone and is marked "edition not read".
- Role names, engagement steps, inputs and controls are **not published** on most of the offering
  pages retrieved. Where a page states them, the row cites it. Where it does not, the cell is the
  analyst's normalisation and is marked *(norm.)*; it is a reading aid, not a claim about a firm.
- Retrieval used `curl` with a browser-style User-Agent string carrying no personal identifier, and
  the WebFetch tool as a second route. A host that answered 403, a bot challenge or no data was
  **not** approached through an archive or another route; it is recorded as "not retrieved".
- Counts in this document are taken by command; the commands are in §12.

### 1.2 Firms covered

Twenty-three firms have at least one page retrieved; four firms the brief names could not be
retrieved at all and are listed so that nobody reads their absence as "no offering".

| Firm | Home region | Type | Pages retrieved | Status |
|---|---|---|---|---|
| Accenture | Ireland / global | consulting and SI | ACN-IND, ACN-HEALTH, ACN-LS, ACN-INDEQ, ACN-IX, ACN-BANK, ACN-PUB, ACN-AUTO, ACN-AD, ACN-UTIL, ACN-RETAIL, ACN-CM, ACN-INS, ACN-CAPM, ACN-TRAVEL, ACN-ENERGY, ACN-CGS | retrieved |
| Deloitte | UK / global network | professional services | DEL-IND, DEL-HC, DEL-LS, DEL-IPC, DEL-RE | retrieved |
| EY | UK / global network | professional services | EY-IND, EY-HEALTH, EY-LS, EY-IP | retrieved |
| KPMG | UK-NL / global network | professional services | KPMG-IND, KPMG-HC, KPMG-LS, KPMG-IM | retrieved |
| BCG | USA | strategy | BCG-IND (WebFetch) | retrieved (index only) |
| Bain & Company | USA | strategy | BAIN-IND, BAIN-HC, BAIN-IME, BAIN-AGRI, BAIN-CONS | retrieved |
| Capgemini, incl. Capgemini Engineering | France | consulting, SI, engineering | CAP-IND, CAP-HC, CAP-LS, CAP-MFG, CAP-II, CAP-PUB, CAP-AUTO, CAP-AD, CAP-EU, CAP-TEL, CAP-BANK, CAPE-BRAND (WebFetch) | retrieved |
| IBM (industry solutions, IBM Consulting) | USA | technology and consulting | IBM-IND, IBM-HC, IBM-MFG | retrieved |
| DXC Technology | USA | SI | DXC-IND, DXC-HC, DXC-LS, DXC-MFG, DXC-INS, DXC-BANK, DXC-PUB, DXC-AUTO, DXC-TT | retrieved |
| NTT DATA | Japan | SI | NTT-IND, NTT-HC, NTT-LS, NTT-MFG | retrieved |
| Wipro | India | SI and engineering | WIP-IND, WIP-HC, WIP-MD, WIP-LS, WIP-ENG, WIP-MFG | retrieved |
| HCLTech | India | SI and engineering | HCL-HOME, HCL-LSH, HCL-ENG, HCL-MFG, HCL-PHYS | retrieved (industries index 404; taxonomy read from the home navigation) |
| Cognizant | USA | SI | CTS-IND, CTS-HC, CTS-LS, CTS-MFG | retrieved |
| CGI | Canada | SI | CGI-IND, CGI-HEALTH, CGI-LS, CGI-MFG, CGI-BANK, CGI-GOV, CGI-SPACE, CGI-UTIL | retrieved |
| Atos | France | SI | ATOS-IND, ATOS-HLS, ATOS-MFG | retrieved |
| Sopra Steria | France | SI | SOPRA-IND | retrieved (index only) |
| IQVIA | USA | life-sciences specialist | IQV-SOL, IQV-RD, IQV-COMP, IQV-REG, IQV-QUAL, IQV-RWE | retrieved |
| Bertrandt | Germany | engineering services | BER-IND, BER-ROBO, BER-MED, BER-SMART, BER-AUTO, BER-CAREERS | retrieved |
| Akkodis | Switzerland (Adecco Group brand, as the page presents it) | engineering services | AKK-IND, AKK-LSH, AKK-MFG, AKK-ROBO | retrieved |
| L&T Technology Services (LTTS) | India | engineering services | LTTS-IND, LTTS-MED, LTTS-I40, LTTS-IM, LTTS-AUTO | retrieved |
| Cyient | India | engineering services | CYI-IND, CYI-HLS, CYI-AD, CYI-RAIL | retrieved |
| Expleo | France | engineering services | EXPLEO-IND, EXPLEO-LS, EXPLEO-AERO | retrieved |
| Reply | Italy | SI | REPLY-HOME, REPLY-ROBO (WebFetch) | retrieved (robotics practice and home page; industries index 404) |
| Tata Elxsi | India | engineering services | ELXSI-HOME | home page headlines only; no offering row rests on it alone |
| **PwC** | UK / global network | professional services | PWC-IND, PWC-US-IND, PWC-UK-IND | **not retrieved** (HTTP 403 on three hosts, curl and WebFetch) |
| **McKinsey & Company** | USA | strategy | MCK-IND | **not retrieved** (no response, curl and WebFetch, three attempts) |
| **Infosys** | India | SI | INFY-IND | **not retrieved** (HTTP 403, curl and WebFetch) |
| **TCS** | India | SI | TCS-IND | **not retrieved** (HTTP 403, curl and WebFetch) |
| Alten | France | engineering services | ALT-SEC | not retrieved (HTTP 403) |
| Tech Mahindra | India | SI | TM-IND, TM-HOME | not retrieved (HTTP 202 challenge page) |
| EPAM | USA | engineering services | EPAM-IND | not retrieved (HTTP 403) |
| Fujitsu | Japan | SI | FUJ-IND | not retrieved (HTTP 429) |

The four firms in bold are named in the brief. No statement in this document describes them.
Open question Q1 asks the maintainer how to close that gap.

### 1.3 Source ledger — firm pages

Generated from the fetch ledgers (`id`, URL, HTTP status, bytes, date). "retrieved" means HTTP 200
with a body over 12 000 bytes; a 200 with a shorter body is flagged, because several hosts answer
200 with a challenge or an error page.

| Id | URL | HTTP | Bytes | Date | Status |
|---|---|---|--:|---|---|
| ACN-IND | https://www.accenture.com/us-en/industries | 200 | 241020 | 2026-12-08 | retrieved |
| AKK-IND | https://www.akkodis.com/en/industries | 200 | 1078269 | 2026-12-08 | retrieved |
| ALT-SEC | https://www.alten.com/sectors/ | 403 | 1355 | 2026-12-08 | not retrieved |
| ATOS-IND | https://atos.net/en/industries | 200 | 91889 | 2026-12-08 | retrieved |
| BAIN-IND | https://www.bain.com/industry-expertise/ | 200 | 179731 | 2026-12-08 | retrieved |
| BCG-IND | https://www.bcg.com/industries | 403 | 375 | 2026-12-08 | not retrieved |
| BER-IND | https://www.bertrandt.com/en/industries | 200 | 69656 | 2026-12-08 | retrieved |
| CAP-IND | https://www.capgemini.com/industries/ | 200 | 270140 | 2026-12-08 | retrieved |
| CAPE-ENG | https://www.capgemini.com/services/engineering/ | 404 | 212680 | 2026-12-08 | not retrieved |
| CGI-IND | https://www.cgi.com/en/industries | 200 | 102731 | 2026-12-08 | retrieved |
| CTS-IND | https://www.cognizant.com/us/en/industries | 200 | 43053 | 2026-12-08 | retrieved |
| CYI-IND | https://www.cyient.com/industries | 200 | 89269 | 2026-12-08 | retrieved |
| DEL-IND | https://www.deloitte.com/global/en/Industries.html | 200 | 314640 | 2026-12-08 | retrieved |
| DXC-IND | https://dxc.com/us/en/industries | 200 | 250071 | 2026-12-08 | retrieved |
| ELXSI-IND | https://www.tataelxsi.com/industries | 404 | 6603 | 2026-12-08 | not retrieved |
| EPAM-IND | https://www.epam.com/industries | 403 | 5206 | 2026-12-08 | not retrieved |
| EXPLEO-IND | https://expleo.com/global/en/industries/ | 200 | 942971 | 2026-12-08 | retrieved |
| EY-IND | https://www.ey.com/en_gl/industries | 200 | 410116 | 2026-12-08 | retrieved |
| FUJ-IND | https://global.fujitsu/en-global/industries | 429 | 25117 | 2026-12-08 | not retrieved |
| HCL-IND | https://www.hcltech.com/industries | 404 | 154771 | 2026-12-08 | not retrieved |
| IBM-IND | https://www.ibm.com/industries | 200 | 229060 | 2026-12-08 | retrieved |
| INFY-IND | https://www.infosys.com/industries.html | 403 | 388 | 2026-12-08 | not retrieved |
| IQV-SOL | https://www.iqvia.com/solutions | 200 | 556657 | 2026-12-08 | retrieved |
| KPMG-IND | https://kpmg.com/xx/en/what-we-do/industries.html | 200 | 200841 | 2026-12-08 | retrieved |
| LTTS-IND | https://www.ltts.com/industry | 200 | 164939 | 2026-12-08 | retrieved |
| MCK-IND | https://www.mckinsey.com/industries | no response | 0 | 2026-12-08 | not retrieved |
| NTT-IND | https://www.nttdata.com/global/en/industries | 200 | 63585 | 2026-12-08 | retrieved |
| PWC-IND | https://www.pwc.com/gx/en/industries.html | 403 | 398 | 2026-12-08 | not retrieved |
| REPLY-IND | https://www.reply.com/en/industries | 404 | 73816 | 2026-12-08 | not retrieved |
| SOPRA-IND | https://www.soprasteria.com/industries | 200 | 113610 | 2026-12-08 | retrieved |
| TCS-IND | https://www.tcs.com/what-we-do/industries | 403 | 398 | 2026-12-08 | not retrieved |
| TM-IND | https://www.techmahindra.com/industries/ | 202 | 2466 | 2026-12-08 | not retrieved |
| WIP-IND | https://www.wipro.com/industries/ | 200 | 219240 | 2026-12-08 | retrieved |
| AKK-ROBO | https://www.akkodis.com/en/services | 200 | 1070433 | 2026-12-08 | retrieved |
| ALT-SITEMAP | https://www.alten.com/sitemap_index.xml | 403 | 1400 | 2026-12-08 | not retrieved |
| ELXSI-HOME | https://www.tataelxsi.com/ | 200 | 105657 | 2026-12-08 | retrieved |
| EPAM-SITEMAP | https://www.epam.com/sitemap.xml | 403 | 5216 | 2026-12-08 | not retrieved |
| FUJ-HOME | https://global.fujitsu/en-global | 429 | 25117 | 2026-12-08 | not retrieved |
| HCL-HOME | https://www.hcltech.com/ | 200 | 196896 | 2026-12-08 | retrieved |
| INFY-SITEMAP | https://www.infosys.com/sitemap.xml | 403 | 384 | 2026-12-08 | not retrieved |
| PWC-SITEMAP | https://www.pwc.com/gx/en/sitemap.xml | 403 | 394 | 2026-12-08 | not retrieved |
| PWC-UK-IND | https://www.pwc.co.uk/industries.html | 403 | 390 | 2026-12-08 | not retrieved |
| PWC-US-IND | https://www.pwc.com/us/en/industries.html | 403 | 398 | 2026-12-08 | not retrieved |
| REPLY-HOME | https://www.reply.com/en | 200 | 288438 | 2026-12-08 | retrieved |
| TCS-SITEMAP | https://www.tcs.com/sitemap.xml | 403 | 380 | 2026-12-08 | not retrieved |
| TM-HOME | https://www.techmahindra.com/ | 202 | 2466 | 2026-12-08 | not retrieved |
| ACN-BANK | https://www.accenture.com/us-en/industries/banking | 200 | 316542 | 2026-12-08 | retrieved |
| ACN-HEALTH | https://www.accenture.com/us-en/industries/health | 200 | 279207 | 2026-12-08 | retrieved |
| ACN-INDEQ | https://www.accenture.com/us-en/industries/industrial-equipment | 200 | 279030 | 2026-12-08 | retrieved |
| ACN-IX | https://www.accenture.com/us-en/services/industry-x | 200 | 304599 | 2026-12-08 | retrieved |
| ACN-LS | https://www.accenture.com/us-en/industries/life-sciences | 200 | 275292 | 2026-12-08 | retrieved |
| ACN-PUB | https://www.accenture.com/us-en/industries/public-service | 200 | 315281 | 2026-12-08 | retrieved |
| AKK-LSH | https://www.akkodis.com/en/industries/life-science-healthcare | 200 | 2324061 | 2026-12-08 | retrieved |
| AKK-MFG | https://www.akkodis.com/en/industries/manufacturing-logistics | 200 | 2332281 | 2026-12-08 | retrieved |
| ATOS-HLS | https://atos.net/en/industries/healthcare-life-sciences | 200 | 155551 | 2026-12-08 | retrieved |
| ATOS-MFG | https://atos.net/en/industries/manufacturing | 200 | 149195 | 2026-12-08 | retrieved |
| BAIN-HC | https://www.bain.com/industry-expertise/healthcare/ | 200 | 225337 | 2026-12-08 | retrieved |
| BAIN-IME | https://www.bain.com/industry-expertise/industrial-machinery-equipment/ | 200 | 230109 | 2026-12-08 | retrieved |
| BER-MED | https://www.bertrandt.com/en/industries/medical-technology | 200 | 82535 | 2026-12-08 | retrieved |
| BER-ROBO | https://www.bertrandt.com/en/industries/robotics | 200 | 73470 | 2026-12-08 | retrieved |
| BER-SMART | https://www.bertrandt.com/en/smart-industry | 200 | 80285 | 2026-12-08 | retrieved |
| CAP-HC | https://www.capgemini.com/industries/healthcare/ | 200 | 292482 | 2026-12-08 | retrieved |
| CAP-II | https://www.capgemini.com/services/intelligent-industry/ | 200 | 334555 | 2026-12-08 | retrieved |
| CAP-LS | https://www.capgemini.com/industries/life-sciences/ | 200 | 510361 | 2026-12-08 | retrieved |
| CAP-MFG | https://www.capgemini.com/industries/manufacturing/ | 200 | 285671 | 2026-12-08 | retrieved |
| CAPE-EMB | https://www.capgemini.com/services/capgemini-engineering/embedded-systems-engineering/ | 404 | 213452 | 2026-12-08 | not retrieved |
| CAPE-MIO | https://www.capgemini.com/services/capgemini-engineering/manufacturing-and-industrial-operations/ | 404 | 213474 | 2026-12-08 | not retrieved |
| CGI-HEALTH | https://www.cgi.com/en/health | 200 | 121043 | 2026-12-08 | retrieved |
| CGI-LS | https://www.cgi.com/en/life-sciences | 200 | 122990 | 2026-12-08 | retrieved |
| CGI-MFG | https://www.cgi.com/en/manufacturing | 200 | 125498 | 2026-12-08 | retrieved |
| CTS-HC | https://www.cognizant.com/us/en/industries/healthcare-technology-solutions | 200 | 75946 | 2026-12-08 | retrieved |
| CTS-LS | https://www.cognizant.com/us/en/industries/life-sciences-technology-solutions | 200 | 94027 | 2026-12-08 | retrieved |
| CTS-MFG | https://www.cognizant.com/us/en/industries/manufacturing-technology-solutions | 200 | 46790 | 2026-12-08 | retrieved |
| CYI-HLS | https://www.cyient.com/healthcare-life-sciences | 200 | 53452 | 2026-12-08 | retrieved |
| DEL-HC | https://www.deloitte.com/global/en/Industries/health-care/about.html | 200 | 335030 | 2026-12-08 | retrieved |
| DEL-IPC | https://www.deloitte.com/global/en/Industries/industrial-construction/about.html | 200 | 331392 | 2026-12-08 | retrieved |
| DEL-LS | https://www.deloitte.com/global/en/Industries/life-sciences/about.html | 200 | 313276 | 2026-12-08 | retrieved |
| DXC-HC | https://dxc.com/us/en/industries/healthcare-solutions | 200 | 288383 | 2026-12-08 | retrieved |
| DXC-LS | https://dxc.com/us/en/industries/life-sciences-solutions | 200 | 283680 | 2026-12-08 | retrieved |
| DXC-MFG | https://dxc.com/us/en/industries/manufacturing | 200 | 257349 | 2026-12-08 | retrieved |
| EXPLEO-LS | https://expleo.com/global/en/industries/life-sciences/ | 200 | 1175226 | 2026-12-08 | retrieved |
| EY-HEALTH | https://www.ey.com/en_gl/industries/health | 200 | 416263 | 2026-12-08 | retrieved |
| EY-IP | https://www.ey.com/en_gl/industries/industrial-products | 200 | 445978 | 2026-12-08 | retrieved |
| EY-LS | https://www.ey.com/en_gl/industries/life-sciences | 200 | 467544 | 2026-12-08 | retrieved |
| HCL-ENG | https://www.hcltech.com/engineering | 200 | 374084 | 2026-12-08 | retrieved |
| HCL-LSH | https://www.hcltech.com/life-sciences-healthcare-services | 200 | 218520 | 2026-12-08 | retrieved |
| HCL-MFG | https://www.hcltech.com/manufacturing-services | 200 | 224089 | 2026-12-08 | retrieved |
| IBM-HC | https://www.ibm.com/industries/healthcare | 200 | 236684 | 2026-12-08 | retrieved |
| IBM-MFG | https://www.ibm.com/industries/manufacturing | 200 | 194613 | 2026-12-08 | retrieved |
| IQV-COMP | https://www.iqvia.com/solutions/safety-regulatory-compliance | 200 | 563791 | 2026-12-08 | retrieved |
| IQV-QUAL | https://www.iqvia.com/solutions/safety-regulatory-compliance/quality-compliance | 200 | 544646 | 2026-12-08 | retrieved |
| IQV-RD | https://www.iqvia.com/solutions/research-and-development | 200 | 570535 | 2026-12-08 | retrieved |
| IQV-REG | https://www.iqvia.com/solutions/safety-regulatory-compliance/regulatory-compliance | 200 | 571080 | 2026-12-08 | retrieved |
| IQV-RWE | https://www.iqvia.com/solutions/real-world-evidence | 200 | 603644 | 2026-12-08 | retrieved |
| KPMG-HC | https://kpmg.com/xx/en/what-we-do/industries/healthcare.html | 200 | 360064 | 2026-12-08 | retrieved |
| KPMG-IM | https://kpmg.com/xx/en/what-we-do/industries/industrial-manufacturing.html | 200 | 238355 | 2026-12-08 | retrieved |
| KPMG-LS | https://kpmg.com/xx/en/what-we-do/industries/life-sciences.html | 200 | 226016 | 2026-12-08 | retrieved |
| LTTS-I40 | https://www.ltts.com/services/industry-4dot0 | 200 | 137828 | 2026-12-08 | retrieved |
| LTTS-IM | https://www.ltts.com/industry/industrial-products/manufacturing-material-handling | 200 | 159321 | 2026-12-08 | retrieved |
| LTTS-MED | https://www.ltts.com/industry/medical-devices | 200 | 200299 | 2026-12-08 | retrieved |
| NTT-HC | https://www.nttdata.com/global/en/industries/healthcare | 200 | 77863 | 2026-12-08 | retrieved |
| NTT-LS | https://www.nttdata.com/global/en/industries/life-sciences | 200 | 86131 | 2026-12-08 | retrieved |
| NTT-MFG | https://www.nttdata.com/global/en/industries/manufacturing | 200 | 92760 | 2026-12-08 | retrieved |
| WIP-ENG | https://www.wipro.com/engineering/ | 200 | 389503 | 2026-12-08 | retrieved |
| WIP-HC | https://www.wipro.com/healthcare/ | 200 | 209939 | 2026-12-08 | retrieved |
| WIP-LS | https://www.wipro.com/pharmaceutical-and-life-sciences/ | 200 | 249951 | 2026-12-08 | retrieved |
| WIP-MD | https://www.wipro.com/medical-devices/ | 200 | 152197 | 2026-12-08 | retrieved |
| WIP-MFG | https://www.wipro.com/process-and-industrial-manufacturing/ | 200 | 542359 | 2026-12-08 | retrieved |
| ACN-AD | https://www.accenture.com/us-en/industries/aerospace-defense | 200 | 288767 | 2026-12-08 | retrieved |
| ACN-AUTO | https://www.accenture.com/us-en/industries/automotive | 200 | 268075 | 2026-12-08 | retrieved |
| ACN-CAPM | https://www.accenture.com/us-en/industries/capital-markets | 200 | 285068 | 2026-12-08 | retrieved |
| ACN-CGS | https://www.accenture.com/us-en/industries/consumer-goods-services | 200 | 292897 | 2026-12-08 | retrieved |
| ACN-CM | https://www.accenture.com/us-en/industries/communications-media | 200 | 256417 | 2026-12-08 | retrieved |
| ACN-ENERGY | https://www.accenture.com/us-en/industries/energy | 200 | 327067 | 2026-12-08 | retrieved |
| ACN-INS | https://www.accenture.com/us-en/industries/insurance | 200 | 273240 | 2026-12-08 | retrieved |
| ACN-RETAIL | https://www.accenture.com/us-en/industries/retail | 200 | 318805 | 2026-12-08 | retrieved |
| ACN-TRAVEL | https://www.accenture.com/us-en/industries/travel | 200 | 264073 | 2026-12-08 | retrieved |
| ACN-UTIL | https://www.accenture.com/us-en/industries/utilities | 200 | 301461 | 2026-12-08 | retrieved |
| BAIN-AGRI | https://www.bain.com/industry-expertise/agribusiness/ | 200 | 215422 | 2026-12-08 | retrieved |
| BAIN-CONS | https://www.bain.com/industry-expertise/construction-infrastructure/ | 200 | 233086 | 2026-12-08 | retrieved |
| BER-AUTO | https://www.bertrandt.com/en/industries/automotive-industry | 200 | 82830 | 2026-12-08 | retrieved |
| CAP-AD | https://www.capgemini.com/industries/aerospace-and-defense/ | 200 | 452924 | 2026-12-08 | retrieved |
| CAP-AUTO | https://www.capgemini.com/industries/automotive/ | 200 | 585019 | 2026-12-08 | retrieved |
| CAP-BANK | https://www.capgemini.com/industries/banking-and-capital-markets/ | 200 | 478647 | 2026-12-08 | retrieved |
| CAP-EU | https://www.capgemini.com/industries/energy-and-utilities/ | 200 | 388809 | 2026-12-08 | retrieved |
| CAP-PUB | https://www.capgemini.com/industries/public-sector/ | 200 | 307157 | 2026-12-08 | retrieved |
| CAP-TEL | https://www.capgemini.com/industries/telecommunications/ | 200 | 330269 | 2026-12-08 | retrieved |
| CGI-BANK | https://www.cgi.com/en/banking-capital-markets | 200 | 145396 | 2026-12-08 | retrieved |
| CGI-GOV | https://www.cgi.com/en/government | 200 | 124399 | 2026-12-08 | retrieved |
| CGI-SPACE | https://www.cgi.com/en/space | 200 | 120303 | 2026-12-08 | retrieved |
| CGI-UTIL | https://www.cgi.com/en/utilities | 200 | 124025 | 2026-12-08 | retrieved |
| CYI-AD | https://www.cyient.com/aerospace-defense | 200 | 54523 | 2026-12-08 | retrieved |
| CYI-RAIL | https://www.cyient.com/rail-transportation | 200 | 37377 | 2026-12-08 | retrieved |
| DEL-RE | https://www.deloitte.com/global/en/Industries/real-estate/about.html | 200 | 308322 | 2026-12-08 | retrieved |
| DXC-AUTO | https://dxc.com/us/en/industries/automotive | 200 | 295511 | 2026-12-08 | retrieved |
| DXC-BANK | https://dxc.com/us/en/industries/financial-services/banking | 200 | 293544 | 2026-12-08 | retrieved |
| DXC-INS | https://dxc.com/us/en/industries/insurance | 200 | 313017 | 2026-12-08 | retrieved |
| DXC-PUB | https://dxc.com/us/en/industries/public-sector | 200 | 287570 | 2026-12-08 | retrieved |
| DXC-TT | https://dxc.com/us/en/industries/travel-transportation | 200 | 257026 | 2026-12-08 | retrieved |
| EXPLEO-AERO | https://expleo.com/global/en/industries/aerospace/ | 200 | 1018684 | 2026-12-08 | retrieved |
| HCL-PHYS | https://www.hcltech.com/physical-ai-aiot | 200 | 344203 | 2026-12-08 | retrieved |
| LTTS-AUTO | https://www.ltts.com/industry/mobility/automotive | 200 | 205278 | 2026-12-08 | retrieved |
| NTT-EDU | https://www.nttdata.com/global/en/industries/education-and-research | 404 | 51130 | 2026-12-08 | not retrieved |
| NTT-TTL | https://www.nttdata.com/global/en/industries/travel-transportation-and-logistics | 404 | 51130 | 2026-12-08 | not retrieved |
| BER-CAREERS | https://www.bertrandt.com/en/career | 200 | 94727 | 2026-12-08 | retrieved |
| CYI-CAREERS | https://www.cyient.com/careers | 200 | 41391 | 2026-12-08 | retrieved |
| EXPLEO-CAREERS | https://expleo.com/global/en/careers/ | 200 | 235478 | 2026-12-08 | retrieved |
| IQV-CAREERS | https://jobs.iqvia.com/en/our-teams | 404 | 1841147 | 2026-12-08 | not retrieved |

Sources read through WebFetch (no byte count is returned by that tool):

| Id | URL | Date | Status |
|---|---|---|---|
| BCG-IND | https://www.bcg.com/industries | 2026-12-08 | retrieved; verbatim industry list (curl had returned 403) |
| CAPE-BRAND | https://www.capgemini.com/about-us/who-we-are/our-brands/capgemini-engineering/ | 2026-12-08 | retrieved; verbatim capability list |
| SOPRA-IND | https://www.soprasteria.com/industries | 2026-12-08 | retrieved; verbatim industry list |
| REPLY-ROBO | https://www.reply.com/en/robotics-and-autonomous-things | 2026-12-08 | retrieved; verbatim capability and case list |
| PWC-IND | https://www.pwc.com/gx/en/industries.html | 2026-12-08 | not retrieved (HTTP 403) |
| MCK-IND | https://www.mckinsey.com/industries | 2026-12-08 | not retrieved (no data for 30 s, twice) |
| INFY-IND | https://www.infosys.com/industries.html | 2026-12-08 | not retrieved (HTTP 403) |
| TCS-IND | https://www.tcs.com/what-we-do/industries | 2026-12-08 | not retrieved (HTTP 403) |
| ALT-SEC | https://www.alten.com/sectors/ | 2026-12-08 | not retrieved (HTTP 403) |
| TM-IND | https://www.techmahindra.com/industries/ | 2026-12-08 | not retrieved (page did not load) |
| HCL-IND | https://www.hcltech.com/industries | 2026-12-08 | not retrieved (HTTP 404 by curl, no data by WebFetch) |
| HCL-PHYS | https://www.hcltech.com/physical-ai-aiot | 2026-12-08 | WebFetch timed out; the curl copy in the table above was read instead |

### 1.4 Source ledger — standards bodies, regulators and regulation texts

| Id | URL | HTTP | Bytes | Date | Status |
|---|---|---|--:|---|---|
| STD-1EDTECH | https://www.1edtech.org/standards | 200 | 96071 | 2026-12-08 | retrieved |
| STD-3GPP | https://www.3gpp.org/specifications-technologies/releases | 200 | 368958 | 2026-12-08 | retrieved |
| STD-A3-SAFETY | https://www.automate.org/robotics/safety/robot-safety-standards | 403 | 5328 | 2026-12-08 | not retrieved |
| STD-ADL-XAPI | https://adlnet.gov/projects/xapi/ | no response | 0 | 2026-12-08 | not retrieved |
| STD-AEF | https://www.aef-online.org/the-aef/isobus.html | 404 | 0 | 2026-12-08 | not retrieved |
| STD-AUTOSAR | https://www.autosar.org/standards | 200 | 46744 | 2026-12-08 | retrieved |
| STD-BIS-BASEL | https://www.bis.org/basel_framework/ | 200 | 262098 | 2026-12-08 | retrieved |
| STD-BSMART | https://www.buildingsmart.org/standards/bsi-standards/industry-foundation-classes/ | 403 | 5406 | 2026-12-08 | not retrieved |
| STD-C2PA | https://c2pa.org/specifications/specifications/2.2/index.html | 200 | 13200 | 2026-12-08 | retrieved |
| STD-CELLAR-MDR | http://publications.europa.eu/resource/celex/32017R0745 | 200 | 1708372 | 2026-12-08 | retrieved |
| STD-CENELEC-RAIL | https://www.cencenelec.eu/areas-of-work/cenelec-sectors/transport-and-packaging-cenelec/railways/ | 200 | 3746 | 2026-12-08 | retrieved (short body) |
| STD-CMMC | https://dodcio.defense.gov/CMMC/ | 403 | 381 | 2026-12-08 | not retrieved |
| STD-CODEX | https://www.fao.org/fao-who-codexalimentarius/codex-texts/codes-of-practice/en/ | 200 | 176246 | 2026-12-08 | retrieved |
| STD-DICOM | https://www.dicomstandard.org/current | 200 | 84857 | 2026-12-08 | retrieved |
| STD-EASA-DRONES | https://www.easa.europa.eu/en/domains/drones-air-mobility | 200 | 3038 | 2026-12-08 | retrieved (short body) |
| STD-EASA-SW | https://www.easa.europa.eu/en/domains/aircraft-products/airborne-software | 200 | 3038 | 2026-12-08 | retrieved (short body) |
| STD-EBA-DORA | https://www.eba.europa.eu/regulation-and-policy/operational-resilience/digital-operational-resilience-act | 404 | 10517 | 2026-12-08 | not retrieved |
| STD-EC-AIACT | https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai | 200 | 96905 | 2026-12-08 | retrieved |
| STD-EC-AVMSD | https://digital-strategy.ec.europa.eu/en/policies/audiovisual-and-media-services | 200 | 67199 | 2026-12-08 | retrieved |
| STD-EC-CRA | https://digital-strategy.ec.europa.eu/en/policies/cyber-resilience-act | 200 | 61949 | 2026-12-08 | retrieved |
| STD-EC-DSA | https://digital-strategy.ec.europa.eu/en/policies/digital-services-act-package | 200 | 78163 | 2026-12-08 | retrieved |
| STD-EC-EFTI | https://transport.ec.europa.eu/transport-themes/digital-transport-and-logistics-forum-dtlf/efti-regulation_en | 404 | 58955 | 2026-12-08 | not retrieved |
| STD-EC-EHDS | https://health.ec.europa.eu/ehealth-digital-health-and-care/european-health-data-space-regulation-ehds_en | 200 | 96148 | 2026-12-08 | retrieved |
| STD-EC-EIDAS | https://digital-strategy.ec.europa.eu/en/policies/eidas-regulation | 200 | 60671 | 2026-12-08 | retrieved |
| STD-EC-EPBD | https://energy.ec.europa.eu/topics/energy-efficiency/energy-efficient-buildings/energy-performance-buildings-directive_en | 200 | 126980 | 2026-12-08 | retrieved |
| STD-EC-ESPR | https://commission.europa.eu/energy-climate-change-environment/standards-tools-and-labels/products-labelling-rules-and-requirements/ecodesign-sustainable-products-regulation_en | 404 | 116978 | 2026-12-08 | not retrieved |
| STD-EC-EUDRALEX4 | https://health.ec.europa.eu/medicinal-products/eudralex/eudralex-volume-4_en | 200 | 94132 | 2026-12-08 | retrieved |
| STD-EC-FOODLAW | https://food.ec.europa.eu/horizontal-topics/general-food-law_en | 200 | 97799 | 2026-12-08 | retrieved |
| STD-EC-GPSR | https://commission.europa.eu/business-economy-euro/product-safety-and-requirements/product-safety/general-product-safety-regulation_en | 404 | 116924 | 2026-12-08 | not retrieved |
| STD-EC-MACH | https://single-market-economy.ec.europa.eu/sectors/mechanical-engineering/machinery_en | 200 | 109446 | 2026-12-08 | retrieved |
| STD-EC-MDCG | https://health.ec.europa.eu/medical-devices-sector/new-regulations/guidance-mdcg-endorsed-documents-and-other-guidance_en | 200 | 164427 | 2026-12-08 | retrieved |
| STD-EC-MDR | https://health.ec.europa.eu/medical-devices-sector/new-regulations_en | 200 | 86081 | 2026-12-08 | retrieved |
| STD-EC-NIS2 | https://digital-strategy.ec.europa.eu/en/policies/nis2-directive | 200 | 66832 | 2026-12-08 | retrieved |
| STD-ECFR-21-11 | https://www.ecfr.gov/api/versioner/v1/structure/current/title-21.json | 200 | 2687321 | 2026-12-08 | retrieved |
| STD-ECFR-TITLES | https://www.ecfr.gov/api/versioner/v1/titles.json | 200 | 8033 | 2026-12-08 | retrieved (short body) |
| STD-ECSS | https://ecss.nl/standards/active-standards/ | 200 | 98828 | 2026-12-08 | retrieved |
| STD-EIOPA-S2 | https://www.eiopa.europa.eu/browse/regulation-and-policy/solvency-ii_en | 200 | 101492 | 2026-12-08 | retrieved |
| STD-EMA-GMP | https://www.ema.europa.eu/en/human-regulatory-overview/research-development/compliance-research-development/good-manufacturing-practice | 200 | 93607 | 2026-12-08 | retrieved |
| STD-ENTSOE-NC | https://www.entsoe.eu/network_codes/ | 200 | 29973 | 2026-12-08 | retrieved |
| STD-ENX-TISAX | https://enx.com/en-US/TISAX/ | 200 | 41406 | 2026-12-08 | retrieved |
| STD-ERA | https://www.era.europa.eu/domains/safety-management_en | 404 | 46653 | 2026-12-08 | not retrieved |
| STD-ESMA-MIFID | https://www.esma.europa.eu/publications-and-data/interactive-single-rulebook/mifid-ii | 200 | 261011 | 2026-12-08 | retrieved |
| STD-ETSI | https://www.etsi.org/standards | 200 | 201151 | 2026-12-08 | retrieved |
| STD-FATF | https://www.fatf-gafi.org/en/topics/fatf-recommendations.html | 403 | 5332 | 2026-12-08 | not retrieved |
| STD-FDA-DHCOE | https://www.fda.gov/medical-devices/digital-health-center-excellence | 404 | 10 | 2026-12-08 | not retrieved |
| STD-FDA-FSMA | https://www.fda.gov/food/guidance-regulation-food-and-dietary-supplements/food-safety-modernization-act-fsma | 404 | 10 | 2026-12-08 | not retrieved |
| STD-FDA-RCS | https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfStandards/search.cfm | 200 | 51999 | 2026-12-08 | retrieved |
| STD-FDA-SAMD | https://www.fda.gov/medical-devices/digital-health-center-excellence/software-medical-device-samd | 404 | 10 | 2026-12-08 | not retrieved |
| STD-FEDRAMP | https://www.fedramp.gov/ | 200 | 5760390 | 2026-12-08 | retrieved |
| STD-FERPA | https://studentprivacy.ed.gov/ferpa | 200 | 131591 | 2026-12-08 | retrieved |
| STD-FTC-COPPA | https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa | 404 | 1301 | 2026-12-08 | not retrieved |
| STD-GLOBALGAP | https://www.globalgap.org/what-we-offer/solutions/ifa-v6/ | 404 | 100979 | 2026-12-08 | not retrieved |
| STD-GS1 | https://www.gs1.org/standards | 200 | 99564 | 2026-12-08 | retrieved |
| STD-GSMA-SEC | https://www.gsma.com/solutions-and-impact/technologies/security/ | 403 | 5350 | 2026-12-08 | not retrieved |
| STD-HHS-HIPAA | https://www.hhs.gov/hipaa/for-professionals/index.html | 403 | 415 | 2026-12-08 | not retrieved |
| STD-HHS-SEC | https://www.hhs.gov/hipaa/for-professionals/security/index.html | 403 | 428 | 2026-12-08 | not retrieved |
| STD-HL7-FHIR | https://hl7.org/fhir/ | 200 | 23342 | 2026-12-08 | retrieved |
| STD-HL7-FHIR-DIR | https://hl7.org/fhir/directory.html | 200 | 16463 | 2026-12-08 | retrieved |
| STD-IAQG | https://iaqg.org/standards/ | 403 | 5193 | 2026-12-08 | not retrieved |
| STD-IATA | https://www.iata.org/en/programs/cargo/e/one-record/ | 200 | 111263 | 2026-12-08 | retrieved |
| STD-IATF | https://www.iatfglobaloversight.org/iatf-169492016/about/ | no response | 0 | 2026-12-08 | not retrieved |
| STD-ICH-E | https://www.ich.org/page/efficacy-guidelines | 200 | 262105 | 2026-12-08 | retrieved |
| STD-ICH-Q | https://www.ich.org/page/quality-guidelines | 200 | 262105 | 2026-12-08 | retrieved |
| STD-IEC-CYBER | https://www.iec.ch/cyber-security | 202 | 2049 | 2026-12-08 | not retrieved |
| STD-IEC-FS | https://www.iec.ch/functional-safety | 202 | 2049 | 2026-12-08 | not retrieved |
| STD-IEC61850 | https://iec61850.dvl.iec.ch/ | 200 | 212343 | 2026-12-08 | retrieved |
| STD-IEC62304 | https://webstore.iec.ch/en/publication/22794 | 200 | 439717 | 2026-12-08 | retrieved |
| STD-IFRS17 | https://www.ifrs.org/issued-standards/list-of-standards/ifrs-17-insurance-contracts/ | 200 | 117319 | 2026-12-08 | retrieved |
| STD-IHE | https://www.ihe.net/resources/profiles/ | 200 | 70957 | 2026-12-08 | retrieved |
| STD-IMDRF-DOCS | https://www.imdrf.org/documents | no response | 0 | 2026-12-08 | not retrieved |
| STD-IMDRF-SAMD | https://www.imdrf.org/working-groups/software-medical-device-samd | no response | 0 | 2026-12-08 | not retrieved |
| STD-IMO | https://www.imo.org/en/OurWork/Safety/Pages/default.aspx | 200 | 64607 | 2026-12-08 | retrieved |
| STD-ISA-62443 | https://www.isa.org/standards-and-publications/isa-standards/isa-iec-62443-series-of-standards | 200 | 92739 | 2026-12-08 | retrieved |
| STD-ISO-TC299 | https://www.iso.org/committee/5915511.html | 403 | 5266 | 2026-12-08 | not retrieved |
| STD-ISO20022 | https://www.iso20022.org/ | 403 | 5287 | 2026-12-08 | not retrieved |
| STD-ISPE-GAMP5 | https://ispe.org/publications/guidance-documents/gamp-5-guide-2nd-edition | 200 | 209017 | 2026-12-08 | retrieved |
| STD-LOINC | https://loinc.org/ | 403 | 5155 | 2026-12-08 | not retrieved |
| STD-MHRA-SAMD | https://www.gov.uk/government/publications/software-and-ai-as-a-medical-device-change-programme | 200 | 72593 | 2026-12-08 | retrieved |
| STD-MISRA | https://misra.org.uk/ | 200 | 96712 | 2026-12-08 | retrieved |
| STD-NERC | https://www.nerc.com/standards/reliability-standards | 200 | 53322 | 2026-12-08 | retrieved |
| STD-NHS-DTAC | https://transform.england.nhs.uk/key-tools-and-info/digital-technology-assessment-criteria-dtac/ | no response | 0 | 2026-12-08 | not retrieved |
| STD-NIST-171 | https://csrc.nist.gov/pubs/sp/800/171/r3/final | 200 | 51817 | 2026-12-08 | retrieved |
| STD-OPCUA | https://opcfoundation.org/about/opc-technologies/opc-ua/ | 200 | 75534 | 2026-12-08 | retrieved |
| STD-OSHA-ROBOT | https://www.osha.gov/robotics | 200 | 101768 | 2026-12-08 | retrieved |
| STD-PCI-DOCS | https://www.pcisecuritystandards.org/standards/pci-dss/ | 200 | 723435 | 2026-12-08 | retrieved |
| STD-ROS-REP2004 | https://www.ros.org/reps/rep-2004.html | 200 | 7519 | 2026-12-08 | retrieved (short body) |
| STD-ROS2 | https://docs.ros.org/en/rolling/index.html | 200 | 8392 | 2026-12-08 | retrieved (short body) |
| STD-RTCA | https://www.rtca.org/do-178/ | 200 | 126235 | 2026-12-08 | retrieved |
| STD-SNOMED | https://www.snomed.org/what-is-snomed-ct | 200 | 1500372 | 2026-12-08 | retrieved |
| STD-TMF-ODA | https://www.tmforum.org/oda/ | 403 | 5174 | 2026-12-08 | not retrieved |
| STD-UKBIM | https://www.ukbimframework.org/standards/ | 200 | 125597 | 2026-12-08 | retrieved |
| STD-UNECE-WP29 | https://unece.org/transport/vehicle-regulations | 403 | 4904 | 2026-12-08 | not retrieved |
| STD-VDA-ASPICE | https://vda-qmc.de/en/automotive-spice/ | 200 | 76437 | 2026-12-08 | retrieved |
| STD-WHO-ICD | https://www.who.int/standards/classifications/classification-of-diseases | 200 | 239029 | 2026-12-08 | retrieved |
| STD-CELLAR-AIACT | http://publications.europa.eu/resource/celex/32024R1689 | 200 | 1262391 | 2026-12-08 | retrieved |
| STD-CELLAR-EHDS | http://publications.europa.eu/resource/celex/32025R0327 | 200 | 884421 | 2026-12-08 | retrieved |
| STD-CELLAR-GDPR | http://publications.europa.eu/resource/celex/32016R0679 | 200 | 806864 | 2026-12-08 | retrieved |
| STD-CELLAR-IVDR | http://publications.europa.eu/resource/celex/32017R0746 | 200 | 1560758 | 2026-12-08 | retrieved |
| STD-CELLAR-MACH | http://publications.europa.eu/resource/celex/32023R1230 | 200 | 860932 | 2026-12-08 | retrieved |
| STD-CMS-INTEROP | https://www.cms.gov/priorities/key-initiatives/burden-reduction/interoperability | 200 | 198822 | 2026-12-08 | retrieved |
| STD-EC-MACH-HS | https://single-market-economy.ec.europa.eu/single-market/goods/european-standards/harmonised-standards/machinery-md_en | 200 | 102021 | 2026-12-08 | retrieved |
| STD-ECFR-11 | https://www.ecfr.gov/api/versioner/v1/full/2026-12-04/title-21.xml?part=11 | 200 | 20474 | 2026-12-08 | retrieved |
| STD-ECFR-45-164 | https://www.ecfr.gov/api/versioner/v1/structure/current/title-45.json | 200 | 1928298 | 2026-12-08 | retrieved |
| STD-ECFR-820 | https://www.ecfr.gov/api/versioner/v1/full/2026-12-04/title-21.xml?part=820 | 200 | 21545 | 2026-12-08 | retrieved |
| STD-EDPB | https://www.edpb.europa.eu/our-work-tools/general-guidance/guidelines-recommendations-best-practices_en | 200 | 62625 | 2026-12-08 | retrieved |
| STD-EU-DRONES | https://transport.ec.europa.eu/transport-modes/air/aviation-safety/unmanned-aircraft_en | 404 | 60170 | 2026-12-08 | not retrieved |
| STD-FDA-AIML | https://www.fda.gov/medical-devices/software-medical-device-samd/artificial-intelligence-software-medical-device | 404 | 10 | 2026-12-08 | not retrieved |
| STD-FDA-CSA | https://www.fda.gov/regulatory-information/search-fda-guidance-documents/computer-software-assurance-production-and-quality-management-system-software | 404 | 10 | 2026-12-08 | not retrieved |
| STD-FDA-CYBER | https://www.fda.gov/medical-devices/digital-health-center-excellence/cybersecurity | 404 | 10 | 2026-12-08 | not retrieved |
| STD-IEC-60204-1 | https://webstore.iec.ch/en/publication/26037 | 200 | 473648 | 2026-12-08 | retrieved |
| STD-IEC-61131-3 | https://webstore.iec.ch/en/publication/68533 | 200 | 451489 | 2026-12-08 | retrieved |
| STD-IEC-61508-1 | https://webstore.iec.ch/en/publication/5515 | 200 | 452548 | 2026-12-08 | retrieved |
| STD-IEC-61508-3 | https://webstore.iec.ch/en/publication/5517 | 200 | 449412 | 2026-12-08 | retrieved |
| STD-IEC-61511-1 | https://webstore.iec.ch/en/publication/24241 | 200 | 447407 | 2026-12-08 | retrieved |
| STD-IEC-62061 | https://webstore.iec.ch/en/publication/59927 | 200 | 462270 | 2026-12-08 | retrieved |
| STD-IEC-62443-3-3 | https://webstore.iec.ch/en/publication/7033 | 200 | 445625 | 2026-12-08 | retrieved |
| STD-IEC-62443-4-1 | https://webstore.iec.ch/en/publication/33615 | 200 | 443115 | 2026-12-08 | retrieved |
| STD-IEC-80001-1 | https://webstore.iec.ch/en/publication/34263 | 200 | 432215 | 2026-12-08 | retrieved |
| STD-IEC-81001-5-1 | https://webstore.iec.ch/en/publication/28683 | 404 | 352999 | 2026-12-08 | not retrieved |
| STD-IEC-82304-1 | https://webstore.iec.ch/en/publication/59543 | 200 | 434703 | 2026-12-08 | retrieved |
| STD-ISO-TC299-C | https://committee.iso.org/home/tc299 | 400 | 2510 | 2026-12-08 | not retrieved |
| STD-MHRA-ROADMAP | https://www.gov.uk/government/publications/software-and-ai-as-a-medical-device-change-programme/software-and-ai-as-a-medical-device-change-programme-roadmap | 200 | 180277 | 2026-12-08 | retrieved |
| STD-NHS-DCB0129 | https://digital.nhs.uk/data-and-information/information-standards/governance/latest-activity/standards-and-collections/dcb0129-clinical-risk-management-its-application-in-the-manufacture-of-health-it-systems | 403 | 5953 | 2026-12-08 | not retrieved |
| STD-NIST-ROBOT | https://www.nist.gov/programs-projects/performance-collaborative-robot-systems | 200 | 96155 | 2026-12-08 | retrieved |
| STD-ONC-CERT | https://www.healthit.gov/topic/certification-ehrs/certification-health-it | 200 | 421533 | 2026-12-08 | retrieved |
| STD-OSHA-ROBOT-STD | https://www.osha.gov/robotics/standards | 200 | 113882 | 2026-12-08 | retrieved |
| STD-PLCOPEN | https://plcopen.org/iec-61131-3 | 200 | 21868 | 2026-12-08 | retrieved |
| STD-ROS-REP2004-GH | https://raw.githubusercontent.com/ros-infrastructure/rep/master/rep-2004.rst | 200 | 32236 | 2026-12-08 | retrieved |
| STD-ROS2-GH | https://raw.githubusercontent.com/ros2/ros2_documentation/rolling/source/index.rst | 200 | 7867 | 2026-12-08 | retrieved (short body) |
| STD-ROS2-REL-GH | https://raw.githubusercontent.com/ros2/ros2_documentation/rolling/source/Releases.rst | 200 | 9010 | 2026-12-08 | retrieved (short body) |
| STD-UL4600 | https://ulse.org/ul-standards-engagement/autonomous-vehicle-technology | 200 | 309510 | 2026-12-08 | retrieved |
| STD-WHO-AI | https://www.who.int/publications/i/item/9789240029200 | 200 | 192370 | 2026-12-08 | retrieved |
| STD-ECFR-45-164X | https://www.ecfr.gov/api/versioner/v1/full/2026-12-04/title-45.xml?part=164 | 200 | 284050 | 2026-12-08 | retrieved |
| STD-ECFR-45-170 | https://www.ecfr.gov/api/versioner/v1/full/2026-12-04/title-45.xml?part=170&section=170.215 | 200 | 6241 | 2026-12-08 | retrieved (short body) |
| STD-FHIR-HIST | https://hl7.org/fhir/history.html | 200 | 104282 | 2026-12-08 | retrieved |
| STD-PCI-DSS | https://www.pcisecuritystandards.org/document_library/ | 200 | 669333 | 2026-12-08 | retrieved |

Corrections to the mechanical status above, from reading the bodies:

| Id | What the body actually was |
|---|---|
| STD-IEC-82304-1 | the publication id was wrong: the page is IEC 62471-6:2022. **Discarded.** IEC 82304-1 is cited from the FDA database instead (FDA-RCS) |
| STD-EASA-SW, STD-EASA-DRONES | a "Client Challenge" page. Not retrieved |
| STD-ROS2, STD-ROS-REP2004 | a bot-check page. The same documents were read from the project's public source files (STD-ROS2-GH, STD-ROS2-REL-GH, STD-ROS-REP2004-GH) |
| STD-CENELEC-RAIL | body says "Page not found". Not retrieved |
| STD-IEC-FS, STD-IEC-CYBER | HTTP 202 challenge. Not retrieved |
| STD-ECFR-21-11, STD-ECFR-TITLES, STD-ECFR-820, STD-ECFR-11, STD-ECFR-45-164, STD-ECFR-45-164X, STD-ECFR-45-170 | eCFR API responses (JSON or XML, no HTML title). Retrieved; Title 21 reported `up_to_date_as_of` 2026-12-04 |
| STD-CELLAR-MDR, -IVDR, -MACH, -AIACT, -EHDS, -GDPR | Official Journal texts served by the EU Publications Office (Cellar) for the CELEX number in the URL. These are the texts **as published**, not consolidated versions; a later corrigendum or amendment is not in them |

One more regulator source was read by query rather than by page:

| Id | Source | What was read |
|---|---|---|
| FDA-RCS | FDA "Recognized Consensus Standards: Medical Devices" database, `https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfStandards/results.cfm?start_search=1&referencenumber=<n>`, page last updated 09/28/2026 as shown on the result page | 21 queries on 2026-12-08, one per reference number: 13485, 14971, 62366, 81001-5-1, 82304, 60601-1, 34971, 80001, 80002-1, 29119, 30111, 29147, 10993-1, 14155, 15223-1, 20417, TIR57, TIR45, 2900-1, 11073, 27799. Rows quoted in §4.1 |

ISO's own catalogue (`www.iso.org`) answered HTTP 403 and `committee.iso.org` HTTP 400 on
2026-12-08, as the roadmap already records for www.iso.org (ROADMAP §4.14.5). **No ISO edition in
this document was read on ISO's page.** Where an ISO edition appears, it is the edition a regulator
recognises, read in FDA-RCS or in a regulation text, and it is labelled that way.

## 2. How the firms organise by industry

### 2.1 Each firm's own taxonomy (verbatim group and sector names)

| Firm | Industry structure as published | Source |
|---|---|---|
| Accenture | Twenty industries in one flat list: Aerospace and Defense; Automotive; Banking; Capital Markets; Chemicals; Communications and Media; Consumer Goods and Services; Energy; Health; High Tech; Industrial; Insurance; Life Sciences; Natural Resources; Private Equity; Public Service; Retail; Software and Platforms; Travel; Utilities. Each industry page has a "Segments we support" block (Health: Health Providers, Health Payers, Public Health; Industrial: Business services, Consumer durables, Engineering, construction and real estate services, Freight and logistics; Insurance: Property & Casualty, Life & Annuity, Group & Voluntary Benefits; Automotive: Industrial and Automotive Suppliers, Rail and transit, Tolling) | ACN-IND, ACN-HEALTH, ACN-INDEQ, ACN-INS, ACN-AUTO |
| Deloitte | Six industry groups, each with sectors. Consumer: Automotive; Consumer Products; Retail, Wholesale & Distribution; Transportation, Hospitality & Services; Airlines & Aviation; Fashion & Luxury; Future of Food. Energy, Resources & Industrials: Industrial Products & Construction; Mining & Metals; Energy & Chemicals; Power, Utilities & Renewables. Financial Services: Banking & Capital Markets; Insurance; Investment Management & Private Equity; Real Estate. Government & Public Services: Central Government; Defense, Security & Justice; Health & Human Services; Infrastructure, Transport & Regional Government. Life Sciences & Health Care: Health Care; Life Sciences. Technology, Media & Telecommunications: Technology; Semiconductor; Telecommunications; Media & Entertainment; Sports | DEL-IND |
| EY | Groups: Consumer & Health (Consumer Products; Health; Life Sciences; Retail); Financial Services (Banking & Capital Markets; Insurance; Wealth & Asset Management); Government & Infrastructure (Government & Public Sector); Industrials & Energy (Aerospace, Defense & Mobility; Industrial Products; Mining & Metals; Oil & Gas and Chemicals; Power & Utilities); Private Equity; Technology, Media & Entertainment, Telecommunications | EY-IND |
| KPMG | Asset Management; Automotive; Banking and Capital Markets; Consumer, Retail & Leisure; Energy, Natural Resources and Chemicals; Financial Services; Government & Public Sector; Healthcare; Industrial Manufacturing (with Aerospace & Defense and Space Capabilities beneath it); Insurance; Life Sciences; Technology, Media & Telecommunications; Infrastructure & Transport; Private Equity; Private Enterprise | KPMG-IND, KPMG-IM |
| BCG | Eighteen top-level industries with sub-industries, among them: Health Care Industry (Biopharma; Health Care Services Industry; Medical Devices and Technology; Global Health; Value-Based Health Care; Oncology Solutions); Industrial Goods (Metals and Mining; Building Materials; Agribusiness; Chemical; **Machinery and Industrial Automation**; Forest Products, Paper, and Packaging); Financial Institutions (Banking; Payments and Transaction Banking; Wealth Management; Asset Management; Fintech); Insurance (Property and Casualty; Life; Reinsurance; Insurtech; Bancassurance); Public Sector (Economic Development; Defense and Security; Digital Government; Mobility; Space Sector); Education (Higher Education; K-12 Education); Transportation and Logistics (Shipping Industry and Marine Ports; Logistics; Rail; Postal and Parcel); Travel and Tourism; Infrastructure; Real Estate; Retail; TMT; Energy; Aerospace and Defense; Automotive; Consumer Products; Principal Investors and Private Equity | BCG-IND |
| Bain | Twenty-two entries in one list, including Agribusiness; Construction & Infrastructure; Healthcare & Life Sciences (sector expertise: Pharma; Medical Technology; Healthcare Payers; Healthcare Providers and Services); Industrial Machinery & Equipment; Paper & Packaging; Social Impact | BAIN-IND, BAIN-HC |
| Capgemini | Fifteen industries: Aerospace and defense; Automotive; Banking and capital markets; Consumer products; Energy and utilities; Healthcare; High-tech; Hospitality and travel; Insurance; Life sciences; Manufacturing; Media and entertainment; Public sector; Retail; Telecoms. A cross-industry service line, "Intelligent industry", sits beside them. **Capgemini Engineering** is presented as a brand with seven capabilities: AI engineering; Embedded systems engineering; Digital software product engineering; Manufacturing and industrial operations; Network engineering and product sustenance; Products and systems engineering; Product lifecycle management | CAP-IND, CAP-II, CAPE-BRAND |
| IBM | Aerospace and defense; Automotive; Banking and financial markets; Consumer goods; Defense; Energy; Federal; Financial services; Government; Healthcare (page title: "Healthcare and life sciences technology solutions and services"); Insurance; Manufacturing; Natural resources; Oil and gas; Power and utilities; Retail; Space; Telecommunication; Travel and transportation | IBM-IND, IBM-HC |
| DXC | Aerospace & Defense; Automotive; Consumer & Retail; Energy (Oil & Gas; Renewable Energy; Utilities); Financial Services (Asset Management; Banking; Capital Markets; Corporate Treasury; Wealth Management); Healthcare; Insurance (Broking; Commercial & Speciality; Life & Wealth; Property & Casualty; Reinsurance; Self-insurance); Life sciences; Manufacturing; Mining; Public Sector; Technology, Media & Telecommunications; Travel & Transportation (Airports) | DXC-IND |
| NTT DATA | Automotive; Banking and Financial Services; Education and Research; Energy, Utilities and Natural Resources; Healthcare; Insurance; Life Sciences; Manufacturing; Private Equity; Public Sector and Education; Retail and Consumer Packaged Goods; Telco, Media and Technology; Travel, Transportation and Logistics | NTT-IND |
| Wipro | Banking; Capital Markets; Insurance; Communications; Consumer Packaged Goods; Public Sector; Retail; Travel, Transportation, Hospitality and Services; Aerospace & Defense; Automotive; Engineering Construction Operations; Natural Resources; Utilities; Network & Edge Providers; Healthcare; Hi-Tech; Life Sciences & Pharma; **Medical Devices** (its own line); Platforms, Software Products and Gaming; Industrial & Process Manufacturing; plus "Engineering" as a service line | WIP-IND, WIP-ENG |
| HCLTech | Aerospace and Defense; Automotive; Consumer Goods; Energy and Utilities; Financial Services (Banking; Capital Markets; Fintech; Insurance); Life Sciences and Healthcare; Manufacturing; Mining and Natural Resources; Oil and Gas; Private Equity; Public Sector; Retail; Telecom, Media and Tech (Telecom; High Tech; Media and Entertainment; Semiconductor); Travel, Transport, Logistics and Hospitality. "Engineering and R&D Services" and "Physical AI" are service lines in the same navigation | HCL-HOME |
| Cognizant | Aerospace & Defense; Automotive; Banking; Blue Economy; Capital Markets; Communications, Media & Technology; Consumer Goods; Education; Healthcare; Information Services; Insurance; Life Sciences; Manufacturing; Oil & Gas; Retail; Transportation & Logistics; Travel & Hospitality; Utilities | CTS-IND |
| CGI | Banking & capital markets; Communications & media; Energy & utilities (Oil & gas; Utilities); Government; Health; Insurance; Life sciences; Manufacturing; Retail, consumer & services; Space; Transportation & logistics. Named solutions in the same menu: CGI Credit Studio; CGI Trade360; CGI All Payments; CGI Wealth360 | CGI-IND |
| Atos | Energy and Utilities; Financial Services and Insurance; Healthcare and Life Sciences; Manufacturing; Public Sector and Defense; Retail, Transport and Logistics; Sports and Major Events; Telecom, Media and Technology | ATOS-IND |
| Sopra Steria | Aeronautics; Defence & Security; Energy & Utilities; Financial Services; Insurance & Social; Government; Retail; Telecommunication, Media & Entertainment; Transport; Space | SOPRA-IND |
| IQVIA | Organised by **customer segment and by function**, not by industry: segments (Consumer Health; Emerging Biopharma; Generics; Pharmaceutical Manufacturers; Financial Institutions; Government; Patient Associations; Payers; Providers), therapeutic areas, and solution families (Research & Development; Commercialization; Real World Evidence; Safety & Regulatory Compliance; Patient Centricity; Technologies; IQVIA AI) | IQV-SOL |
| Bertrandt | "Bertrandt Cluster Industries": Automotive Industry; Electrical Industry; Energy; Aerospace; Medical Technology; Rail; **Robotics**; Smart Industry; Space; Telecommunication | BER-IND |
| Akkodis | Automotive & Transportation; Aerospace & Defense; Energy & Clean Technology; Banking & Financial Services; Information & Communication Technology; Life Sciences & Healthcare (Med-Tech; Pharmaceuticals & BioTech; Healthcare); Manufacturing & Logistics (Electronics & Semiconductors; Industrial Manufacturing; Logistics); Public Sector. Four service lines: Talent; Consulting; Solutions; Academy | AKK-IND, AKK-LSH, AKK-MFG, AKK-ROBO |
| LTTS | Three segments. Mobility: Automotive; Aerospace; Railway; Commercial & Recreational Vehicles; Off-Highway Vehicles. Sustainability: Discrete Manufacturing & Industrial Products; Building Technology & Smart Infrastructure; Electrical Power and Controls; Industrial Machinery; Process Manufacturing; Oil & Gas; Chemicals; FMCG. Tech: Data Centers; Consumer Electronics; Media & Entertainment; NexGen Comms; Semiconductors; MedTech; Public Infrastructure & Smart Cities; Software & Platforms | LTTS-IND |
| Cyient | Aerospace and defense; Automotive and mobility; Connectivity; Energy; Healthcare and life sciences; Mining and minerals; Rail transportation; Utilities and spatial intelligence | CYI-IND |
| Expleo | Aerospace; Automotive; Banking & financial services; Defence; Energy & utilities; Insurance; Life sciences; Marine; Rail & transportation; Retail & logistics; Space | EXPLEO-IND |
| Reply | Industries index not retrieved. A practice named "Robotics & Autonomous Things" is published | REPLY-HOME, REPLY-ROBO |

### 2.2 Normalised coverage matrix

One `x` means the firm's own taxonomy in §2.1 names the industry (or a sector inside it). An empty
cell means the name was not on the pages read; it does not mean the firm has no such practice.

| Industry (normalised) | Accenture | Deloitte | EY | KPMG | BCG | Bain | Capgemini | IBM | DXC Technology | NTT DATA | Wipro | HCLTech | Cognizant | CGI | Atos | Sopra Steria | IQVIA | Bertrandt | Akkodis | L&T Technology Services | Cyient | Expleo | Reply | Firms |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|--:|
| Healthcare (providers, payers, public health) | x | x | x | x | x | x | x | x | x | x | x | x | x | x | x |  | x |  | x |  | x |  |  | 18 |
| Life sciences (pharma, biotech, medtech) | x | x | x | x | x | x | x | x | x | x | x | x | x | x | x |  | x | x | x | x | x | x |  | 21 |
| Manufacturing, industrial, robotics | x | x | x | x | x | x | x | x | x | x | x | x | x | x | x |  |  | x | x | x |  | x | x | 20 |
| Financial services / banking | x | x | x | x | x | x | x | x | x | x | x | x | x | x | x | x |  |  | x |  |  | x |  | 18 |
| Insurance | x | x | x | x | x |  | x | x | x | x | x | x | x | x | x | x |  |  |  |  |  | x |  | 16 |
| Capital markets, asset and wealth management | x | x | x | x | x |  | x | x | x |  | x | x | x | x |  |  |  |  |  |  |  |  |  | 12 |
| Payments (named as its own line) |  |  |  |  | x |  |  |  |  |  |  |  |  | x |  |  |  |  |  |  |  |  |  | 2 |
| Public sector | x | x | x | x | x | x | x | x | x | x | x | x |  | x | x | x | x |  | x | x |  |  |  | 18 |
| Defence and security | x | x | x | x | x | x | x | x | x |  | x | x | x |  | x | x |  |  | x |  | x | x |  | 17 |
| Energy, oil and gas | x | x | x | x | x | x | x | x | x | x |  | x | x | x | x | x |  | x | x | x | x | x |  | 20 |
| Utilities | x | x | x |  | x | x | x | x | x | x | x | x | x | x | x | x |  |  |  |  | x | x |  | 17 |
| Resources: mining, metals, chemicals | x | x | x | x | x | x |  | x | x | x | x | x |  |  |  |  |  |  |  | x | x |  |  | 13 |
| Retail | x | x | x | x | x | x | x | x | x | x | x | x | x | x | x | x |  |  |  |  |  | x |  | 17 |
| Consumer goods | x | x | x | x | x | x | x | x | x | x | x | x | x | x |  |  |  |  |  | x |  |  |  | 15 |
| Telecommunications | x | x | x | x | x | x | x | x | x | x | x | x | x | x | x | x |  | x |  | x | x |  |  | 19 |
| Media and entertainment | x | x | x | x | x | x | x |  | x | x |  | x | x | x | x | x |  |  |  | x |  |  |  | 15 |
| Automotive and mobility | x | x |  | x | x | x | x | x | x | x | x | x | x |  |  |  |  | x | x | x | x | x |  | 17 |
| Aerospace | x |  | x | x | x | x | x | x | x |  | x | x | x |  |  | x |  | x | x | x | x | x |  | 17 |
| Space |  |  |  | x | x |  |  | x |  |  |  |  |  | x |  | x |  | x |  |  |  | x |  | 7 |
| Transport, logistics, travel | x | x |  | x | x | x | x | x | x | x | x | x | x | x | x | x |  | x | x | x | x | x |  | 20 |
| Real estate | x | x |  |  | x |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 3 |
| Construction and infrastructure | x | x | x | x | x | x |  |  |  |  | x |  |  |  |  |  |  |  |  | x |  |  |  | 8 |
| Education |  |  |  |  | x |  |  |  |  | x |  |  | x |  |  |  |  |  |  |  |  |  |  | 3 |
| Agriculture and food |  | x |  |  | x | x |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 3 |
| High tech, software, semiconductors | x | x | x | x | x | x | x |  | x | x | x | x | x |  | x |  |  |  | x | x |  |  |  | 15 |

### 2.3 What the structures have in common

1. **Industry is a second axis, never the only one.** Every generalist firm publishes industries
   beside a list of services (Capgemini: "Cloud", "Customer first", "Cybersecurity", "Data and
   artificial intelligence", "Enterprise management", "Intelligent industry", "Sustainable
   business" beside fifteen industries — CAPE-BRAND; CGI: six service types beside eleven
   industries — CGI-IND). The industry page then re-uses the firm's horizontal services with
   industry content ("How to reinvent health" on ACN-HEALTH lists digital core, clinician
   experience, operations and data — the same service lines the firm sells everywhere).
2. **Regulated product engineering is where a separate organisation appears.** Capgemini
   Engineering is a brand of its own (CAPE-BRAND); Wipro and HCLTech publish "Engineering" as a
   service line beside the industries (WIP-ENG, HCL-HOME); Bertrandt, LTTS, Cyient, Expleo and
   Akkodis are engineering-services firms whose whole taxonomy is industries of physical products
   (BER-IND, LTTS-IND, CYI-IND, EXPLEO-IND, AKK-IND).
3. **Life sciences has a specialist whose structure is functional.** IQVIA is organised by
   R&D, real-world evidence, commercialisation, and safety/regulatory/quality compliance
   (IQV-SOL, IQV-COMP), which are the regulated functions of a pharmaceutical company.
4. **The named standards appear on the engineering firms' pages, not on the generalists'.**
   Counting occurrences in the retrieved page text (command in §12): ISO 13485, ISO 14971, IEC 62304,
   IEC 60601, IEC 62366, EU MDR, IVDR and 21 CFR Part 820 occur on LTTS-MED and BER-MED; GxP, CSV
   and CSA on IQV-QUAL; eCTD on IQV-REG and DXC-LS; IATF 16949 on AKK-MFG; ASPICE on ELXSI-HOME;
   ISA-95 on CGI-LS; HIPAA on IBM-HC, NTT-HC, AKK-LSH and HCL-LSH; FHIR on CTS-HC. The strategy
   firms' and Big Four pages read name none of these. **No retrieved firm page names functional
   safety, IEC 61508, ISO 26262, ISO 10218, ISO 13849 or IEC 62443.**
5. **Robotics is published as a practice by few firms.** Bertrandt lists Robotics as an industry
   cluster with a four-step approach (BER-ROBO); Reply publishes "Robotics & Autonomous Things"
   (REPLY-ROBO); Accenture lists "Advanced automation & robotics" under digital engineering and
   manufacturing (ACN-IX); HCLTech publishes "Physical AI and AIoT" and names "Autonomous mobility
   and robotics" (HCL-PHYS, HCL-ENG); Wipro Engineering publishes articles on autonomous robotics
   and a line "Deploy AI for drones, robots, inspection, asset management and operations"
   (WIP-ENG); LTTS names robotics among its Industry 4.0 expertise (LTTS-I40); Akkodis lists
   "Robotics & Automation" (AKK-MFG). BCG has a sector named "Machinery and Industrial Automation"
   (BCG-IND).

## 3. Inventory of industry offerings

One row per distinct offering, normalised across firms. "Firms" lists only firms whose page was
read and names the offering; the source ids follow. Verdicts (§5 explains each class):
**EXISTS** (an asset in `plugins/` covers the work at generic level), **PLANNED** (a roadmap
milestone covers it), **GAP** (new requirement in §7–§8), **OUT OF REACH** (a coding agent cannot
do it; the reason is in the row). *(norm.)* marks a cell that is the analyst's normalisation.

### 3.1 Healthcare — providers, payers, public health

| Id | Offering | What the client receives | Who does it | Firms and sources | Verdict | Anchor or reason |
|---|---|---|---|---|---|---|
| HC-01 | Care-delivery and clinician-experience transformation for providers | operating-model and workflow redesign, workforce programme *(norm.)* | health strategy consultants, clinical change leads *(norm.)* | Accenture (ACN-HEALTH "Equip clinicians to deliver better experiences"), EY (EY-HEALTH), KPMG (KPMG-HC), IBM ("Smarter, connected hospitals", IBM-HC), Atos (ATOS-HLS), Bain (BAIN-HC) | OUT OF REACH | organisational change inside a care provider; there is no repository artefact to check |
| HC-02 | Patient-record and health-data exchange platforms | integrated or exchanged electronic health records, shared medical record integration | health-IT architects, interoperability engineers *(norm.)* | Accenture ("secure, reliable, accessible records", ACN-HEALTH), DXC ("Patient Data Exchange", DXC-HC), Atos (shared medical record integration, ATOS-HLS) | GAP | REQ-CONS-IND-031, -033 (health-data interoperability checks in the healthcare pack) |
| HC-03 | Payer core administration, claims and government-programme operations | core administration platform, claims processing, credentialing, programme compliance operations | payer platform engineers, operations staff *(norm.)* | Accenture (Health Payers, ACN-HEALTH), Cognizant (payer solutions, TriZetto Unify, CTS-HC), DXC ("Modernized Core Administration System", DXC-HC), Wipro (claims processing, Provider Credentialing, Medicaid offerings, WIP-HC) | OUT OF REACH | proprietary payer platforms and outsourced operations run under national programme rules |
| HC-04 | Payer–provider interoperability interfaces, electronic prior authorisation | API-based exchange between payer and provider workflows | integration engineers *(norm.)* | Cognizant ("Electronic Prior Authorization is the first solution to go live", CTS-HC) | GAP | REQ-CONS-IND-033 (interface conformance evidence against the exchange standard the project declares) |
| HC-05 | Clinical-coding automation | machine-learning assisted medical coding | data scientists, coding specialists *(norm.)* | DXC ("Medical Coding ML", DXC-HC) | GAP | REQ-CONS-IND-032 (terminology and code-system provenance checks); model evaluation itself EXISTS (`plugins/foundry-data/agents/model-evaluator.md`) |
| HC-06 | Health data, analytics and AI | data platforms, analytics, AI use cases | data engineers, data scientists, AI governance leads *(norm.)* | EY ("Unlocking insights with secure data and responsible AI", EY-HEALTH), KPMG ("Intelligent healthcare", KPMG-HC), IBM (IBM-HC), CGI (CGI-HEALTH), Accenture (ACN-HEALTH) | EXISTS | generic level: `plugins/foundry-data/agents/model-evaluator.md`, `plugins/foundry-legal/agents/ai-governance-analyst.md`, `plugins/foundry-legal/agents/privacy-engineer.md`. Health-specific limits are HC-07 |
| HC-07 | Health-data protection and security compliance | compliant platforms and controls for health information | security and privacy engineers, compliance officers *(norm.)* | IBM (names HIPAA, IBM-HC), NTT DATA (names HIPAA, NTT-HC), DXC ("Security and compliance", DXC-HC), Akkodis (names HIPAA, AKK-LSH), HCLTech (names HIPAA, HCL-LSH) | EXISTS | controls keyed on `sector.health` and `data.health` in `plugins/foundry-legal/packs/eu.json`, `it.json`, `north-america.json` (counts in §5.2); depth is REQ-CONS-IND-030 |
| HC-08 | Public-health and health-and-human-services programmes | programme delivery for national, state and local bodies | public-sector programme teams *(norm.)* | Accenture (Public Health, ACN-HEALTH), Deloitte (Health & Human Services, DEL-IND), Capgemini (Health and social care, CAP-HC, CAP-PUB) | OUT OF REACH | public programme delivery under procurement and statutory duties |
| HC-09 | Provider finance, ERP and operational savings | cash-saving programmes, ERP transformation | finance consultants, ERP teams *(norm.)* | KPMG ("Delivering Rapid Cash Savings", ERP transformation case, KPMG-HC), EY ("Achieving financial sustainability under rising pressures", EY-HEALTH) | OUT OF REACH | hospital finance and vendor ERP programmes |
| HC-10 | Healthcare platform, cloud and infrastructure services | hosted platforms, cloud migration, managed services | cloud architects, platform engineers *(norm.)* | IBM ("Healthcare platform services", IBM-HC), DXC ("Healthcare in the cloud", DXC-HC), Capgemini (public-cloud case, CAP-HC) | EXISTS | generic level: `plugins/foundry-ops/agents/cloud-architect.md`, `plugins/foundry-ops/skills/provision-environment` |
| HC-11 | Digital patient engagement and digital-health applications | patient apps, connected-health platforms, engagement programmes | product teams, UX, mobile engineers *(norm.)* | NTT DATA ("Digital Patient Engagement", NTT-LS), Cognizant ("Digital health", CTS-LS), LTTS ("Digital Health", LTTS-MED), Capgemini (connected health research, CAP-HC) | GAP | REQ-CONS-IND-034 (intended-purpose record and device-qualification question before a health app ships) |

### 3.2 Life sciences — pharma, biotech, medical devices, regulatory and clinical affairs

| Id | Offering | What the client receives | Who does it | Firms and sources | Verdict | Anchor or reason |
|---|---|---|---|---|---|---|
| LS-01 | Research, discovery and preclinical informatics | discovery informatics, lab automation, portfolio and target work | scientists, informatics engineers *(norm.)* | Accenture ("Advance R&D with intelligent technology and scientific innovation", ACN-LS), Cognizant ("Discovery and preclinical", CTS-LS), NTT DATA ("Discovery and Preclinical Studies", NTT-LS), Capgemini ("Intelligent research and development", CAP-LS) | OUT OF REACH | laboratory operations and proprietary scientific data; the software parts use existing dev and data assets |
| LS-02 | Clinical development and trial operations | trial start-up, recruitment, execution, clinical data management, site and patient technology | clinical operations, data managers, biostatisticians *(norm.)* | IQVIA (Predictive Clinical Development; Data Management; Laboratories; site and patient suites, IQV-RD, IQV-SOL), Cognizant (Clinical Systems Connector, CTS-LS), DXC (ClinicalWorks, DXC-LS), NTT DATA ("Clinical Drug Development", NTT-LS), Capgemini ("Connecting patients, sites, and data", CAP-LS) | OUT OF REACH | conducting a trial is a sponsor and investigator duty with real patients |
| LS-03 | Regulatory affairs and submissions | regulatory strategy, labelling, publishing, submission processes, regulatory information management, regulatory intelligence | regulatory affairs specialists, publishers *(norm.)* | IQVIA ("regulatory strategy, labeling, publishing, and intelligence solutions … from early drug development through submissions and post-registration", SmartSolve RIM, IQV-REG), DXC ("Regulatory Submission Services", readiness for eCTD 4.0, FirstPoint RIM.AI, DXC-LS), HCLTech (Intelligent Regulatory Platform case, HCL-LSH), Cyient ("Quality and regulatory affairs", CYI-HLS), LTTS ("Quality & Regulatory Assurance (QARA)", LTTS-MED), Bertrandt ("Quality Management & Regulatory Affairs", BER-MED) | GAP | REQ-CONS-IND-040 (evidence index for a submission file; Foundry never authors or files a submission) |
| LS-04 | Quality compliance and quality management systems | eQMS deployment, quality process improvement, audit readiness, establishment of a QMS | quality managers, QA engineers *(norm.)* | IQVIA (SmartSolve eQMS, "Quality Process Improvement", IQV-QUAL), Cyient ("integrated QMS … automated compliance checks", CYI-HLS), NTT DATA ("Quality and Regulatory Assurance", NTT-LS), Bertrandt ("ISO 13485-certified development service provider", BER-MED) | PLANNED | M72 (integrated management system core) supplies the shared management-system records; the medical-device QMS delta is REQ-CONS-IND-041 |
| LS-05 | Computer system validation and computer software assurance | validation approach, validation evidence, system design and implementation, training | validation engineers, QA *(norm.)* | IQVIA ("Computer System Validation (CSV) and Computer Software Assurance (CSA)", IQV-QUAL), Expleo ("regulatory compliance, quality, engineering, software quality", EXPLEO-LS), Wipro (article on GxP impact in ticket prioritisation, WIP-LS) | GAP | REQ-CONS-IND-042 (validation evidence pack for a computerised system the project declares GxP-relevant) |
| LS-06 | Drug safety and pharmacovigilance | case processing, safety operations, vigilance platform | safety physicians, case processors *(norm.)* | IQVIA ("DRUG SAFETY AND PHARMACOVIGILANCE", Vigilance Platform, IQV-COMP), DXC (DXC-LS), Akkodis (AKK-LSH), HCLTech (HCL-LSH), Wipro (WIP-LS) | OUT OF REACH | a marketing-authorisation holder's legal duty, exercised on real patient reports |
| LS-07 | Real-world evidence and health-data assets | study design, evidence generation, access to data networks | epidemiologists, data scientists *(norm.)* | IQVIA ("RWE that answers crucial clinical, regulatory and commercial questions", IQV-RWE) | OUT OF REACH | rests on proprietary data networks and scientific study conduct |
| LS-08 | Commercial, HCP engagement and market access | launch strategy, pricing and market access, HCP engagement, commercial compliance | commercial consultants, medical affairs *(norm.)* | Accenture ("Modernize your commercial model", ACN-LS), Capgemini ("Healthcare professional (HCP) engagement", CAP-LS), IQVIA (Commercialization family, Commercial Compliance, IQV-SOL), DXC ("Commercial Operations Optimization", DXC-LS) | PLANNED | M24 (sales), M25 (marketing) at generic level. Promotion rules for medicines are not in any pack: Q6 |
| LS-09 | Pharmaceutical manufacturing and supply chain | manufacturing systems, digitised manufacturing methods, supply-chain redesign | manufacturing engineers, MES teams *(norm.)* | Accenture ("Upgrade your supply chain", ACN-LS), EY ("Configure adaptive manufacturing and supply chains", EY-LS), NTT DATA ("Manufacturing for Life Sciences", NTT-LS), Cognizant (names MES and GMP, CTS-LS), Atos (CPI pharmaceutical manufacturing case, ATOS-HLS), Expleo (EXPLEO-LS) | OUT OF REACH | physical production under manufacturing-practice rules; software parts fall under MR rows |
| LS-10 | Medical-device hardware and mechanical development | electronics, sensors, firmware integration, mechanical design, prototypes, production lines | hardware, mechanical and manufacturing engineers *(norm.)* | Bertrandt (Hardware Development; Mechanical Design; Manufacturing Technology & Production Lines, BER-MED), LTTS ("Device and Sustenance Engineering", "Digital Manufacturing", LTTS-MED), Wipro ("software, mechanical and electronic engineering to design, develop and validate … connected products", WIP-MD), Akkodis (Med-Tech, AKK-LSH) | OUT OF REACH | physical design, prototyping and production |
| LS-11 | Medical-device and health software engineering | device software and apps developed under a quality system, with lifecycle records | software engineers, software quality engineers *(norm.)* | Bertrandt ("Software & Apps", "Development in accordance with ISO 13485", BER-MED; names IEC 62304), LTTS (names IEC 62304, SaMD, LTTS-MED), Cyient (platform engineering, CyBUILD.AI, CYI-HLS), HCLTech (MedTech, HCL-ENG, HCL-LSH), Capgemini ("Building the future of connected MedTech", CAP-LS) | GAP | REQ-CONS-IND-035 to -039 (software lifecycle evidence in the healthcare pack) |
| LS-12 | Verification, validation and laboratory testing | system testing, endurance and software testing, accredited physical testing, DQ/IQ/OQ/PQ qualification, test-method validation | test engineers, laboratory staff *(norm.)* | Bertrandt ("System Testing", "Testing & Analysis (V&V)", "Accredited Testing Laboratory", "Qualification of devices and systems in accordance with DQ, IQ, OQ, and PQ", BER-MED), Cyient (CyFAST automated testing framework, CYI-HLS) | OUT OF REACH | accredited physical testing. The software verification records are LS-11 |
| LS-13 | Risk management, audits and gap analyses for devices | risk analyses, audits, gap analyses | risk managers, auditors *(norm.)* | Bertrandt ("Conducting risk analyses in accordance with ISO 14971, as well as audits and GAP analyses", BER-MED), LTTS (names ISO 14971, LTTS-MED) | GAP | REQ-CONS-IND-036 (hazard-to-control-to-verification trace check; the hazards and their acceptability are a named human's) |
| LS-14 | Technical documentation and design-history traceability | technical documentation for the regulation, traceable design history file | technical writers, systems engineers *(norm.)* | Bertrandt ("Technical documentation in accordance with MDR and ISO 13485"; "Preparation and adaptation of technical documentation in accordance with EU regulations and the MDR", BER-MED), Cyient ("Integrated ALM-PLM for traceable DHF", CYI-HLS) | GAP | REQ-CONS-IND-037 (requirement → design → test → release trace as a check) |
| LS-15 | Clinical evaluation support | clinical evaluation report process support, literature reporting | clinical and medical writers *(norm.)* | LTTS ("Solution optimizes the Clinical Evaluation Report (CER) process by automating literature reporting", LTTS-MED) | OUT OF REACH | clinical judgement. Foundry may list the documents a named evaluator supplied (REQ-CONS-IND-040) |
| LS-16 | AI-enabled diagnostics and software as a medical device | AI imaging and diagnostic products, decision-support platforms | ML engineers, clinical specialists *(norm.)* | LTTS (Chest-rAi; Software Defined Endoscopy; names SaMD, LTTS-MED), Cyient (MediQWorks.AI; "AI pathology for faster detection", CYI-HLS), HCLTech ("The new MedTech imperative: From insights to autonomy", HCL-ENG) | GAP | REQ-CONS-IND-038 (change record and evaluation evidence for a learning component); clinical performance stays OUT OF REACH (§9) |
| LS-17 | Device cybersecurity and post-market digital enablement | security activities in the product lifecycle, post-market monitoring tooling | product security engineers *(norm.)* | LTTS ("Post-market Digital Enablement", "How do I future-proof quality and compliance for FDA QMSR and EU MDR?", LTTS-MED), Wipro ("Remote Healthcare Device Monitoring and Analytics", WIP-MD) | GAP | REQ-CONS-IND-039; generic review EXISTS (`plugins/foundry-dev/skills/threat-model`, `plugins/foundry-dev/agents/supply-chain-guardian.md`) |

### 3.3 Robotics, industrial automation and manufacturing

| Id | Offering | What the client receives | Who does it | Firms and sources | Verdict | Anchor or reason |
|---|---|---|---|---|---|---|
| MR-01 | Smart-factory and Industry 4.0 programmes | roadmap, plant digitalisation programme, operating model | manufacturing consultants, OT and IT architects *(norm.)* | Accenture (ACN-IX, ACN-INDEQ "Drive hyper-automation"), Capgemini ("Intelligent industry", CAP-II, CAP-MFG), DXC ("Smart Manufacturing", "Manufacturing Operations Consulting", DXC-MFG), LTTS (LTTS-I40), Atos ("Smart factory", ATOS-MFG), HCLTech ("Embrace Industry 4.0", HCL-MFG), KPMG ("Intelligent manufacturing", KPMG-IM), Expleo (EXPLEO-IND), Bertrandt (Smart Industry: Retrofit; Digital Solutions; Smart Apps, BER-SMART) | OUT OF REACH | a plant programme; no hook can observe or gate a shop floor |
| MR-02 | Manufacturing execution and operations systems | MES/MOM rollout and integration | MES consultants, integration engineers *(norm.)* | LTTS (names MES/MOM, LTTS-I40), DXC (names MES, DXC-MFG), HCLTech (HCL-MFG), Atos (ATOS-MFG), CGI (CGI-MFG; ISA-95 named on CGI-LS), Akkodis (AKK-MFG) | OUT OF REACH | vendor product rollout on site. Integration contract design EXISTS (`plugins/foundry-dev/agents/integration-architect.md`) |
| MR-03 | Product lifecycle management and digital continuity | PLM rollout, ALM–PLM integration, digital thread | PLM consultants *(norm.)* | Capgemini Engineering ("Product lifecycle management", CAPE-BRAND), HCLTech ("Digital Continuity and Manufacturing", "Lifecycle Management Services", HCL-HOME, HCL-MFG), DXC (DXC-MFG), Atos (ATOS-MFG), Cyient (CYI-HLS), Sopra Steria (SOPRA-IND page text), Akkodis (AKK-MFG) | OUT OF REACH | vendor PLM programmes. The traceability idea is reused in REQ-CONS-IND-037 and -053 |
| MR-04 | Digital twin and simulation | virtual validation of a use case, simulation models, twin platforms | simulation engineers *(norm.)* | Bertrandt ("Use cases are virtually validated using simulation and digital twin technology", BER-ROBO), HCLTech (SmarTwin, HCL-PHYS), Reply ("Scaling Otto Group's logistics with a digital twin"; NVIDIA Physical AI Specialization news, REPLY-ROBO, REPLY-HOME), LTTS (LTwin, LTTS-IND), Atos, Cyient, Akkodis, Expleo (page text) | GAP | REQ-CONS-IND-052 (simulation-before-hardware evidence gate) |
| MR-05 | Robotics use-case assessment and proof of concept | use-case shortlist, potential assessment, digital PoC, physical PoC, rollout plan, KPI-based results | robotics consultants, process analysts | Bertrandt — the only page read that publishes its **steps**: "1. Robotics Assessment", "2. Digital Robotics PoC", "3. Physical Robotics PoC", "4. Rollout & Scaling" (BER-ROBO); Accenture ("Advanced automation & robotics", ACN-IX) | GAP | REQ-CONS-IND-050 (`assess-robot-use-case` skill and its artifact) |
| MR-06 | Robot software engineering | perception, path planning and motion prediction, fleet management, edge software, mission configuration, integration | robotics software engineers, ML engineers *(norm.)* | Reply ("Cloud robotics", "fleet management for the Internet of Robotic Things", "Computer vision and deep learning … path planning and motion prediction", names ROS 2, REPLY-ROBO), HCLTech ("Autonomous mobility and robotics", HCL-ENG; Physical AI Solution Stack, HCL-PHYS), Wipro ("Deploy AI for drones, robots, inspection, asset management and operations", WIP-ENG) | GAP | REQ-CONS-IND-051, -053, -054 (robotics pack); the pack-as-data mechanism for stacks is PLANNED (M104) |
| MR-07 | Embedded systems and firmware engineering | embedded software, firmware integration and maintenance, electronics | embedded engineers *(norm.)* | Capgemini Engineering ("Embedded systems engineering", CAPE-BRAND), Bertrandt ("Integration and customization of firmware", BER-MED), Wipro (WIP-ENG), HCLTech ("From silicon to software to the shop floor", HCL-ENG), LTTS (LTTS-IND), Tata Elxsi (ELXSI-HOME headlines) | GAP | REQ-CONS-IND-055 (embedded profile of the robotics pack). No embedded stack appears among the Phase 4 stack milestones M45–M53 |
| MR-08 | Regulatory-compliance and product-safety engineering for machinery and plants | compliance engineering, worker-safety solutions | compliance and safety engineers *(norm.)* | LTTS ("Regulatory Compliance Engineering"; "AI-powered Worker Safety"; SafeX, LTTS-IND) | GAP | REQ-CONS-IND-056 (machinery-safety evidence index); no retrieved firm page describes functional-safety services in detail (§2.3 item 4) |
| MR-09 | Industrial IoT, asset health and predictive maintenance | connected-asset platforms, condition models | IoT and data engineers *(norm.)* | LTTS (Asset Health Framework; Asset Reliability Center, LTTS-IND), Wipro (Industrial Asset AI, WIP-ENG), Cognizant ("How industrial IoT is transforming manufacturing", CTS-MFG), Atos ("Connected products and services", ATOS-MFG), Reply ("Predictive Maintenance with SPOT", REPLY-ROBO) | EXISTS | generic level: `plugins/foundry-data/agents/ml-engineer.md`, `plugins/foundry-data/agents/mlops-engineer.md`, `plugins/foundry-quality/agents/observability-engineer.md` |
| MR-10 | Automated visual inspection and quality AI | inspection models, quality analytics | ML engineers *(norm.)* | HCLTech (VisionX; Kinetic AI.Inspect; Kinetic AI.QA, HCL-PHYS), Reply ("Automated Visual Inspection", REPLY-ROBO), LTTS ("Predictive Quality", LTTS-MED) | EXISTS | generic level: `plugins/foundry-data/skills/evaluate-model`, `plugins/foundry-data/agents/model-evaluator.md` |
| MR-11 | Industrial and operational-technology cybersecurity | security for plants and connected machines | OT security engineers *(norm.)* | Atos ("End-to-end Cyber Security for Manufacturing", ATOS-MFG), Reply ("Physical AI Cybersecurity", REPLY-ROBO), LTTS (Connected Security; CySAF, LTTS-IND), DXC ("Who do you trust? In manufacturing, the answer is no one", DXC-MFG) | GAP | REQ-CONS-IND-057. ROADMAP §9 lists "industrial control security" as not now: Q2 |
| MR-12 | Manufacturing ERP and business-IT modernisation | ERP consolidation and migration | ERP teams *(norm.)* | DXC ("Business IT & Modernization"; ERP cases, DXC-MFG), EY (finance transformation, EY-IP), Wipro (WIP-MFG cases) | OUT OF REACH | vendor ERP programmes |
| MR-13 | Supply-chain network redesign | supply-chain strategy and operations | supply-chain consultants *(norm.)* | Accenture ("Supply Chain", ACN-IX), Atos ("Intelligent supply chain", ATOS-MFG), HCLTech (Supply Chain, HCL-HOME) | OUT OF REACH | organisational and physical network change |
| MR-14 | Connected products, servitisation and after-sales | "as-a-service" models, connected-product platforms, aftermarket platforms | product and platform teams *(norm.)* | Accenture ("Turn connected products into 'as-a-service' models", ACN-INDEQ), Capgemini (servitisation, CAP-II), Atos (ATOS-MFG), HCLTech (Aftermarket Cloud, HCL-HOME) | EXISTS | the software is ordinary platform engineering: `plugins/foundry-dev/agents/solution-architect.md`, `plugins/foundry-dev/agents/integration-architect.md`. The business model is other slices' work |
| MR-15 | Plant engineering and capital-project services | plant design, CAPEX project services, plant sustenance | plant engineers *(norm.)* | LTTS (Plant Engineering; CAPEX Project E/EPCM Services; Plant Sustenance & Management; PSM, LTTS-IND), Accenture (capital projects, ACN-IX) | OUT OF REACH | physical plant engineering |
| MR-16 | Semiconductor and silicon engineering | chip design services | silicon engineers *(norm.)* | Wipro (Turnkey Silicon Solution, WIP-ENG), HCLTech ("The strategic shift towards custom silicon", HCL-ENG), LTTS (Semiconductors, LTTS-IND) | OUT OF REACH | chip design tool chains and fabrication |
| MR-17 | Drones and autonomous inspection | autonomous inspection missions, drone logistics | robotics and aviation engineers *(norm.)* | Reply ("Autonomous industrial inspections", "Automated 24/7 inspection of a solar park", "LEA Reply Drone", REPLY-ROBO), Wipro (drones, WIP-ENG) | GAP | REQ-CONS-IND-058 (aerial profile: the airspace rule is a link to law, never a check) |
| MR-18 | Physical robot validation environments, humanoids | validation under real-world conditions in a robotics facility | robotics lab staff | Bertrandt ("Validation under real-world conditions in cooperation with the NEURA Gym", BER-ROBO), Reply (humanoid robots, REPLY-ROBO) | OUT OF REACH | a physical facility and physical robots |

### 3.4 Financial services — banking, insurance, capital markets, payments

| Id | Offering | What the client receives | Who does it | Firms and sources | Verdict | Anchor or reason |
|---|---|---|---|---|---|---|
| FS-01 | Core banking modernisation | core platform modernisation, mainframe modernisation | banking architects *(norm.)* | DXC ("Core banking modernization", "Hogan services", DXC-BANK), Capgemini ("Composable approach unlocks scalable mainframe modernization", CAP-BANK), CGI (CGI-BANK) | OUT OF REACH | a bank's core platform under prudential supervision |
| FS-02 | Payments | payments platforms and strategy | payments specialists *(norm.)* | BCG ("Payments and Transaction Banking", BCG-IND), CGI (CGI All Payments, CGI-IND), Capgemini (World Payments Report, CAP-BANK) | PLANNED | M57 carries the PCI DSS pack; the payments outline pack is REQ-CONS-IND-061 |
| FS-03 | Open-banking interfaces | open-banking solutions | API engineers *(norm.)* | DXC ("Open banking solutions", DXC-BANK) | GAP | REQ-CONS-IND-061 (financial-services outline pack) |
| FS-04 | Capital-markets trading and post-trade, distributed ledger | trading transformation, market infrastructure | capital-markets consultants *(norm.)* | Accenture ("Transform Trading", "Use distributed ledger technologies to transform infrastructures", ACN-CAPM), DXC (Capital Markets; Corporate Treasury, DXC-IND) | OUT OF REACH | licensed market participants and infrastructures |
| FS-05 | Wealth and asset-management technology | wealth platforms | wealth-tech teams *(norm.)* | DXC ("Wealth management technology", DXC-BANK), CGI (CGI Wealth360, CGI-IND), EY (Wealth & Asset Management, EY-IND) | OUT OF REACH | regulated investment services; any output would touch financial advice |
| FS-06 | Insurance core platforms, underwriting and claims | policy administration modernisation, underwriting AI, claims | insurance platform teams, actuaries *(norm.)* | Accenture ("AI is the transformative technology for underwriting", ACN-INS), DXC (DXC Assure, London Market, DXC-INS), Capgemini (Insurance, CAP-IND) | OUT OF REACH | licensed insurers' platforms and actuarial judgement |
| FS-07 | Credit and trade-finance platforms | lending and trade platforms | banking product teams *(norm.)* | CGI (CGI Credit Studio; CGI Trade360, CGI-IND) | OUT OF REACH | proprietary bank platforms |
| FS-08 | Risk, regulation and operational resilience | compliance and resilience programmes | risk and compliance consultants *(norm.)* | Capgemini ("Digital sovereignty enables organizations to protect data, ensure compliance", CAP-BANK), Deloitte (Financial Services group, DEL-IND), EY (EY-IND) | EXISTS | controls keyed on `sector.finance`, `sector.insurance` and `org.financial-entity` in `plugins/foundry-legal/packs/eu.json` and `north-america.json`; re-read PLANNED in M62 |
| FS-09 | Sustainable finance | sustainability services for financial institutions | ESG specialists *(norm.)* | EY ("Sustainable finance", EY-IND) | PLANNED | M61 (ESG and integrity) |
| FS-10 | Fintech and insurtech builds | new digital financial products | product engineering teams *(norm.)* | BCG (Fintech; Insurtech, BCG-IND), HCLTech (Fintech, HCL-HOME) | GAP | REQ-CONS-IND-061; the licensing question is §9 |

### 3.5 Public sector and defence

| Id | Offering | What the client receives | Who does it | Firms and sources | Verdict | Anchor or reason |
|---|---|---|---|---|---|---|
| PS-01 | Digital government services and platforms | citizen services, government platforms | public-sector delivery teams *(norm.)* | Capgemini ("Public administration", eGovernment Benchmark, CAP-PUB), DXC ("Government-as-a-Platform", "Agentic Government Transformation", DXC-PUB), CGI (CGI-GOV), BCG (Digital Government, BCG-IND), EY (EY-IND) | GAP | REQ-CONS-IND-062 (public-sector outline pack); accessibility EXISTS (`plugins/foundry-dev/skills/audit-accessibility`, `plugins/foundry-legal/skills/accessibility-statement`) |
| PS-02 | Tax, customs and welfare systems | administration systems | public-sector SI teams *(norm.)* | Capgemini ("Tax and customs", "Welfare", CAP-PUB) | OUT OF REACH | statutory systems of an authority |
| PS-03 | Defence and intelligence | defence systems and services | cleared staff | IBM (Defense, IBM-IND), Capgemini (Defense, CAP-PUB), Deloitte (Defense, Security & Justice, DEL-IND), Sopra Steria (Defence & Security, SOPRA-IND), Atos (Public Sector and Defense, ATOS-IND) | OUT OF REACH | personnel clearance and export-control regimes; also outside Foundry's mission (personal projects) |
| PS-04 | Sovereign cloud and sovereign AI | sovereign platforms | cloud and security architects *(norm.)* | DXC ("Secure Sovereign AI", DXC-PUB), Capgemini ("Digital sovereignty in the public sector", CAP-PUB) | GAP | REQ-CONS-IND-062 (data-location facts in the public-sector outline pack) |
| PS-05 | Public security, safety and justice | security and justice systems | public-sector SI teams *(norm.)* | Capgemini ("Public security and safety", CAP-PUB), Deloitte (DEL-IND) | OUT OF REACH | law-enforcement systems |
| PS-06 | Space | mission-critical ground and data systems | space engineers *(norm.)* | CGI ("Providing secure mission-critical solutions", CGI-SPACE), IBM (Space, IBM-IND), KPMG (Space Capabilities, KPMG-IM), Sopra Steria (SOPRA-IND), Bertrandt (Space, BER-IND), Expleo (Space, EXPLEO-IND) | OUT OF REACH | mission systems under agency standards; listed in the aerospace outline (§8.3) |

### 3.6 Energy, utilities and resources

| Id | Offering | What the client receives | Who does it | Firms and sources | Verdict | Anchor or reason |
|---|---|---|---|---|---|---|
| EU-01 | Grid and utility operations | smart-grid programmes, grid data platforms, operations transformation | utility engineers, OT architects *(norm.)* | Capgemini ("Smart grid – technologies for the future", CAP-EU), CGI (CGI OpenGrid360, CGI-UTIL), Accenture ("Transform end-to-end utility operations with agentic industrial AI", ACN-UTIL) | OUT OF REACH | operation of critical infrastructure |
| EU-02 | Utility customer and billing platforms | customer platforms | utility IT teams *(norm.)* | Capgemini (customer cases, CAP-EU), Accenture ("Reinvent customer and enterprise value", ACN-UTIL) | OUT OF REACH | utility billing systems under sector regulation; the generic software uses dev assets |
| EU-03 | Energy transition and decarbonisation | decarbonisation programmes, carbon data | sustainability consultants *(norm.)* | Accenture ("delivering tangible decarbonization outcomes", ACN-ENERGY), BCG (Energy Transition, BCG-IND), EY (Global renewables, EY-IND) | PLANNED | M61 (ESG and integrity). ROADMAP §9 records energy-management checks as not repository-observable |
| EU-04 | Security of energy assets | protection of digital core and physical assets | OT security engineers *(norm.)* | Accenture ("Secure the digital core and protect your physical assets", ACN-ENERGY) | GAP | REQ-CONS-IND-057 and the energy outline pack REQ-CONS-IND-063 |
| EU-05 | Oil and gas, mining and resources operations | operations digitalisation | domain engineers *(norm.)* | DXC (Oil & Gas; Mining, DXC-IND), Cyient (Energy; Mining and minerals, CYI-IND), LTTS (Oil & Gas, LTTS-IND), Bain (Oil & Gas; Mining; Metals, BAIN-IND) | OUT OF REACH | physical operations |
| EU-06 | Capital projects | project execution | project engineers *(norm.)* | Accenture ("The capital projects execution gap", ACN-IX; "Improve project performance", ACN-UTIL), LTTS (CAPEX services, LTTS-IND) | OUT OF REACH | physical construction programmes |

### 3.7 Retail and consumer goods

| Id | Offering | What the client receives | Who does it | Firms and sources | Verdict | Anchor or reason |
|---|---|---|---|---|---|---|
| RC-01 | Commerce and omnichannel platforms | commerce platforms joining digital and physical retail | commerce engineers *(norm.)* | Accenture ("Bridge digital and physical retail", ACN-RETAIL; commerce strategy, ACN-CGS) | EXISTS | generic level: `plugins/foundry-dev` application agents; payments via M57 |
| RC-02 | Loyalty, personalisation and marketing | loyalty and pricing programmes, consumer data | marketing technologists *(norm.)* | Reply (Sainsbury's loyalty case, REPLY-HOME), Accenture ("The future of CPG is in data", ACN-CGS) | PLANNED | M25 (marketing) |
| RC-03 | Store operations and frontline workforce | frontline tools, operations redesign | retail operations consultants *(norm.)* | Accenture ("Empower your frontline workforce", ACN-RETAIL) | OUT OF REACH | store operations |
| RC-04 | Fulfilment and warehouse automation | robot-assisted fulfilment, micro-fulfilment | logistics engineers *(norm.)* | Reply ("Robot-assisted fulfillment", LEA Reply, REPLY-HOME, REPLY-ROBO) | OUT OF REACH | physical warehouses; robot software is MR-06 |
| RC-05 | Product traceability and product passports | traceability platforms | supply-chain data engineers *(norm.)* | Capgemini ("Product Traceability for Automotive … European product passport regulations applying to batteries", CAP-AUTO) | GAP | REQ-CONS-IND-064 (retail and consumer outline pack: product-identifier and traceability data checks) |
| RC-06 | Sustainable products and operations | net-zero programmes | sustainability consultants *(norm.)* | Accenture ("Prioritize net-zero", ACN-CGS) | PLANNED | M61 |

### 3.8 Telecommunications

| Id | Offering | What the client receives | Who does it | Firms and sources | Verdict | Anchor or reason |
|---|---|---|---|---|---|---|
| TE-01 | Network transformation and autonomous networks | network programmes, self-healing network operations | network engineers *(norm.)* | Capgemini ("Network transformation", CAP-TEL), Wipro (Telco Autonomous Network Operations, WIP-ENG), Accenture ("Drive growth with your network transformation", ACN-CM) | OUT OF REACH | operator networks |
| TE-02 | Customer, service and business-support systems | customer experience and service platforms | telecom IT teams *(norm.)* | Accenture ("Engage customers with service and experience", ACN-CM), Capgemini ("Intelligent telecoms", CAP-TEL) | OUT OF REACH | operator platforms |
| TE-03 | Network-equipment and connectivity engineering | product engineering for equipment providers | telecom R&D engineers *(norm.)* | Capgemini ("Network equipment provider (NEP) services", CAP-TEL; "Network engineering and product sustenance", CAPE-BRAND), LTTS (NexGen Comms, LTTS-IND), Cyient (Connectivity, CYI-IND) | OUT OF REACH | equipment R&D with conformance laboratories |
| TE-04 | Telecom risk and regulation | regulatory programmes | compliance consultants *(norm.)* | Capgemini ("Risk and regulation", CAP-TEL) | GAP | REQ-CONS-IND-065 (telecom outline pack); `sector.telecom` controls EXIST in `eu.json` and `it.json` |
| TE-05 | Enterprise services and private networks | services for enterprises, private 5G | telecom solution architects *(norm.)* | Accenture ("Deliver new services to enterprises and SMBs", ACN-CM), Capgemini (5G private networks, CAP-II) | OUT OF REACH | licensed spectrum and operator services |

### 3.9 Media and entertainment

| Id | Offering | What the client receives | Who does it | Firms and sources | Verdict | Anchor or reason |
|---|---|---|---|---|---|---|
| ME-01 | Advertising strategy and ad technology | advertising models | media strategists *(norm.)* | Accenture ("Win the attention game with bold, reimagined ad strategies", ACN-CM) | PLANNED | M25; `product.ad-tech` is an existing profile fact |
| ME-02 | Content and streaming platforms | media platforms and engineering | media engineers *(norm.)* | Capgemini (Media and entertainment, CAP-IND), LTTS (Media & Entertainment, LTTS-IND), BCG (Future of Television, BCG-IND) | EXISTS | generic level: `plugins/foundry-dev`, `plugins/foundry-ops` |
| ME-03 | Sports and major events | event technology | event delivery teams *(norm.)* | Atos (Sports and Major Events, ATOS-IND), Deloitte (Sports, DEL-IND) | OUT OF REACH | live event operations |

### 3.10 Automotive and mobility

| Id | Offering | What the client receives | Who does it | Firms and sources | Verdict | Anchor or reason |
|---|---|---|---|---|---|---|
| AU-01 | Software-defined vehicle platforms | vehicle software platforms, engineering tool chains | automotive software engineers *(norm.)* | Accenture ("Software Defined Vehicles", ACN-IX), Capgemini ("Software-driven mobility", CAP-AUTO), DXC ("Software Platform", "Automotive's AI-powered Software Systems Integrator", DXC-AUTO), LTTS ("Software Defined Mobility", LTTS-AUTO), HCLTech ("From software-defined to AI-defined vehicles", HCL-ENG), Wipro (AutoCortex, WIP-ENG), Tata Elxsi (ELXSI-HOME) | GAP | REQ-CONS-IND-066 (automotive outline pack: process and safety evidence index). Vehicle integration itself is OUT OF REACH |
| AU-02 | Autonomous-driving development and validation | validation platforms, test data | ADAS engineers *(norm.)* | DXC ("Autonomous Driving", "System Testing and Validation", DXC-AUTO), LTTS ("Autonomous Drive", LTTS-AUTO), Bertrandt (Autonomous vehicles, BER-AUTO), Reply ("Validation and synthetic data for next-gen in-cabin monitoring systems", REPLY-ROBO) | OUT OF REACH | vehicle-level validation on tracks and fleets |
| AU-03 | Connected mobility, cockpit and user experience | connected services, digital cockpit | automotive UX and cloud engineers *(norm.)* | DXC ("Digital Cockpit", "Connected Mobility", "User Experience", DXC-AUTO), LTTS ("Smart & Intelligent Cockpit System", LTTS-AUTO), Accenture ("driving experiences", ACN-AUTO) | EXISTS | cloud and UX side at generic level: `plugins/foundry-dev/agents/ux-architect.md`, `plugins/foundry-dev/agents/integration-architect.md` |
| AU-04 | Electrification and charging | electrification engineering, charging services | powertrain and energy engineers *(norm.)* | LTTS ("Vehicle Electrification", LTTS-AUTO), Bertrandt (Electric mobility, BER-AUTO), Reply (charging case, REPLY-HOME) | OUT OF REACH | vehicle and charging hardware |
| AU-05 | Vehicle engineering | body, lighting, vehicle dynamics | mechanical engineers | Bertrandt (vehicle lighting; surfacing; body-in-white, BER-AUTO), LTTS ("Body & Vehicle Dynamics", "Vehicle Engineering", LTTS-AUTO) | OUT OF REACH | mechanical engineering |
| AU-06 | Process-conformant automotive software engineering | engineering to the sector's process-assessment model and quality-system standard | software process and quality engineers *(norm.)* | Tata Elxsi ("ASPICE-Aligned GenAI Platform to Accelerate Automotive Software Engineering", ELXSI-HOME), Akkodis (names IATF 16949, AKK-MFG) | GAP | REQ-CONS-IND-066 |
| AU-07 | Automotive manufacturing services | plant and manufacturing services | manufacturing engineers *(norm.)* | Capgemini ("Intelligent Manufacturing Services for Automotive", CAP-AUTO), DXC (robotics case, DXC-AUTO) | OUT OF REACH | plant operations |

### 3.11 Aerospace

| Id | Offering | What the client receives | Who does it | Firms and sources | Verdict | Anchor or reason |
|---|---|---|---|---|---|---|
| AE-01 | Aerospace R&D and engineering services | design, build and certification support across the lifecycle | aerospace engineers | Capgemini ("R&D and engineering services", CAP-AD), Cyient ("Design Build Certify", CYI-AD), Expleo ("End-to-end operational excellence at aircraft level", EXPLEO-AERO), LTTS (Aerospace, LTTS-IND), Bertrandt (Aerospace, BER-IND) | OUT OF REACH | airworthiness engineering under an approved organisation |
| AE-02 | Airborne and aerospace software quality | software delivery and quality | avionics software engineers *(norm.)* | Expleo ("Deliver faster and better quality software", EXPLEO-AERO) | GAP | REQ-CONS-IND-067 (aerospace outline pack: evidence index only) |
| AE-03 | Maintenance, repair and aftermarket | aftermarket digitalisation, inspection automation | MRO engineers *(norm.)* | Cyient ("Operate Maintain Optimize", CYI-AD), Capgemini ("aircraft inspection automatization", CAP-AD) | OUT OF REACH | approved maintenance organisations |
| AE-04 | Aerospace and defence supply chain and manufacturing | supply-chain and manufacturing programmes | operations consultants *(norm.)* | Accenture ("Digitize to make your supply chain network more responsive and resilient", ACN-AD), KPMG (Aerospace & Defense, KPMG-IM) | OUT OF REACH | physical supply chains |

### 3.12 Transport and logistics, real estate and construction, education, agriculture and food

| Id | Offering | What the client receives | Who does it | Firms and sources | Verdict | Anchor or reason |
|---|---|---|---|---|---|---|
| TL-01 | Airline and airport systems | passenger, operations and terminal systems | aviation IT teams *(norm.)* | DXC (airport master systems integrator case; airline cases, DXC-TT), Accenture (Aviation companies, ACN-TRAVEL) | OUT OF REACH | operational aviation systems |
| TL-02 | Rail engineering and signalling | rolling stock, signalling and infrastructure engineering | rail engineers | Cyient (Rolling stock; Signaling and infrastructure, CYI-RAIL), LTTS (Railway, LTTS-IND), Expleo (Rail & transportation, EXPLEO-IND), Bertrandt (Rail, BER-IND) | OUT OF REACH | safety-authorised rail systems; standards listed in §4.9 |
| TL-03 | Freight and logistics platforms | logistics platforms and analytics | logistics IT teams *(norm.)* | Accenture (Freight and logistics, ACN-INDEQ; Cargo companies, ACN-TRAVEL), Akkodis (Logistics, AKK-MFG), Reply (logistics cases, REPLY-ROBO) | EXISTS | generic level: `plugins/foundry-dev`; identifiers and messages are REQ-CONS-IND-068 |
| TL-04 | Travel and hospitality customer experience | traveller experience programmes | CX teams *(norm.)* | Accenture ("Meet consumer demands with relevant experiences", ACN-TRAVEL), Capgemini (Hospitality and travel, CAP-IND) | PLANNED | M25, M27 |
| RE-01 | Real-estate advisory | outlooks, asset strategy, tokenisation thinking | real-estate advisers | Deloitte ("How tokenized real estate could revolutionize asset management", DEL-RE) | OUT OF REACH | valuation and investment advice |
| RE-02 | Construction and infrastructure programmes | programme strategy and performance | construction consultants | Bain (Construction & Infrastructure, BAIN-CONS), Accenture (Engineering, construction and real estate services, ACN-INDEQ), Deloitte (Industrial Products & Construction, DEL-IPC), Wipro (Engineering Construction Operations, WIP-IND) | OUT OF REACH | physical construction |
| RE-03 | Smart buildings | building management and automation | building-technology engineers *(norm.)* | LTTS (Building Technology & Smart Infrastructure; i-BEMS, LTTS-IND), Reply ("Autonomous mobile robots for smart Building Management", REPLY-ROBO) | OUT OF REACH | installed building systems; a building-data project uses REQ-CONS-IND-069 |
| ED-01 | Education-sector services | strategy and technology for institutions | education consultants *(norm.)* | BCG (Higher Education; K-12 Education, BCG-IND), NTT DATA (Education and Research, NTT-IND), Cognizant (Education, CTS-IND), HCLTech (EdTech, HCL-HOME) | GAP | REQ-CONS-IND-070 (education outline pack) |
| AG-01 | Agribusiness strategy | transformation programmes | strategy consultants | Bain (ECTA approach, BAIN-AGRI), BCG (Agribusiness, BCG-IND) | OUT OF REACH | corporate strategy for agribusiness firms |
| AG-02 | Agricultural and off-highway machinery engineering | machinery engineering | mechanical and embedded engineers | Bertrandt (Agricultural Machinery, BER-AUTO), LTTS (Off-Highway Vehicles, LTTS-IND) | OUT OF REACH | machinery engineering; the embedded software falls under the robotics pack |
| AG-03 | Food-system services | food-sector thinking and programmes | consumer-industry consultants | Deloitte (Future of Food, DEL-IND), Capgemini (sustainable-food client story, CAP-LS) | GAP | REQ-CONS-IND-071 (agriculture and food outline pack: traceability data) |

### 3.13 Cross-industry assets

| Id | Offering | What the client receives | Who does it | Firms and sources | Verdict | Anchor or reason |
|---|---|---|---|---|---|---|
| XI-01 | Proprietary industry platforms and accelerators | licensed products and accelerators | product organisations | IQVIA (SmartSolve; Vigilance Platform; Healthcare-grade AI, IQV-SOL), Cognizant (TriZetto Unify, CTS-HC), DXC (FirstPoint RIM.AI; DXC Assure, DXC-LS, DXC-INS), LTTS (named accelerators, LTTS-IND), HCLTech (VisionX; TraceX; SmarTwin, HCL-PHYS), Cyient (CyBUILD.AI; CyAUDIT.AI, CYI-HLS), CGI (named solutions, CGI-IND) | OUT OF REACH | proprietary products; Foundry ships no vendored third-party content (AUTHORING §0 rule 2) |
| XI-02 | Industry business-process outsourcing | operated processes | operations centres | Cognizant ("Business process services", CTS-LS), Wipro (Medicaid as a Service, WIP-HC) | OUT OF REACH | staffed operations |

## 4. Domain standards and regulators, by industry

How to read these tables. "Read on 2026-12-08" holds only what a retrieved page, regulation text
or regulator database showed, with its source id. `[UNVERIFIED]` marks a designation that no page
read today confirmed: it is the analyst's pointer for the pack author, who must read it at the
publisher before it enters a pack (REQ-CONS-IND-013). "Proposed class" uses the roadmap's five
classes (ROADMAP §4.14.1): `law`, `mss`, `req` (requirements), `gui` (guidance), `fwk` (framework);
every class and every "who can attest" value below is the analyst's proposal and is `[UNVERIFIED]`,
exactly as the roadmap treats its own seed rows.

### 4.1 Healthcare and life sciences

| Family | Designation and publisher | Read on 2026-12-08 | Proposed class | Where the current text is published |
|---|---|---|---|---|
| Medical-device software lifecycle | IEC 62304 (IEC) | IEC webstore: "IEC 62304:2006+AMD1:2015 CSV", "Medical device software - Software life cycle processes", Edition 1.1, publication date 2015-06-26, stability date 2028 (STD-IEC62304). FDA recognises "IEC 62304 Edition 1.1 2015-06 CONSOLIDATED VERSION", recognition number 13-79, extent "Complete", entry dated 01/14/2019 (FDA-RCS) | req | webstore.iec.ch (paid text) |
| Health-software product safety | IEC 82304-1 (IEC) | FDA recognises "IEC 82304-1 Edition 1.0 2016-10", "Health software - Part 1: General requirements for product safety", number 13-97, 08/21/2017 (FDA-RCS). IEC page not read | req | webstore.iec.ch |
| Security in the health-software lifecycle | IEC 81001-5-1 (IEC) | FDA recognises "IEC 81001-5-1 Edition 1.0 2021-12", "Health software and health IT systems safety, effectiveness and security - Part 5-1: Security - Activities in the product life cycle", number 13-122, 12/19/2022 (FDA-RCS) | req | webstore.iec.ch |
| Risk management for devices | ISO 14971 (ISO); AAMI CR34971; IEC TR 80002-1 | FDA recognises "ISO 14971 Third Edition 2019-12", number 5-125, 12/23/2019; "AAMI CR34971:2022 Guidance on the Application of ISO 14971 to Artificial Intelligence and Machine Learning", 13-124; "IEC TR 80002-1 Edition 1.0 2009-09 … Guidance on the application of ISO 14971 to medical device software", 13-34 (FDA-RCS). ISO's page not read | req; the two others gui | iso.org (403 to this client); aami.org |
| Usability engineering | IEC 62366-1 (IEC) | FDA recognises "IEC 62366-1 Edition 1.1 2020-06 CONSOLIDATED VERSION", 5-129, 07/06/2020 (FDA-RCS) | req | webstore.iec.ch |
| Electrical safety of medical equipment | IEC 60601-1 and collaterals (IEC) | FDA recognises "IEC 60601-1 Edition 3.2 2020-08 CONSOLIDATED VERSION … recognized with relevant US national differences applied", 19-49, 04/03/2023 (FDA-RCS) | req | webstore.iec.ch |
| Quality management system for devices | ISO 13485 (ISO) | The FDA-RCS query for "13485" returned no row. 21 CFR Part 820 is titled "Quality Management System Regulation" (STD-ECFR-21-11) and its text reads "The definitions in ISO 13485 and in Clause 3 of ISO 9000 (incorporated by reference, see § 820.7) apply to this part" (STD-ECFR-820, eCFR as of 2026-12-04). Which edition § 820.7 names was not extracted. ISO's page not read. Bertrandt calls itself "ISO 13485-certified" (BER-MED) | mss; certification | iso.org; ecfr.gov for Part 820 |
| EU device law | Regulation (EU) 2017/745 (MDR); Regulation (EU) 2017/746 (IVDR) | MDR text as published (STD-CELLAR-MDR): the definition of "medical device" lists "software"; Annex I section 17 is headed "Electronic programmable systems — devices that incorporate electronic programmable systems and software that are devices in themselves" and 17.2 reads that such software "shall be developed and manufactured in accordance with the state of the art taking into account the principles of development life cycle, risk management, including information security, verification and validation"; the classification rule for software in Annex VIII contains the sentences "Software intended to provide information which is used to take decisions with diagnosis or therapeutic purposes is classified as class IIa, except if such decisions have an impact that may cause:" and "All other software is classified as class I." The text also defines "authorised representative", "notified body", "clinical evaluation" and "post-market surveillance", and a recital names "a person responsible for regulatory compliance". IVDR text retrieved (STD-CELLAR-IVDR); nothing quoted from it. Consolidated versions and later amendments: not read | law | eur-lex.europa.eu (consolidated); Cellar by CELEX number |
| EU device guidance | MDCG endorsed documents (European Commission) | Titles and dates listed on the Commission page (STD-EC-MDCG): "Qualification and classification of software - Regulation (EU) 2017/745 and Regulation (EU) 2017/746" (June 2025); "Is your software a Medical Device?" (March 2021); "Guidance on clinical evaluation (MDR) / Performance evaluation (IVDR) of medical device software" (March 2020); "Guidance on cybersecurity for medical devices" (July 2020); "Medical Device Software (MDSW) – Hardware combinations" (October 2023); "Guidance on the safe making available of medical device software (MDSW) apps on online platforms" (June 2025); "FAQ on Interplay between the Medical Devices Regulation (MDR) & In vitro Diagnostic Medical Devices Regulation (IVDR) and the Artificial Intelligence Act (AIA)" (June 2025); "UDI assignment to medical device software" (October 2018). Document numbers were not captured | gui | health.ec.europa.eu |
| US device and records rules | 21 CFR (FDA) | Part titles read in the eCFR structure (STD-ECFR-21-11): Part 11 "Electronic Records; Electronic Signatures"; Part 50 "Protection of Human Subjects"; Part 56 "Institutional Review Boards"; Part 58 "Good Laboratory Practice for Nonclinical Laboratory Studies"; Parts 210 and 211 (current good manufacturing practice for drugs and finished pharmaceuticals); Part 312; Part 314; Part 803 "Medical Device Reporting"; Part 806; Part 812 "Investigational Device Exemptions"; Part 820; Part 830 "Unique Device Identification". Part 11 § 11.1(b) read: the part "applies to records in electronic form that are created, modified, maintained, archived, retrieved, or transmitted, under any records requirements set forth in agency regulations" (STD-ECFR-11). FDA's guidance pages on software as a medical device, AI, cybersecurity and computer software assurance: **not retrieved** (HTTP 404 on the URLs tried) | law | ecfr.gov; fda.gov |
| UK device regulation for software | MHRA "Software and AI as a Medical Device Change Programme" | Programme page and roadmap retrieved; the roadmap states the programme "includes eleven work packages across two workstreams" (STD-MHRA-SAMD, STD-MHRA-ROADMAP). NHS clinical-risk standard DCB0129 and the DTAC criteria: **not retrieved** (HTTP 403; no response) | gui (programme); law for the regulations themselves, not read | gov.uk; digital.nhs.uk |
| Good practice ("GxP") | ICH guidelines; EudraLex Volume 4; ISPE GAMP; ISO 14155 | ICH guideline index retrieved; "E6(R3) Annex 2" appears on it (STD-ICH-E). EudraLex Volume 4 page retrieved; "Annex 11" is listed (STD-EC-EUDRALEX4). EMA good-manufacturing-practice page retrieved (STD-EMA-GMP). ISPE: "GAMP 5: A Risk-Based Approach to Compliant GxP Computerized Systems (Second Edition)", "Published: July 2022" (STD-ISPE-GAMP5). FDA recognises "ISO 14155 Third edition 2020-07", "Clinical investigation of medical devices for human subjects - Good clinical practice", 2-282 (FDA-RCS) | gui (ICH, GAMP); law (EudraLex is the EU rule book; its legal force per annex was not read) | ich.org; health.ec.europa.eu; ispe.org |
| Health-data protection, EU | Regulation (EU) 2016/679 (GDPR); Regulation (EU) 2025/327 (European Health Data Space) | GDPR text (STD-CELLAR-GDPR): the definition "'data concerning health' means personal data related to the physical or mental health of a natural person, including the provision of health care services, which reveal information about his or her health status", and the sentence that processing of the special categories, "data concerning health" among them, "shall be prohibited" (the exceptions follow it in the text). EHDS: Commission page states the regulation "enters into force on 26 March 2025" and gives "March 2029", "March 2031" and "March 2035" as application steps (STD-EC-EHDS); the text speaks of "a mandatory conformity self-assessment scheme for the harmonised software components of EHR systems" (STD-CELLAR-EHDS) | law | eur-lex.europa.eu; `plugins/foundry-legal/packs/eu.json` already carries GDPR controls |
| Health-data protection, US | 45 CFR Parts 160, 162, 164 (HIPAA rules, HHS) | Part titles read (STD-ECFR-45-164): 160 "General Administrative Requirements"; 162 "Administrative Requirements"; 164 "Security and Privacy". Text read in Part 164 (STD-ECFR-45-164X): "Assigned security responsibility. Identify the security official who is responsible for the development and implementation of the policies and procedures required by this subpart for the covered entity or business associate", and the de-identification standard at "§ 164.514(a) and (b)". HHS's own pages: **not retrieved** (HTTP 403) | law | ecfr.gov; hhs.gov |
| Health-IT certification and interoperability, US | 45 CFR Part 170 and 171 (ONC); CMS interoperability rules | Part 170 title: "Health Information Technology Standards, Implementation Specifications, and Certification Criteria and Certification Programs for Health Information Technology"; Part 171 "Information Blocking" (STD-ECFR-45-164). § 170.215 text: "HL7 Fast Healthcare Interoperability Resources (FHIR) Release 4.0.1 (incorporated by reference, see § 170.299)"; "HL7 FHIR US Core Implementation Guide STU 6.1.0"; for STU 3.1.1, "The adoption of this standard expires on January 1, 2026" (STD-ECFR-45-170). ONC certification page and CMS interoperability page retrieved (STD-ONC-CERT, STD-CMS-INTEROP) | law | ecfr.gov; healthit.gov; cms.gov |
| Data-exchange and terminology standards | HL7 FHIR; DICOM; IHE profiles; SNOMED CT; WHO ICD; LOINC; ISO/IEEE 11073 | hl7.org/fhir: "FHIR Specification (v5.0.0: R5 …). This is the current published version" (STD-HL7-FHIR, STD-FHIR-HIST). **The publisher's current version (R5) differs from the version the US rule incorporates (Release 4.0.1)**: a pack must carry the version per regulatory context, never "the latest". DICOM, IHE, SNOMED and WHO ICD pages retrieved, no edition extracted (STD-DICOM, STD-IHE, STD-SNOMED, STD-WHO-ICD). LOINC: not retrieved (403). FDA recognises several ISO/IEEE 11073 parts (FDA-RCS) | req (specifications); terminologies are licensed code systems | hl7.org; dicomstandard.org; ihe.net; snomed.org; who.int; loinc.org |
| Software practice guidance recognised for devices | AAMI TIR45; AAMI TIR57; UL 2900-1; ISO/IEC/IEEE 29119-1; ISO/IEC 30111; ISO/IEC 29147; ISO 20417; ISO 15223-1 | FDA-RCS rows: "AAMI TIR45:2023 Guidance on the use of AGILE practices in the development of medical device software" (13-143, 05/26/2025); "AAMI TIR57:2016 Principles for medical device security - Risk management" (13-83); "UL 2900-1 First Edition 2017" (13-96); "ISO IEC IEEE 29119-1 Second edition 2022-01" (13-129, 10/09/2023); "ISO IEC 30111 First edition 2013-11-01 (R2019)" (13-78); "ISO IEC 29147 First edition 2014-02-15" (13-77); "ISO 20417 Second edition 2026-03" (5-149, 05/25/2026); "ISO 15223-1 Fourth edition 2021-07 [Including AMD1: 2025]" (5-148) | gui / req | as per each publisher |
| AI in health products | Regulation (EU) 2024/1689 (AI Act) | Text as published retrieved (STD-CELLAR-AIACT); its recitals name Regulation (EU) 2017/745 and Directive 2006/42/EC as examples of Union harmonisation legislation applying to the same product. The roadmap records an amendment (Regulation (EU) 2026/1744, ROADMAP §4.14.5) that this text predates, so **no AI Act date is stated here**; M62 owns them | law | eur-lex.europa.eu; `foundry-legal` (D21) |

Roles the texts themselves name (each read today, sources as above): manufacturer, authorised
representative, notified body, person responsible for regulatory compliance (MDR); security
official, covered entity, business associate (45 CFR Part 164); institutional review board
(21 CFR Part 56 title). Roles on firm pages: "Quality Management & Regulatory Affairs" as a service
(BER-MED), "Quality & Regulatory Assurance (QARA)" (LTTS-MED), "GLOBAL REGULATORY AFFAIRS",
"DRUG SAFETY AND PHARMACOVIGILANCE", "MEDICAL INFORMATION" (IQV-COMP, IQV-REG).

### 4.2 Robotics, industrial automation and manufacturing

| Family | Designation and publisher | Read on 2026-12-08 | Proposed class | Where the current text is published |
|---|---|---|---|---|
| EU machinery law | Directive 2006/42/EC; Regulation (EU) 2023/1230 | Regulation text as published (STD-CELLAR-MACH): "'safety component' means a physical or digital component, including software, of a product within the scope of this Regulation, which is designed or intended to fulfil a safety function"; an annex lists "Safety components with fully or partially self-evolving behaviour using machine learning approaches ensuring safety functions" and machinery embedding such systems; the risk-assessment text covers hazards arising "as an intended evolution of its fully or partially self-evolving behaviour or logic as a result of the machinery or related product designed to operate with varying levels of autonomy"; a recital limits third-party assessment of safety software to self-evolving systems and excludes "software incapable of learning or evolving". **Application date, two readings:** the text as published says "It shall apply from 14 January 2027" (STD-CELLAR-MACH); the Commission's machinery page says the Regulation "applies on a mandatory basis as of 20 January 2027" and that machinery placed on the market "before 20 January 2027 must comply with the current Machinery Directive 2006/42/EC" (STD-EC-MACH). The instrument that explains the difference was not read: Q7. The same page says the application guide for the Regulation is "expected to be fully finalised in the course of 2027" | law | eur-lex.europa.eu; single-market-economy.ec.europa.eu |
| Harmonised standards under machinery law | references published by Commission implementing decisions | "Since 1 December 2018 the references of harmonised standards are published in, and withdrawn from the Official Journal of the European Union by means of 'Commission implementing decisions'" (STD-EC-MACH-HS). The list itself was not read | law (the decisions); req (the standards) | Official Journal, L series |
| US workplace rules for robots | OSHA | "There are currently no specific OSHA standards for the robotics industry." (STD-OSHA-ROBOT). OSHA's standards page lists national consensus standards: "ANSI/ISO 12100-2012, Safety of Machinery – General Principles for Design, RA and Risk Reduction"; "R15.06, Industrial Robots and Robot Systems - Safety Requirements"; RIA TR R15.306 (task-based risk assessment), R15.406 (safeguarding), R15.506, R15.606 ("Collaborative Robot Safety"), R15.706, R15.806 (testing methods for power-and-force-limited collaborative applications); "ANSI/UL1740-2019, Standard for Safety: Robots and Robotic Equipment" (STD-OSHA-ROBOT-STD) | law (29 CFR 1910, general industry); req (the consensus standards) | osha.gov; ansi.org; automate.org (403 to this client) |
| Functional safety, generic | IEC 61508 series (IEC) | "IEC 61508-1:2010", "Functional safety of electrical/electronic/programmable electronic safety-related systems - Part 1: General requirements", Edition 2.0, publication date 2010-04-30, stability date 2027; "IEC 61508-3:2010 … Part 3: Software requirements", same edition and dates (STD-IEC-61508-1, STD-IEC-61508-3) | req | webstore.iec.ch |
| Functional safety of machine control | IEC 62061 (IEC); ISO 13849-1 `[UNVERIFIED]` | "IEC 62061:2021", "Safety of machinery - Functional safety of safety-related control systems", Edition 2.0, 2021-03-22, stability date 2028 (STD-IEC-62061). ISO 13849-1: not read on any page | req | webstore.iec.ch; iso.org |
| Electrical equipment of machines | IEC 60204-1 (IEC) | "IEC 60204-1:2016", Edition 6.0, 2016-10-13, stability date 2027 (STD-IEC-60204-1) | req | webstore.iec.ch |
| Process-industry safety systems | IEC 61511-1 (IEC) | "IEC 61511-1:2016", "Functional safety - Safety instrumented systems for the process industry sector - Part 1", Edition 2.0, 2016-02-24, stability date 2029 (STD-IEC-61511-1) | req | webstore.iec.ch |
| Controller programming languages | IEC 61131-3 (IEC); PLCopen | "IEC 61131-3:2025", "Programmable controllers – Part 3: Programming languages", Edition 4.0, 2025-05-22, stability date 2027 (STD-IEC-61131-3). PLCopen page retrieved (STD-PLCOPEN) | req | webstore.iec.ch; plcopen.org |
| Industrial-automation security | IEC 62443 series (IEC, ISA) | "IEC 62443-3-3:2013 … Part 3-3: System security requirements and security levels", Edition 1.0, 2013-08-07; "IEC 62443-4-1:2018 … Part 4-1: Secure product development lifecycle requirements", Edition 1.0, 2018-01-15; both with stability date 2027 (STD-IEC-62443-3-3, STD-IEC-62443-4-1). ISA's series page retrieved (STD-ISA-62443) | req | webstore.iec.ch; isa.org |
| Robot safety, international | ISO 10218-1, ISO 10218-2, ISO/TS 15066, ISO 3691-4, ISO 13482, ISO 8373 (ISO/TC 299) — all `[UNVERIFIED]` | **None read.** ISO's catalogue and the committee page answered 403 and 400 (STD-ISO-TC299, STD-ISO-TC299-C). ISO 12100 is confirmed only as the US adoption named by OSHA above | req | iso.org |
| Robot software platform | ROS 2 (Open Robotics); REP-2004 | Release list in the documentation source names Lyrical Luth, Jazzy Jalisco, Humble Hawksbill and Rolling Ridley (STD-ROS2-REL-GH); support windows were not extracted. "REP: 2004", "Title: Package Quality Categories", "Status: Active", "Created: 17-Dec-2019"; it defines "Quality Level 1" and further levels (STD-ROS-REP2004-GH). Reply names ROS 2 on its practice page (REPLY-ROBO) | fwk (a project's own convention, self-declared) | docs.ros.org (bot wall to this client); github.com/ros2, github.com/ros-infrastructure/rep |
| Industrial interoperability | OPC UA (OPC Foundation); ISA-95 `[UNVERIFIED]` | OPC Foundation page retrieved, no edition extracted (STD-OPCUA). ISA-95 is named on a firm page (CGI-LS); its publisher page was not fetched | req | opcfoundation.org; isa.org |
| Coding rules for critical embedded software | MISRA guidelines; AUTOSAR | Publisher pages retrieved, no edition extracted (STD-MISRA, STD-AUTOSAR) | gui / req | misra.org.uk; autosar.org |
| Autonomous products | UL 4600 (UL Standards & Engagement) | "UL 4600, the Standard for Safety for Evaluation of Autonomous Products, calls for manufacturers to consider various safety case scenarios" (STD-UL4600) | req | ulse.org |
| Collaborative-robot measurement | NIST programme "Performance of Collaborative Robot Systems" | Programme page retrieved (STD-NIST-ROBOT) | fwk | nist.gov |
| Drones | EU and national aviation rules — `[UNVERIFIED]` | **Not retrieved** (EASA answered with a challenge page; the Commission page returned 404) | law | easa.europa.eu |
| Products with digital elements; AI | Regulation (EU) 2024/2847 (CRA); Regulation (EU) 2024/1689 (AI Act) | Commission pages retrieved (STD-EC-CRA, STD-EC-AIACT). Dates: ROADMAP M62 holds the CRA dates it read; none is restated here | law | `foundry-legal` (D21) |

Roles named in the texts read: manufacturer, notified body (machinery regulation text); employer
(OSHA's scope). Firm-side role names are not published on the robotics pages read.

### 4.3 Financial services

| Family | Designation and publisher | Read on 2026-12-08 | Proposed class |
|---|---|---|---|
| Card-payment security | PCI DSS (PCI Security Standards Council) | "PCI DSS v4.0.1" appears in the Council's document library (STD-PCI-DSS, STD-PCI-DOCS); the same edition is in ROADMAP §4.14.5 | req; assessment |
| Prudential framework | Basel Framework (BIS) | Framework page retrieved (STD-BIS-BASEL) | fwk / law through national transposition |
| EU digital operational resilience | Regulation (EU) 2022/2554 (DORA) | Not re-read; ROADMAP M62 holds it. The EBA page tried returned 404 (STD-EBA-DORA) | law |
| EU markets and insurance | MiFID II (ESMA interactive single rulebook); Solvency II (EIOPA) | Both pages retrieved (STD-ESMA-MIFID, STD-EIOPA-S2) | law |
| Insurance accounting | IFRS 17 Insurance Contracts (IFRS Foundation) | Standard page retrieved (STD-IFRS17) | req |
| Payment messaging; anti-money-laundering; payment services | ISO 20022; FATF Recommendations; PSD2 — `[UNVERIFIED]` | **Not retrieved** (iso20022.org answered "site off-line", FATF 403; PSD2 not fetched) | req; fwk; law |

Roles *(norm.)*: compliance officer, money-laundering reporting officer, qualified security
assessor, actuary, internal auditor. None was read on a page today.

### 4.4 Public sector and defence

| Family | Designation and publisher | Read on 2026-12-08 | Proposed class |
|---|---|---|---|
| Protecting controlled unclassified information | NIST SP 800-171 Rev. 3 | "SP 800-171 Rev. 3, Protecting Controlled Unclassified Information in Nonfederal Systems and Organizations", "Date Published: May 2024" (STD-NIST-171) | req |
| US federal cloud authorisation | FedRAMP | Site retrieved (STD-FEDRAMP) | fwk; authorisation by the programme |
| US defence supplier maturity | CMMC — `[UNVERIFIED]` | **Not retrieved** (403) | req |
| EU electronic identification and trust services | eIDAS Regulation | Commission page retrieved (STD-EC-EIDAS) | law |
| Accessibility of public services | WCAG 2.2; EN 301 549 | Not re-read; ROADMAP §4.14.5 and M62 | req |
| Network and information security | NIS2 | Commission page retrieved (STD-EC-NIS2); controls keyed on `sector.public` exist in `eu.json` and `it.json` | law |
| Export control, classified information | national regimes | none read; named only as a reason for OUT OF REACH (PS-03) | law |

### 4.5 Energy, utilities and resources

| Family | Designation and publisher | Read on 2026-12-08 | Proposed class |
|---|---|---|---|
| North American grid reliability | NERC Reliability Standards (the critical-infrastructure-protection family `[UNVERIFIED]`) | Standards page retrieved (STD-NERC); no family name extracted | law (mandatory standards) |
| Substation communication | IEC 61850 | IEC's site for the standard retrieved (STD-IEC61850) | req |
| Control-system security | IEC 62443 | see §4.2 | req |
| EU electricity network codes | ENTSO-E network codes | Page retrieved (STD-ENTSOE-NC) | law |
| Energy management | ISO 50001 | ROADMAP §4.14.5 (2018); not repository-observable (ROADMAP §9) | mss |
| Network and information security | NIS2 | `sector.energy` and `sector.water` controls exist in `eu.json` and `it.json` | law |

### 4.6 Retail and consumer goods

| Family | Designation and publisher | Read on 2026-12-08 | Proposed class |
|---|---|---|---|
| Card payments | PCI DSS | see §4.3 | req |
| Product identification and data | GS1 standards | Standards page retrieved (STD-GS1) | req |
| EU product safety; sustainable-product and product-passport rules | General Product Safety Regulation; Ecodesign for Sustainable Products Regulation — `[UNVERIFIED]` | **Not retrieved** (404 on both Commission URLs) | law |
| Consumer contract and commercial-practice law | CRD, UCPD | ROADMAP M30 | law |

### 4.7 Telecommunications, and media and entertainment

| Family | Designation and publisher | Read on 2026-12-08 | Proposed class |
|---|---|---|---|
| Mobile system specifications | 3GPP releases | Release page retrieved; it lists descriptions for Release 15 to Release 19 (STD-3GPP) | req |
| European telecom standards | ETSI | Standards page retrieved (STD-ETSI) | req |
| Operator architecture and security practice | TM Forum Open Digital Architecture; GSMA security — `[UNVERIFIED]` | **Not retrieved** (403 on both) | fwk |
| Network and information security | NIS2 | `sector.telecom`, `sector.digital-infrastructure` controls exist in `eu.json` and `it.json` | law |
| Content provenance | C2PA specifications | Specification site retrieved at the 2.2 path (STD-C2PA) | req |
| Online platforms; audiovisual media | Digital Services Act; Audiovisual Media Services Directive | Commission pages retrieved (STD-EC-DSA, STD-EC-AVMSD) | law |

### 4.8 Automotive and mobility, aerospace

| Family | Designation and publisher | Read on 2026-12-08 | Proposed class |
|---|---|---|---|
| Automotive software process assessment | Automotive SPICE (VDA QMC) | "The current version 4.1 including the associated guideline" (STD-VDA-ASPICE). Tata Elxsi names ASPICE (ELXSI-HOME) | fwk; assessment |
| Automotive software architecture | AUTOSAR | Standards page retrieved (STD-AUTOSAR) | req |
| Automotive quality management | IATF 16949 — `[UNVERIFIED]` | **Not retrieved** (no response). Named on a firm page (AKK-MFG) | mss; certification |
| Automotive information-security assessment | TISAX (ENX Association) | Page retrieved (STD-ENX-TISAX) | assessment |
| Road-vehicle functional safety, cybersecurity engineering, safety of the intended functionality | ISO 26262; ISO/SAE 21434; ISO 21448 — `[UNVERIFIED]` | **None read** (ISO catalogue 403) | req |
| Vehicle type-approval rules on cybersecurity and software update | UNECE WP.29 regulations — `[UNVERIFIED]` | **Not retrieved** (403) | law |
| Autonomous products | UL 4600 | see §4.2 | req |
| Airborne software | RTCA DO-178C and supplements | "The current version, DO-178C, was published in 2011"; "DO-331, DO-332 and DO-333 are intended to be used with either DO-178C or DO-278A" (STD-RTCA). EASA pages: not retrieved | req; accepted by aviation authorities as a means of compliance — acceptance text not read |
| European space engineering | ECSS active standards | List page retrieved (STD-ECSS) | req |
| Aerospace quality management | AS9100 series (IAQG) — `[UNVERIFIED]` | **Not retrieved** (403) | mss; certification |

### 4.9 Transport and logistics, real estate and construction, education, agriculture and food

| Industry | Family | Read on 2026-12-08 | Proposed class |
|---|---|---|---|
| Transport | Rail safety and software standards (CENELEC EN 5012x family `[UNVERIFIED]`); EU rail agency safety management | **Not retrieved** (CENELEC body "Page not found"; ERA 404) | req; law |
| Transport | Maritime safety (IMO) | Page retrieved (STD-IMO) | law through flag states |
| Logistics | IATA ONE Record (air-cargo data sharing) | Page retrieved (STD-IATA) | req |
| Logistics | Electronic freight transport information (EU) `[UNVERIFIED]`; GS1 | eFTI page 404; GS1 retrieved | law; req |
| Construction | UK BIM Framework standards | Page retrieved (STD-UKBIM) | req / gui |
| Construction | buildingSMART Industry Foundation Classes `[UNVERIFIED]` | **Not retrieved** (403) | req |
| Real estate | Energy Performance of Buildings Directive | Commission page retrieved (STD-EC-EPBD) | law |
| Education | FERPA (US Department of Education) | Student-privacy page retrieved (STD-FERPA) | law |
| Education | 1EdTech standards | Page retrieved (STD-1EDTECH) | req |
| Education | US children's online privacy rule; xAPI — `[UNVERIFIED]` | **Not retrieved** (404; no response) | law; req |
| Food | Codex Alimentarius codes of practice | Page retrieved (STD-CODEX) | gui (international food code) |
| Food | EU General Food Law | Commission page retrieved (STD-EC-FOODLAW) | law |
| Food | 21 CFR Part 117 | Title read: "Current Good Manufacturing Practice, Hazard Analysis, and Risk-Based Preventive Controls for Human Food" (STD-ECFR-21-11) | law |
| Food | ISO 22000 `[UNVERIFIED]`; GLOBALG.A.P. `[UNVERIFIED]` | **Not retrieved** | mss; scheme |
| Agriculture | Tractor-implement data bus (ISO 11783, "ISOBUS") `[UNVERIFIED]` | **Not retrieved** (404) | req |

## 5. Mapping to Foundry

### 5.1 Verdict classes and totals

| Verdict | Meaning in this slice | Rows |
|---|---|--:|
| EXISTS | a tracked asset under `plugins/` does the work at generic level; the industry adds content, not capability | 11 |
| PLANNED | a roadmap milestone covers it | 9 |
| GAP | no asset and no milestone; a requirement in §7 or §8 | 30 |
| OUT OF REACH | a coding agent cannot do it: the work is physical, organisational, performed under a licence or authorisation, or rests on proprietary products or data | 56 |
| **Total** | | **106** |

Counts are taken by the command in §12 over the tables of §3.

### 5.2 What exists today that an industry mechanism must build on

| Existing or planned element | Where | Consequence for this slice |
|---|---|---|
| A `sector.` fact namespace with eleven facts: `health`, `finance`, `insurance`, `public`, `education`, `energy`, `transport`, `telecom`, `water`, `digital-infrastructure`, `manufacturing` | `plugins/foundry-legal/packs/PACK-FORMAT.md` §4 | Industry membership is **already** a profile fact. The mechanism extends this vocabulary; it does not invent a parallel one |
| Controls keyed on those facts. Occurrences of the fact string by `grep` (§12): `sector.health` 2 in `eu.json`, 1 in `it.json`, 3 in `north-america.json`; `sector.finance` 3 and 1 (`eu.json`, `north-america.json`); `sector.insurance` 3 (`eu.json`); `sector.public`, `energy`, `transport`, `telecom`, `water`, `digital-infrastructure`, `manufacturing` 2 each in `eu.json` and 1 each in `it.json`; `sector.education` 0 | `plugins/foundry-legal/packs/*.json` | Sector law is already loaded by sector fact. An industry pack must **link** to these controls (D21), never restate them |
| `pack.v2` with a closed `kind` enum: `jurisdiction`, `tax`, `standard` | `plugins/foundry-core/schemas/pack.v2.schema.json` | An industry kind needs a new pack version; `pack.v2` is published and never edited (CLAUDE.md, ROADMAP §4.7) |
| Kernel pack loader, pack rules and check runner | `plugins/foundry-core/lib/packs.mjs`, `pack-rules.mjs`, `checks.mjs`; `foundry packs list`, `foundry packs show` | Any plugin can ship packs; no cross-plugin dependency is needed |
| The compliance engine and its project profile | `plugins/foundry-legal/agents/compliance-engine.md`; `.foundry/compliance/profile.json` | The profile file is where sector facts live today |
| Standards catalogue, integrated management-system core, flow register, certification readiness, edition watch | ROADMAP M71, M72, M73–M79, M80, M81 (Phase 5; M71, M72 and M74–M81 deferred behind the Track V gate by D24) | Sector standards belong in the catalogue as rows; an industry pack references catalogue ids. The evidence-state rules of §4.14 ("evidence-complete, not compliant"; `attested`, never `pass`) are reused unchanged |
| "Stack packs as data" | ROADMAP M104 (after the Track V gate) | The closest precedent: a new pack version carrying a non-legal kind, with selection proposed by `foundry init` from repository evidence and "nothing is enabled without confirmation" |
| Organisation profile with expiry dates | ROADMAP M106 | Where organisation-level industry facts would live for the business departments |
| Sector-specific standards are **"not now"** | ROADMAP §9: "Sector-specific standards: medical-device software, automotive functional safety, industrial control security, food safety, aerospace and medical-device quality systems — beyond planning horizon: none was researched, and each needs a sector practitioner"; §4.14.1 "in §9 until a real user (E1) needs one" | The brief's decision ("construction starts now for all service lines", industry verticals named) conflicts with this row and with D24. This document does not resolve it: Q2 |
| Specialist reviewers for regulated domains are "not now" | ROADMAP §9, row citing REQ-ECCA-014 | Same conflict: Q2 |

### 5.3 Reading of the totals

- The OUT OF REACH share is large because most of what firms sell under an industry name is a
  programme inside a regulated or physical organisation. That is not a weakness of the mapping; it
  is the boundary of a coding agent, and §9 turns it into rules.
- Every EXISTS row is generic. In no industry does a Foundry asset today carry domain content.
- The GAP rows cluster in two places: evidence for regulated software products (healthcare,
  robotics, automotive, aerospace) and industry data conventions (health-data exchange, product
  identifiers, education and food data). Both are data-shaped, which is the argument of §6.

## 6. Design decision: is an industry a department, a pack, or both?

### 6.1 The decision

**An industry is a pack. Two departments exist beside the packs, and neither is "an industry".**

1. **Every industry is an industry pack**: a data file that any department loads when the
   project's `sector.*` and `product.*` facts say so. It holds what is specific to the industry
   and belongs to nobody else: the facts and the questions that establish them, the glossary, a
   lens for each existing role, the list of records the industry expects with the role that owns
   each, references to law and standards, the words Foundry must never use, and what makes sense
   at personal-project scale.
2. **One department owns the packs and the assurance work they imply**: `foundry-industry`
   **(new plugin; proposed name, Q3)**. Its owner is the person accountable for a regulated
   product's quality and regulatory evidence — the function the engineering firms publish as
   "Quality Management & Regulatory Affairs" (BER-MED) and "Quality & Regulatory Assurance"
   (LTTS-MED), and IQVIA as regulatory, quality and safety compliance (IQV-COMP). In a personal
   project it is the maintainer in that role.
3. **One department owns engineering of software that moves physical things**:
   `foundry-robotics` **(new plugin; proposed name, Q3)**, for robot and embedded software. Its
   owner is the robotics or embedded engineer.
4. **The remaining thirteen industries get a pack and no department.**

### 6.2 Justification

**Why a pack.**

- *The firms do it this way.* Industry is the second axis over horizontal service lines (§2.3
  item 1). An industry page re-sells the firm's ordinary services with industry content. A
  department per industry would copy each existing Foundry department fifteen times.
- *The owner test fails for an industry department* (ROADMAP §3.1: "would the person who opens
  that plugin today run this new check as part of the same job?"). A privacy check on health data
  is run by the person who opens `foundry-legal`; a payer-interface contract is designed by the
  person who opens `foundry-dev`; a health-app launch is planned by the person who opens
  `foundry-growth`. "Healthcare" names no single owner; it changes what each owner must know.
- *The roadmap already treats regulation and stacks as data.* Jurisdiction, tax and standard packs
  (M12), stack packs (M104) and the standards catalogue (M71) all encode "what applies" as dated
  data loaded by facts. `sector.*` facts already gate controls (§5.2). An industry is the same
  shape one level up: it selects which law controls, which standards and which records apply.
- *It bounds the role-file risk.* The 2026-10-29 fleet audit found 47 of 121 role files never
  used. Fifteen industries with even four roles each would add sixty files. Packs add zero agents
  per industry; a role's industry knowledge is a lens inside the pack (REQ-CONS-IND-005).

**Why composition and not a pack full of controls.** An industry pack that carried its own copy of
MDR controls or IEC 62304 requirements would duplicate two owners: law stays in `foundry-legal`
packs and is only linked (D21), and standards live as `kind: standard` packs or catalogue rows
under `adopts.*` facts with `edition`, `class` and `certifiable` (ROADMAP §4.7, §4.14.1). The
industry pack therefore **references** law controls and catalogue ids and holds none of either
(REQ-CONS-IND-003). The alternative — a self-contained pack — was rejected because two copies of
one control drift, and because the dangerous values (`certifiable`, editions) would then exist in
two places with two review dates.

**Why two departments anyway.** The owner test passes twice:

| Candidate owner | Would an existing plugin's owner do this job? | Result |
|---|---|---|
| The person who keeps a regulated product's evidence: intended-purpose record, hazard-to-control-to-verification trace, lifecycle records, change records, the index of what a submission or a technical file needs | Counsel (`foundry-legal`) reviews obligations and does not keep a design history. The quality manager of `foundry-standards` (planned, M55) runs a management system across the organisation; this job is per product and per release. The application engineer (`foundry-dev`) writes the code and is the party whose work is being evidenced | New owner → `foundry-industry`. It also owns the pack data, because pack content is this person's knowledge |
| The engineer of robot and embedded software | The application engineer of `foundry-dev` does not cross-compile firmware, launch a robot graph or run a simulation gate; "deploy" here ends in physical motion, which no rollback undoes — the same argument that gave mobile its own plugin (ROADMAP §3.3, `foundry-mobile`: "Store release has no rollback") | New owner → `foundry-robotics` |
| A "healthcare engineer", a "banking engineer", a "retail engineer" | Yes: health, banking and retail software is written, tested, deployed and reviewed by the existing departments with the pack loaded | No department |

This matches the firms' own structure: regulated product engineering is the one place where a
separate organisation appears (§2.3 item 2), and quality-and-regulatory work is the one function
the specialists publish as its own service.

**Why the gates are in the kernel.** The rule that Foundry never claims safety, clinical validity
or clearance must hold when `foundry-industry` is disabled. The roadmap's own reasoning applies
("a gate must not disappear when a vertical is disabled", §3.2; the engagement gate, §3.4). The
claim check, the human-decision check, the protected-data rule and the actuation rule class are
therefore proposed for `foundry-core`, with their data supplied by packs (REQ-CONS-IND-008 to
-012).

### 6.3 Alternatives considered and rejected

| Alternative | Rejected because |
|---|---|
| One plugin per industry (`foundry-health`, `foundry-banking`, …) | Fifteen plugins, each re-hosting every department's work; fails the owner test; multiplies role files against the audit finding |
| Industry content inside each existing plugin (a health section in `privacy-engineer`, another in `integration-architect`, …) | The same fact (a standard's edition, a term's definition) would be written in many agent bodies with no single review date; an agent body cannot be loaded by fact |
| Industry packs hosted by `foundry-standards` | That plugin does not exist yet and is deferred (D24). Its owner test is adoption of a voluntary standard; an industry is not adopted, it is a fact about the product and its market. An industry pack also references law and stack content, which are not standards |
| Industry packs hosted by `foundry-legal` | Counsel does not own a robot's simulation evidence or a glossary of clinical terms |
| Fold robot and embedded software into `foundry-dev` | The owner differs, and R13 already records `foundry-dev`'s size as a risk |
| A robotics industry pack only, no engineering department | The pack can say which records are expected; it cannot review a launch graph or a firmware build. Without the engineering roles the robotics pack would produce `undetermined` for most of its evidence |
| A healthcare engineering department | Health software is ordinary software plus evidence. The evidence owner is `foundry-industry`; no distinct engineering owner was found |
