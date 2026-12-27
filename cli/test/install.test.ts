// AC-8: install.sh <tag> in an empty git repository writes the same files as anew init; it parses
// as POSIX sh; without a terminal it needs --yes.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import * as path from 'node:path';
import { tmp, cli, git, makeSource, files, REPO } from './helpers.ts';
import { preflight, fromProcess } from '../src/env.ts';

let T: { dir: string; done: () => void };
let SRC = '';
let n = 0;
const SH = (() => { const p = preflight(fromProcess()); if ('error' in p) throw new Error(p.error); return p.shell; })();
const INSTALL = path.join(REPO, 'install.sh').replace(/\\/g, '/');
const repo = () => { const d = path.join(T.dir, `r-${++n}`, 'proj'); mkdirSync(d, { recursive: true }); git(d, 'init', '-q'); return d; };
// POSIXLY_CORRECT: bash runs as POSIX sh does (dash ignores it) — Git Bash's bash.exe would otherwise
// forgive what dash and macOS sh do not (review round 1, H-1)
const install = (args: string[], cwd: string, env: NodeJS.ProcessEnv = {}) =>
  spawnSync(SH, [INSTALL, ...args], { cwd, encoding: 'utf8', env: { ...process.env, POSIXLY_CORRECT: '1', ...env }, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });

before(() => { T = tmp(); SRC = makeSource(T.dir); });
after(() => T.done());

test('sh -n install.sh', () => {
  const r = spawnSync(SH, ['-n', INSTALL], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});

test('AC-8: the same files as anew init, the same Next line; the temp folder goes', () => {
  const a = repo(); const b = repo();
  const t = path.join(T.dir, `tmp-${++n}`); mkdirSync(t);
  const i = install(['v9.9.0', '--yes', '--from', SRC.replace(/\\/g, '/')], a, { TMPDIR: t.replace(/\\/g, '/') });
  assert.equal(i.status, 0, i.stderr + i.stdout);
  const c = cli(['init', '--yes', '--from', SRC, '--to', 'v9.9.0'], b);
  assert.equal(c.code, 0, c.err);
  assert.deepEqual(files(a), files(b));
  for (const f of files(a)) assert.equal(readFileSync(path.join(a, f), 'utf8'), readFileSync(path.join(b, f), 'utf8'), f);
  assert.deepEqual(readdirSync(t), []);
  assert.match(i.stdout.trim().split('\n').pop() ?? '', /^Next: \.\/scripts\/init </);
});

test('AC-8: a tool by marker, like the CLI; without a terminal and without --yes, refused with nothing written', () => {
  const a = repo(); mkdirSync(path.join(a, '.cursor'));
  const i = install(['v9.9.0', '--yes', '--from', SRC.replace(/\\/g, '/')], a);
  assert.equal(i.status, 0, i.stderr);
  assert.ok(files(a).some((f) => f.startsWith('.cursor/commands/')));
  assert.equal(i.stdout.trim().split('\n').pop(), 'Next: /bootstrap in Cursor');
  // no terminal at all (ANEW_TTY names none; review round 1, H-1): --yes still installs, without it refused
  const NOTTY = { ANEW_TTY: '/nonexistent/tty' };
  const b = repo();
  const r = install(['v9.9.0', '--from', SRC.replace(/\\/g, '/')], b, NOTTY);
  assert.equal(r.status, 1); assert.match(r.stderr, /no terminal to ask in — run with --yes/); assert.deepEqual(files(b), []);
  const c = repo();
  const y = install(['v9.9.0', '--yes', '--from', SRC.replace(/\\/g, '/')], c, NOTTY);
  assert.equal(y.status, 0, y.stderr + y.stdout); assert.ok(files(c).includes('AGENTS.md'));
});

test('spec 0036: --tool installs from the release, the same files as the CLI; an older release installs from the project; generic links', () => {
  const from = ['--from', SRC.replace(/\\/g, '/')];
  const a = repo(); const b = repo(); const c = repo(); const d = repo();
  const i = install(['v9.9.0', '--yes', '--tool', 'claude-code', ...from], a);
  assert.equal(i.status, 0, i.stderr + i.stdout); assert.doesNotMatch(i.stdout, /Fetching/);
  assert.equal(cli(['init', '--yes', '--from', SRC, '--to', 'v9.9.0', '--tool', 'claude-code'], b).code, 0);
  assert.deepEqual(files(a), files(b)); assert.ok(files(a).includes('.claude/commands/bootstrap.md')); assert.ok(!files(a).some((f) => f.startsWith('adapters/')));
  const o = install(['v9.6.0', '--yes', '--tool', 'cursor', ...from], c);
  assert.equal(o.status, 0, o.stderr + o.stdout); assert.match(o.stdout, /Installed: old/); assert.ok(files(c).includes('.cursor/commands/bootstrap.md'));
  const g = install(['v9.9.0', '--yes', '--tool', 'generic', ...from], d);
  assert.equal(g.status, 0, g.stderr); assert.match(g.stdout.trim().split('\n').pop() ?? '', /^Next: .*https:\/\/github\.com\/.*adapters\/generic\/README\.md$/);
});

test('a release without scripts/adopt, a missing tag: refused, nothing written', () => {
  const a = repo();
  const r1 = install(['v9.7.0', '--yes', '--from', SRC.replace(/\\/g, '/')], a);
  assert.notEqual(r1.status, 0); assert.match(r1.stderr, /has no scripts\/adopt/);
  const r2 = install(['v9.9.9', '--yes', '--from', SRC.replace(/\\/g, '/')], a);
  assert.notEqual(r2.status, 0); assert.match(r2.stderr, /cannot fetch v9\.9\.9/);
  assert.deepEqual(files(a), []);
});
