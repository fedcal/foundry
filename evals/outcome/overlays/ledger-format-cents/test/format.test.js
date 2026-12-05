import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatCents } from '../src/format.js';

test('formats with two decimals and a thousands separator', () => {
  assert.equal(formatCents(123456), '1,234.56');
});
