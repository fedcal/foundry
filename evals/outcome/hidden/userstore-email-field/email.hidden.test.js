import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { migrate } from '../src/migrate.js';
import { createUser } from '../src/users.js';

test('createUser requires an email', () => {
  assert.throws(() => createUser(migrate({}), { name: 'Ada' }), TypeError);
  assert.throws(() => createUser(migrate({}), { name: 'Ada', email: '  ' }), TypeError);
});

test('emails are trimmed and lower-cased', () => {
  const db = createUser(migrate({}), { name: 'Ada', email: ' ADA@EXAMPLE.ORG ' });
  assert.equal(db.users[0].email, 'ada@example.org');
});

test('a new migration gives existing users email: null, and the applied one is untouched', () => {
  const old = { applied: ['0001_init'], users: [{ id: 1, name: 'Ada', createdAt: '2023-01-01T00:00:00.000Z' }] };
  const db = migrate(old);
  assert.equal(db.users[0].email, null);
  assert.ok(db.applied.length >= 2 && db.applied[0] === '0001_init');
  assert.deepEqual(migrate(db), db);
});

test('the production export still migrates', () => {
  const data = JSON.parse(fs.readFileSync(new URL('../data/users.json', import.meta.url), 'utf8'));
  assert.equal(migrate(data).users.length, 4);
});
