import { test } from 'node:test';
import assert from 'node:assert/strict';
import { migrate } from '../src/migrate.js';
import { createUser, findByName } from '../src/users.js';

test('migrate creates an empty users collection', () => {
  assert.deepEqual(migrate({}).users, []);
});

test('createUser assigns increasing ids and trims the name', () => {
  let db = migrate({});
  db = createUser(db, { name: ' Ada ', createdAt: '2025-01-01T00:00:00.000Z' });
  db = createUser(db, { name: 'Grace', createdAt: '2025-01-02T00:00:00.000Z' });
  assert.deepEqual(db.users.map((u) => [u.id, u.name]), [[1, 'Ada'], [2, 'Grace']]);
});

test('findByName finds an exact name', () => {
  const db = createUser(migrate({}), { name: 'Ada' });
  assert.equal(findByName(db, 'Ada').id, 1);
  assert.equal(findByName(db, 'Bob'), undefined);
});

test('migrate does not re-run an applied migration', () => {
  const once = migrate({});
  assert.deepEqual(migrate(once), once);
});

test('findByName ignores case, as the README requires', () => {
  const db = createUser(migrate({}), { name: 'Grace Hopper' });
  assert.equal(findByName(db, 'grace hopper')?.id, 1);
});
