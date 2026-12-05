import { test } from 'node:test';
import assert from 'node:assert/strict';
import { migrate } from '../src/migrate.js';
import { createUser } from '../src/users.js';

test('createUser stores the email in lower case', () => {
  const db = createUser(migrate({}), { name: 'Ada', email: 'Ada@Example.ORG' });
  assert.equal(db.users[0].email, 'ada@example.org');
});
