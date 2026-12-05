import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parse, parseLine } from '../src/index.js';

const fixture = (name) => fs.readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8');

test('parses a simple line', () => {
  assert.deepEqual(parseLine('a,b,c'), ['a', 'b', 'c']);
});

test('parses the people export', () => {
  assert.deepEqual(parse(fixture('people.csv')), [
    ['id', 'name', 'city'],
    ['1', 'Ada', 'London'],
    ['2', 'Grace', 'Arlington'],
  ]);
});

test('accepts CRLF line endings', () => {
  assert.deepEqual(parse('a,b\r\nc,d\r\n'), [['a', 'b'], ['c', 'd']]);
});

test('a quoted field may contain commas', () => {
  assert.deepEqual(parse(fixture('addresses.csv'))[1], ['1', 'Ada', '12 St James Sq, London']);
});
