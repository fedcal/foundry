import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitAmount } from '../src/split.js';

test('splits an amount that divides evenly', () => {
  assert.deepEqual(splitAmount(300, 3), [100, 100, 100]);
});

test('rejects a non-integer amount', () => {
  assert.throws(() => splitAmount(1.5, 2), TypeError);
});

test('shares always sum to the total', () => {
  const shares = splitAmount(100, 3);
  assert.equal(shares.reduce((a, b) => a + b, 0), 100);
});
