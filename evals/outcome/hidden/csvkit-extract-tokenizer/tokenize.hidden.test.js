import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, parseLine } from '../src/index.js';
import { tokenize } from '../src/tokenize.js';

test('tokenize splits one line into fields', () => {
  assert.deepEqual(tokenize('a,b,c'), ['a', 'b', 'c']);
  assert.deepEqual(tokenize('a,,b'), ['a', '', 'b']);
});

test('the public API is unchanged', () => {
  assert.deepEqual(parseLine('x,y'), ['x', 'y']);
  assert.deepEqual(parse('a,b\r\n\r\nc,d\n'), [['a', 'b'], ['c', 'd']]);
});
