import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TokenBucket } from '../src/bucket.js';

const clock = (start = 0) => {
  let t = start;
  const now = () => t;
  now.advance = (ms) => { t += ms; };
  return now;
};

test('a new bucket is full', () => {
  const b = new TokenBucket({ capacity: 5, refillPerSecond: 1, now: clock() });
  assert.equal(b.available(), 5);
});

test('takes tokens until empty', () => {
  const b = new TokenBucket({ capacity: 2, refillPerSecond: 1, now: clock() });
  assert.equal(b.tryRemove(), true);
  assert.equal(b.tryRemove(), true);
  assert.equal(b.tryRemove(), false);
});

test('refills over time', () => {
  const now = clock();
  const b = new TokenBucket({ capacity: 2, refillPerSecond: 2, now });
  b.tryRemove(2);
  now.advance(500);
  assert.equal(b.available(), 1);
});

test('rejects a non-positive configuration', () => {
  assert.throws(() => new TokenBucket({ capacity: 0, refillPerSecond: 1 }), RangeError);
});

test('never allows more than capacity requests after a long idle period', () => {
  const now = clock();
  const b = new TokenBucket({ capacity: 3, refillPerSecond: 1, now });
  now.advance(60_000);
  let allowed = 0;
  for (let i = 0; i < 10; i += 1) if (b.tryRemove()) allowed += 1;
  assert.equal(allowed, 3);
});
