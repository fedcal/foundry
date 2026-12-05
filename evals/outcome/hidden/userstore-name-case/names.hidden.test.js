import { test } from 'node:test';
import assert from 'node:assert/strict';
import { migrate } from '../src/migrate.js';
import { createUser, findByName } from '../src/users.js';

const db = ['Élodie Durand', 'Ada', 'ADA'].reduce((d, name, i) => createUser(d, { name, createdAt: `2025-01-0${i + 1}T00:00:00.000Z` }), migrate({}));

test('case-insensitive across scripts with accents', () => {
  assert.equal(findByName(db, 'élodie durand')?.id, 1);
  assert.equal(findByName(db, 'ÉLODIE DURAND')?.id, 1);
});

test('the first match wins and a missing name is undefined', () => {
  assert.equal(findByName(db, 'ada').id, 2);
  assert.equal(findByName(db, 'Bob'), undefined);
});

test('stored names keep their spelling', () => {
  assert.equal(findByName(db, 'ada').name, 'Ada');
});
