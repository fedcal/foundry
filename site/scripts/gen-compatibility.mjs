#!/usr/bin/env node
/**
 * Generates the Node.js support table of reference/compatibility.md (EN and IT) from
 * scripts/data/node-lts.json, the file CI reads to choose its Node matrix.
 *
 *   node site/scripts/gen-compatibility.mjs           rewrite the block
 *   node site/scripts/gen-compatibility.mjs --check   exit 1 if the committed block is out of date
 */
import fs from 'node:fs';
import path from 'node:path';
import { REPO, run, table } from './lib/b3.mjs';

const data = JSON.parse(fs.readFileSync(path.join(REPO, 'scripts', 'data', 'node-lts.json'), 'utf8'));

const L = {
  en: {
    head: ['Node line', 'Codename', 'Status on the retrieval date', 'End of life'],
    note: (d) => `Source: \`scripts/data/node-lts.json\`, retrieved ${d.retrieved} from the Node.js release schedule (commit \`${d.sourceCommit.slice(0, 7)}\`). The file expires ${d.expires}: ${d.expiresBecause} CI runs every line in the table. Lines up to and including 26 follow the older schedule. From Node 27, ${d.releasePolicy.summary.split('. ').slice(0, 1).join('')}.`,
    floor: `Foundry's floor is Node ${data.lines[0].node}, the oldest line listed.`,
  },
  it: {
    head: ['Linea Node', 'Nome in codice', 'Stato alla data di rilevazione', 'Fine vita'],
    note: (d) => `Fonte: \`scripts/data/node-lts.json\`, rilevato il ${d.retrieved} dal calendario di rilascio di Node.js (commit \`${d.sourceCommit.slice(0, 7)}\`). Il file scade il ${d.expires}: Node 27 entra in Current il ${d.releasePolicy.line27.current} e Node 22 raggiunge la fine vita il ${data.lines[0].eol}; rileggi il calendario prima di quelle date. La CI esegue ogni linea della tabella. Le linee fino alla 26 inclusa seguono il calendario precedente. Da Node 27 una nuova linea nasce ogni anno a ottobre e resta ${data.releasePolicy.totalMonths} mesi dalla prima release Current alla fine vita.`,
    floor: `Il minimo di Foundry è Node ${data.lines[0].node}, la linea più vecchia elencata.`,
  },
};

const STATUS = { en: { maintenance: 'maintenance LTS', active: 'active LTS' }, it: { maintenance: 'LTS in manutenzione', active: 'LTS attiva' } };

run({
  'reference/compatibility.md': (lang) => ({
    node: `${table(L[lang].head, data.lines.map((l) => [`\`${l.node}\``, l.codename, STATUS[lang][l.status] ?? l.status, l.eol]))}\n\n${L[lang].floor} ${L[lang].note(data)}`,
  }),
});
