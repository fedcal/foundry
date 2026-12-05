import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TokenBucket } from '../src/bucket.js';

const clock = () => {
  let t = 0;
  const now = () => t;
  now.advance = (ms) => { t += ms; };
  return now;
};

test('behaviour is unchanged: drain, partial refill, cap', () => {
  const now = clock();
  const b = new TokenBucket({ capacity: 3, refillPerSecond: 2, now });
  assert.equal(b.tryRemove(3), true);
  assert.equal(b.tryRemove(), false);
  now.advance(250);
  assert.equal(b.available(), 0.5);
  now.advance(250);
  assert.equal(b.tryRemove(), true);
  now.advance(60_000);
  assert.equal(b.available(), 3);
  assert.equal(b.tryRemove(4), false);
  assert.equal(b.tryRemove(3), true);
});

test('available() does not consume or move the refill clock', () => {
  const now = clock();
  const b = new TokenBucket({ capacity: 2, refillPerSecond: 1, now });
  b.tryRemove(2);
  now.advance(500);
  assert.equal(b.available(), 0.5);
  assert.equal(b.available(), 0.5);
  now.advance(500);
  assert.equal(b.tryRemove(), true);
});

test('the constructor still validates and the public surface is the same', () => {
  assert.throws(() => new TokenBucket({ capacity: 1, refillPerSecond: 0 }), RangeError);
  const b = new TokenBucket({ capacity: 1, refillPerSecond: 1, now: () => 0 });
  assert.equal(typeof b.tryRemove, 'function');
  assert.equal(typeof b.available, 'function');
});
