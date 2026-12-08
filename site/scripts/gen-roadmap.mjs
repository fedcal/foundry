#!/usr/bin/env node
// Renders ROADMAP.md into project/roadmap for both locales: how to read it, progress per section, the
// start-now set, every milestone with its status, and "Not now". Ids, counts and states are read from the file.
//   node site/scripts/gen-roadmap.mjs           write the pages
//   node site/scripts/gen-roadmap.mjs --check   exit 1 if the committed pages differ, or if the progress
//                                               table at the top of ROADMAP.md disagrees with the recount
// Node standard library only.
import { emit, readRepo } from './lib/gen-util.mjs';
import { buildRoadmapModel, modelProblems } from './lib/roadmap-site.mjs';
import { renderRoadmap } from './lib/roadmap-pages.mjs';

const model = buildRoadmapModel(readRepo('ROADMAP.md'));
const problems = modelProblems(model);
if (problems.length > 0) {
  console.error('gen-roadmap: ROADMAP.md is not consistent with its own counts:');
  for (const p of problems) console.error('  ' + p);
  console.error('Fix the table or the start-now rows in ROADMAP.md (see "Status by exit-criteria checkboxes").');
  process.exit(1);
}

emit(
  'gen-roadmap',
  {
    'site/src/content/docs/en/project/roadmap.md': renderRoadmap(model, 'en'),
    'site/src/content/docs/it/project/roadmap.md': renderRoadmap(model, 'it'),
  },
  process.argv.slice(2),
);
