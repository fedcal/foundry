import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from '../src/index.js';

test('header: true returns one object per record, keyed by the first line', () => {
  assert.deepEqual(parse('id,name\n1,Ada\n', { header: true }), [{ id: '1', name: 'Ada' }]);
});
