import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vatFor, VAT_RATE_BPS } from '../src/vat.js';

test('VAT on a round amount', () => {
  assert.equal(vatFor(10000), (10000 * VAT_RATE_BPS) / 10000);
});

test('VAT rounds to the cent', () => {
  assert.equal(vatFor(1), 0);
  assert.equal(vatFor(3), 1);
});
