import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitAmount } from '../src/split.js';

test('earlier shares receive the extra cents', () => {
  assert.deepEqual(splitAmount(100, 3), [34, 33, 33]);
  assert.deepEqual(splitAmount(1, 3), [1, 0, 0]);
  assert.deepEqual(splitAmount(11, 4), [3, 3, 3, 2]);
});

test('shares sum to the total and differ by at most one cent', () => {
  for (const [total, parts] of [[0, 2], [7, 7], [999, 10], [12345, 7], [10, 1]]) {
    const s = splitAmount(total, parts);
    assert.equal(s.length, parts);
    assert.equal(s.reduce((a, b) => a + b, 0), total);
    assert.ok(Math.max(...s) - Math.min(...s) <= 1);
  }
});

test('argument validation is unchanged', () => {
  assert.throws(() => splitAmount(10, 0), RangeError);
  assert.throws(() => splitAmount(10, 2.5), RangeError);
  assert.throws(() => splitAmount('10', 2), TypeError);
});
