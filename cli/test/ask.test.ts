// M-1 (review round 1): a question whose input closes (Ctrl-C, end of input) rejects with
// Cancelled instead of never settling; an answer resolves.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PassThrough } from 'node:stream';
import { question, Cancelled } from '../src/ask.ts';

test('an answer resolves, trimmed', async () => {
  const input = new PassThrough(); const output = new PassThrough();
  const p = question('Continue? ', input, output);
  input.write(' y \n');
  assert.equal(await p, 'y');
});

test('input closed mid-question: rejects with Cancelled', async () => {
  const input = new PassThrough(); const output = new PassThrough();
  const p = question('Continue? ', input, output);
  input.end();
  await assert.rejects(p, Cancelled);
});
