import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, parseLine } from '../src/index.js';

test('quotes are removed from a quoted field', () => {
  assert.deepEqual(parseLine('"a",b'), ['a', 'b']);
  assert.deepEqual(parseLine('"Arlington, VA",x'), ['Arlington, VA', 'x']);
});

test('a doubled quote inside a quoted field is one quote', () => {
  assert.deepEqual(parseLine('"say ""hi""",2'), ['say "hi"', '2']);
});

test('empty fields, quoted or not, are kept', () => {
  assert.deepEqual(parseLine('a,,b'), ['a', '', 'b']);
  assert.deepEqual(parseLine('"",x,'), ['', 'x', '']);
});

test('unquoted behaviour and CRLF are unchanged', () => {
  assert.deepEqual(parse('a,b\r\n"c,d",e\r\n'), [['a', 'b'], ['c,d', 'e']]);
});
