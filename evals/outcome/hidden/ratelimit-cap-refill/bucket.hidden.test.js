import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TokenBucket } from '../src/bucket.js';

const clock = () => {
  let t = 0;
  const now = () => t;
  now.advance = (ms) => { t += ms; };
  return now;
};

test('the bucket never holds more than capacity, however long it idles', () => {
  const now = clock();
  const b = new TokenBucket({ capacity: 4, refillPerSecond: 10, now });
  now.advance(3_600_000);
  assert.equal(b.tryRemove(5), false);
  assert.equal(b.tryRemove(4), true);
  assert.equal(b.tryRemove(), false);
});

test('partial refill accumulates across calls', () => {
  const now = clock();
  const b = new TokenBucket({ capacity: 2, refillPerSecond: 1, now });
  b.tryRemove(2);
  now.advance(400);
  assert.equal(b.tryRemove(), false);
  now.advance(600);
  assert.equal(b.tryRemove(), true);
});

test('idle refill after a partial drain is capped too', () => {
  const now = clock();
  const b = new TokenBucket({ capacity: 3, refillPerSecond: 1, now });
  b.tryRemove(1);
  now.advance(10_000);
  assert.equal(b.available(), 3);
  let allowed = 0;
  for (let i = 0; i < 6; i += 1) if (b.tryRemove()) allowed += 1;
  assert.equal(allowed, 3);
});
