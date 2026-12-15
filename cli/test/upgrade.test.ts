// AC-4: anew upgrade runs the target release's own scripts/upgrade on chore/anew-<tag>, the
// releases under .git/anew-upgrade/, nothing committed; refusals come before any download.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import * as path from 'node:path';
import { tmp, cli, git, makeSource } from './helpers.ts';

let T: { dir: string; done: () => void };
let SRC = '';
let n = 0;
const lastLine = (s: string) => s.trim().split(/\r?\n/).pop() ?? '';

// A project adopted from v9.9.0, bootstrapped (the NOT CONFIGURED marker gone), all committed.
function project(bootstrapped = true): string {
  const p = path.join(T.dir, `p-${++n}`); mkdirSync(p); git(p, 'init', '-q', '-b', 'main');
  const r = cli(['init', '--yes', '--from', SRC, '--to', 'v9.9.0', '--tool', 'claude-code'], p);
  assert.equal(r.code, 0, r.err + r.out);
  if (bootstrapped) {
    const a = path.join(p, 'AGENTS.md');
    writeFileSync(a, readFileSync(a, 'utf8').replace(/STATUS: NOT CONFIGURED/g, 'STATUS: configured'));
  }
  git(p, 'add', '-A'); git(p, 'commit', '-qm', 'anew v9.9.0');
  return p;
}

before(() => { T = tmp(); SRC = makeSource(T.dir); });
after(() => T.done());

test('AC-4: upgrade v9.9.0 → v9.9.1: on chore/anew-v9.9.1, unchanged files replaced, nothing committed, the CHANGELOG heading named', () => {
  const p = project();
  const head = git(p, 'rev-parse', 'HEAD');
  const r = cli(['upgrade', '--yes', '--from', SRC, '--to', 'v9.9.1'], path.join(p, 'docs'));
  assert.equal(r.code, 0, r.err + r.out);
  assert.equal(git(p, 'branch', '--show-current'), 'chore/anew-v9.9.1');
  assert.equal(git(p, 'rev-parse', 'HEAD'), head, 'nothing committed');
  assert.match(readFileSync(path.join(p, 'docs', 'testing.md'), 'utf8'), /v9\.9\.1 text/);
  assert.match(readFileSync(path.join(p, 'scripts', 'doctor'), 'utf8'), /# v9\.9\.1/);
  assert.ok(existsSync(path.join(p, '.git', 'anew-upgrade', 'v9.9.1', 'scripts', 'upgrade')));
  assert.doesNotMatch(git(p, 'status', '--porcelain'), /anew-upgrade/);
  assert.match(r.out, /v9\.9\.1 — the test release/);
  assert.equal(lastLine(r.out), 'Next: /upgrade v9.9.1 in Claude Code — merges the listed files, writes .anew-version, commits on chore/anew-v9.9.1');
});

test('AC-4: a file the project changed is kept, listed to merge', () => {
  const p = project();
  const f = path.join(p, 'docs', 'testing.md');
  writeFileSync(f, `${readFileSync(f, 'utf8')}\nproject text\n`); git(p, 'commit', '-qam', 'own');
  const r = cli(['upgrade', '--yes', '--from', SRC, '--to', 'v9.9.1'], p);
  assert.equal(r.code, 0, r.err + r.out);
  assert.match(readFileSync(f, 'utf8'), /project text/);
  assert.doesNotMatch(readFileSync(f, 'utf8'), /v9\.9\.1 text/);
  assert.match(r.out, /To merge: \d+ file/);
});

test('refusals before any download: not bootstrapped, uncommitted changes, no terminal, not newer, outside ANEW', () => {
  const bad = 'file:///nowhere/no-such-source.git';
  const nb = project(false);
  const r1 = cli(['upgrade', '--yes', '--from', bad], nb);
  assert.equal(r1.code, 1); assert.match(r1.err, /not bootstrapped yet/);
  const p = project();
  writeFileSync(path.join(p, 'x.txt'), 'x');
  const r2 = cli(['upgrade', '--yes', '--from', bad], p);
  assert.equal(r2.code, 1); assert.match(r2.err, /uncommitted changes/);
  git(p, 'add', '-A'); git(p, 'commit', '-qm', 'x');
  const r3 = cli(['upgrade', '--from', bad], p);
  assert.equal(r3.code, 1); assert.match(r3.err, /no terminal to ask in/);
  const r4 = cli(['upgrade', '--yes', '--from', SRC, '--to', 'v9.9.0'], p);
  assert.equal(r4.code, 1); assert.match(r4.err, /not newer/);
  assert.equal(git(p, 'branch', '--show-current'), 'main');
  const out = path.join(T.dir, `out-${++n}`); mkdirSync(out);
  const r5 = cli(['upgrade', '--yes'], out);
  assert.equal(r5.code, 1); assert.match(r5.err, /no ANEW project here/);
});
