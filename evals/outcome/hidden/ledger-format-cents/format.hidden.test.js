import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatCents } from '../src/format.js';

test('small, zero and exact amounts', () => {
  assert.equal(formatCents(0), '0.00');
  assert.equal(formatCents(5), '0.05');
  assert.equal(formatCents(100), '1.00');
  assert.equal(formatCents(99999), '999.99');
});

test('thousands separators at every group', () => {
  assert.equal(formatCents(100000), '1,000.00');
  assert.equal(formatCents(123456789012), '1,234,567,890.12');
});

test('negative amounts carry a leading minus', () => {
  assert.equal(formatCents(-5), '-0.05');
  assert.equal(formatCents(-123456), '-1,234.56');
});

test('a non-integer amount is a TypeError', () => {
  assert.throws(() => formatCents(1.5), TypeError);
  assert.throws(() => formatCents('100'), TypeError);
});
