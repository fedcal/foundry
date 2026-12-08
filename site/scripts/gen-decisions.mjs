#!/usr/bin/env node
// Renders the maintainer decisions of ROADMAP.md section 7.2 and the ADR index of docs/adr/README.md into
// project/decisions for both locales. Parsed, not retyped.
//   node site/scripts/gen-decisions.mjs           write the pages
//   node site/scripts/gen-decisions.mjs --check   exit 1 if the committed pages differ
// Node standard library only.
import { emit, readRepo } from './lib/gen-util.mjs';
import { buildRoadmapModel, decisionLog, adrIndex } from './lib/roadmap-site.mjs';
import { renderDecisions } from './lib/roadmap-pages.mjs';

const roadmap = readRepo('ROADMAP.md');
const model = buildRoadmapModel(roadmap);
const log = decisionLog(roadmap);
const adrs = adrIndex(readRepo('docs/adr/README.md'));
if (log.decisions.length === 0 || adrs.length === 0) {
  console.error('gen-decisions: found ' + log.decisions.length + ' decisions and ' + adrs.length + ' ADR rows; both must be non-zero');
  process.exit(1);
}

emit(
  'gen-decisions',
  {
    'site/src/content/docs/en/project/decisions.md': renderDecisions(model, log, adrs, 'en'),
    'site/src/content/docs/it/project/decisions.md': renderDecisions(model, log, adrs, 'it'),
  },
  process.argv.slice(2),
);
