/**
 * Token bucket. Holds at most `capacity` tokens and refills `refillPerSecond` tokens per second,
 * continuously. The clock is injected so that tests are deterministic: `now()` returns ms.
 */
export class TokenBucket {
  constructor({ capacity, refillPerSecond, now = Date.now }) {
    if (!(capacity > 0) || !(refillPerSecond > 0)) throw new RangeError('capacity and refillPerSecond must be positive');
    this.capacity = capacity;
    this.refillPerSecond = refillPerSecond;
    this.now = now;
    this.tokens = capacity;
    this.last = now();
  }

  /** Tokens held at time `t`, refilled since the last update and capped at capacity. */
  #refilledAt(t) {
    return Math.min(this.capacity, this.tokens + ((t - this.last) / 1000) * this.refillPerSecond);
  }

  /** Take `count` tokens if they are available; returns whether they were taken. */
  tryRemove(count = 1) {
    const t = this.now();
    this.tokens = this.#refilledAt(t);
    this.last = t;
    if (this.tokens >= count) {
      this.tokens -= count;
      return true;
    }
    return false;
  }

  /** Tokens available right now, without taking any. */
  available() {
    return this.#refilledAt(this.now());
  }
}
