// AC-10: the CLI's version is the ANEW release it is built from; the help never names a package
// that is someone else's (plan A-7, L-8: the npm name "anew" belongs to another project).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as path from 'node:path';
import { HELP, VERSION } from '../src/anew.ts';
import { REPO } from './helpers.ts';

const FOREIGN = new RegExp(['npx', 'anew[ @]'].join(' '));

test('cli/package.json version = .anew-version', () => {
  const v = readFileSync(path.join(REPO, '.anew-version'), 'utf8').split(/\r?\n/)[0].trim();
  assert.equal(`v${VERSION}`, v);
});

test('the help text never says the foreign package name', () => {
  assert.doesNotMatch(HELP, FOREIGN);
});
