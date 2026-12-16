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

test('AC-10: README leads with npx @anewdev/create-anew init, then install.sh, then the manual clone; no foreign name anywhere', () => {
  const readme = readFileSync(path.join(REPO, 'README.md'), 'utf8');
  const q = readme.slice(readme.indexOf('## Quickstart'));
  const at = (s: string) => q.indexOf(s);
  assert.ok(at('npx @anewdev/create-anew init') > 0 && at('npx @anewdev/create-anew init') < at('install.sh') && at('install.sh') < at('git clone --branch'));
  const cmds = readFileSync(path.join(REPO, 'docs', 'commands.md'), 'utf8');
  assert.match(cmds, /## G — The ANEW CLI/);
  for (const f of ['README.md', 'docs/commands.md', 'cli/README.md', 'CHANGELOG.md', 'install.sh']) {
    assert.doesNotMatch(readFileSync(path.join(REPO, f), 'utf8'), FOREIGN, f);
  }
});
