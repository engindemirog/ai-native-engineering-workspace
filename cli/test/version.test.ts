// AC-10: the CLI's version is the ANEW release it is built from; the help never names a package
// that is someone else's (plan A-7, L-8: the npm name "anew" belongs to another project).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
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
  assert.match(cmds, /## F — The ANEW CLI/);
  for (const f of ['README.md', 'docs/commands.md', 'cli/README.md', 'CHANGELOG.md', 'install.sh']) {
    assert.doesNotMatch(readFileSync(path.join(REPO, f), 'utf8'), FOREIGN, f);
  }
});

// Spec 0023: npm refused the unscoped name `create-anew` (too close to `create-a-new`); the package
// is `@anewdev/create-anew`, its bins keep their names.
const pkg = JSON.parse(readFileSync(path.join(REPO, 'cli', 'package.json'), 'utf8')) as {
  name: string; publishConfig?: { access?: string }; bin: Record<string, string>;
};

test('CB-1, PB-1: the package is @anewdev/create-anew, published public; bins create-anew and anew', () => {
  assert.equal(pkg.name, '@anewdev/create-anew');
  assert.equal(pkg.publishConfig?.access, 'public');
  assert.deepEqual(pkg.bin, { 'create-anew': 'dist/anew.cjs', anew: 'dist/anew.cjs' });
});

// The refused name, as a command a user would type; history (.anew-dev/done/, CHANGELOG entries
// before v2.2.1) is not scanned.
const REFUSED = /npx(?:\.cmd)? create-anew|npm (?:i|install) -g create-anew|(?<!@anewdev\/)create-anew@|npm (?:create|init) anew/;

function userFacing(): Array<[string, string]> {
  const read = (f: string) => readFileSync(path.join(REPO, f), 'utf8');
  const files = ['README.md', 'cli/README.md', 'cli/package.json', 'install.sh'];
  const md = (d: string): string[] => readdirSync(path.join(REPO, d), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? md(`${d}/${e.name}`) : e.name.endsWith('.md') ? [`${d}/${e.name}`] : []);
  files.push(...md('docs'));
  files.push(...readdirSync(path.join(REPO, 'cli', 'src')).filter((f) => f.endsWith('.ts')).map((f) => `cli/src/${f}`));
  const out: Array<[string, string]> = files.map((f) => [f, read(f)]);
  const log = read('CHANGELOG.md');
  const end = log.indexOf('\n## v2.2.0 ');
  assert.ok(end > 0, 'CHANGELOG has its v2.2.0 entry');
  out.push(['CHANGELOG.md (above v2.2.0)', log.slice(0, end)]);
  return out;
}

test('CB-3: no user-facing file tells anyone to type the refused package name', () => {
  const seen = userFacing();
  assert.ok(seen.length > 8, `scanned ${seen.length} files`);
  for (const [f, text] of seen) assert.doesNotMatch(text, REFUSED, f);
});

test('CB-4: docs/commands.md says why the name is scoped; CHANGELOG v2.2.1 sits above v2.2.0', () => {
  const g = readFileSync(path.join(REPO, 'docs', 'commands.md'), 'utf8');
  const sec = g.slice(g.indexOf('## F — The ANEW CLI'));
  assert.match(sec.slice(0, 800), /`@anewdev\/create-anew`[\s\S]*refused[\s\S]*`create-a-new`/);
  const log = readFileSync(path.join(REPO, 'CHANGELOG.md'), 'utf8');
  const a = log.indexOf('## v2.2.1 — '), b = log.indexOf('## v2.2.0 — ');
  assert.ok(a > 0 && a < b);
  assert.match(log.slice(a, b), /never reached npm/);
});

// Spec 0034: scripts/ci knows ANEW's own repository by its name, and only there starts the selftest. A
// rename, or an edited AGENTS.md marker, would stop it without a word: this job does not depend on it.
test("own_repo still recognises ANEW's own repository (this is ANEW's check: a copy made from the template deletes .anew-dev/ and cli/)", () => {
  const url = (JSON.parse(readFileSync(path.join(REPO, 'cli', 'package.json'), 'utf8')) as { repository: { url: string } }).repository.url;
  const [, owner, name] = /github\.com\/([^/]+)\/([^/]+?)(?:\.git)?$/.exec(url) ?? [];
  assert.ok(name, url);
  assert.ok(readFileSync(path.join(REPO, 'scripts', 'ci'), 'utf8').includes(`[/:]${name}$'`), `scripts/ci's own_repo does not name ${name}`);
  assert.match(readFileSync(path.join(REPO, 'AGENTS.md'), 'utf8'), /^> \*\*STATUS: NOT CONFIGURED/m, 'the marker own_repo reads');
  const [o, n] = (process.env.GITHUB_REPOSITORY ?? '').split('/');
  if (o === owner) assert.equal(n, name, 'the repository was renamed: update own_repo and cli/package.json');
});
