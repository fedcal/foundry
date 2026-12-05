import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from '../src/index.js';

test('several records, CRLF, header line itself not returned', () => {
  assert.deepEqual(parse('a,b\r\n1,2\r\n3,4\r\n', { header: true }), [{ a: '1', b: '2' }, { a: '3', b: '4' }]);
});

test('a record shorter than the header gets empty strings for the missing fields', () => {
  assert.deepEqual(parse('a,b,c\n1\n', { header: true }), [{ a: '1', b: '', c: '' }]);
});

test('a record longer than the header is a RangeError naming its line', () => {
  assert.throws(() => parse('a,b\n1,2\n1,2,3\n', { header: true }), (e) => e instanceof RangeError && /\b3\b/.test(e.message));
});

test('without the option, and with header: false, output is unchanged', () => {
  assert.deepEqual(parse('a,b\n1,2\n'), [['a', 'b'], ['1', '2']]);
  assert.deepEqual(parse('a,b\n1,2\n', { header: false }), [['a', 'b'], ['1', '2']]);
});

test('only a header line gives no records', () => {
  assert.deepEqual(parse('a,b\n', { header: true }), []);
});
