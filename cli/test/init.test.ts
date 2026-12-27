// AC-1, AC-2, AC-3, AC-5 and plan A-1–A-3: anew init against a local release source.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import * as path from 'node:path';
import { tmp, cli, git, makeSource, files, put, REPO } from './helpers.ts';
import { init, detect, nextLine, GENERIC } from '../src/init.ts';
import { pick } from '../src/fetch.ts';
import { preflight, fromProcess } from '../src/env.ts';
import { Cancelled } from '../src/ask.ts';

let T: { dir: string; done: () => void };
let SRC = '';
let n = 0;
const fresh = (name: string, gitInit = true) => { const d = path.join(T.dir, `${name}-${++n}`); mkdirSync(d, { recursive: true }); if (gitInit) git(d, 'init', '-q'); return d; };
const tmpEnv = () => { const d = fresh('tmpdir', false); return { dir: d, env: { TMP: d, TEMP: d, TMPDIR: d } }; };
const lastLine = (s: string) => s.trim().split(/\r?\n/).pop() ?? '';
const shell = () => { const p = preflight(fromProcess()); if ('error' in p) throw new Error(p.error); return p.shell; };

before(() => { T = tmp(); SRC = makeSource(T.dir); });
after(() => T.done());

test('AC-1: an empty repository gets exactly what the release\'s scripts/adopt writes; nothing committed; temp gone; Next: last', () => {
  const a = fresh('a'); const t = tmpEnv();
  const r = cli(['init', '--yes', '--from', SRC, '--to', 'v9.9.0'], a, t.env);
  assert.equal(r.code, 0, r.err + r.out);
  const rel = fresh('rel', false); git(T.dir, 'clone', '-q', '--branch', 'v9.9.0', SRC, rel);
  const b = fresh('b');
  const ad = spawnSync(shell(), ['scripts/adopt', b.replace(/\\/g, '/')], { cwd: rel, encoding: 'utf8' });
  assert.equal(ad.status, 0, ad.stderr);
  assert.deepEqual(files(a), files(b));
  assert.equal(readFileSync(path.join(a, '.anew-version'), 'utf8').trim(), 'v9.9.0');
  assert.notEqual(spawnSync('git', ['rev-parse', '--verify', '-q', 'HEAD'], { cwd: a }).status, 0, 'no commit');
  assert.deepEqual(readdirSync(t.dir), [], 'temp folder removed');
  assert.equal(lastLine(r.out), nextLine(null));
  assert.ok(!files(a).some((f) => f.startsWith('cli/') || f === 'install.sh' || f.startsWith('extensions/')), 'template-own files never copied');
});

test('AC-1: without a terminal and without --yes: refused, nothing written', () => {
  const a = fresh('notty');
  const r = cli(['init', '--from', SRC, '--to', 'v9.9.0'], a);
  assert.equal(r.code, 1);
  assert.match(r.err, /no terminal to ask in — run with --yes/);
  assert.deepEqual(files(a), []);
});

test('AC-1 / A-3: answering "no" writes nothing — no folder, no git init — and removes the temp folder', async () => {
  const t = tmpEnv(); const saved = { ...process.env }; Object.assign(process.env, t.env);
  const target = path.join(T.dir, `never-${++n}`);
  const out: string[] = [];
  try {
    const code = await init(['--from', SRC, '--to', 'v9.9.0', target], { io: { out: (s) => out.push(s), err: (s) => out.push(s) }, cwd: T.dir, shell: shell(), version: '9.9.0', tty: true, ask: async () => false });
    assert.equal(code, 1);
  } finally { process.env = saved; }
  assert.ok(out.includes('Nothing written.'), out.join('\n'));
  assert.equal(existsSync(target), false);
  assert.deepEqual(readdirSync(t.dir), []);
});

test('A-1: where ANEW is: init alone refused, init <tool> connects it and makes no folder; also from a subfolder', () => {
  const a = fresh('again');
  assert.equal(cli(['init', '--yes', '--from', SRC, '--to', 'v9.9.0'], a).code, 0);
  const r1 = cli(['init', '--yes', '--from', SRC], a);
  assert.equal(r1.code, 1); assert.match(r1.err, /ANEW v9\.9\.0 is already in/);
  const r2 = cli(['init', '--yes', '--from', SRC], path.join(a, 'docs'));
  assert.equal(r2.code, 1, 'a subfolder of an ANEW project resolves to its top'); assert.match(r2.err, /already in/);
  assert.equal(existsSync(path.join(a, 'AGENTS.md.anew')), false, 'nothing adopted again');
  const r3 = cli(['init', 'claude-code', '--from', SRC], a);
  assert.equal(r3.code, 0, r3.err); assert.ok(existsSync(path.join(a, '.claude', 'commands')));
  assert.equal(existsSync(path.join(a, 'claude-code')), false, 'a tool name is never a folder');
  assert.equal(lastLine(r3.out), 'Next: /bootstrap in Claude Code');
});

test('spec 0036: a project gets no adapters/, ANEW decisions, selftest, adopt or upgrade; the tool is connected from the release already fetched', () => {
  const a = fresh('lean');
  const r = cli(['init', '--yes', '--from', SRC, '--to', 'v9.9.0', '--tool', 'cursor'], a);
  assert.equal(r.code, 0, r.err + r.out);
  assert.ok(existsSync(path.join(a, '.cursor', 'commands', 'bootstrap.md')));
  assert.doesNotMatch(r.out, /Fetching/, 'no second fetch');
  assert.deepEqual(files(a).filter((f) => /^(adapters\/|docs\/decisions\/anew\/|scripts\/(adopt|upgrade|selftest)$)/.test(f)), []);
  const r2 = cli(['init', 'codex', '--from', SRC], a);
  assert.equal(r2.code, 0, r2.err + r2.out); assert.match(r2.out, /Fetching the codex adapter of ANEW v9\.9\.0/);
  assert.ok(existsSync(path.join(a, '.agents', 'skills', 'bootstrap', 'SKILL.md')));
});

test('spec 0036: a relative --from is read from where the command runs, not from the project\'s top', () => {
  const a = fresh('rel');
  assert.equal(cli(['init', '--yes', '--from', SRC, '--to', 'v9.9.0'], a).code, 0);
  const sub = path.join(a, 'docs');
  const r = cli(['init', 'cursor', '--from', path.relative(sub, SRC)], sub);
  assert.equal(r.code, 0, r.err + r.out); assert.ok(existsSync(path.join(a, '.cursor', 'commands')));
});

test('spec 0036: an older release (adopt copies adapters/, init takes a tool alone) still works, also with --from later (M-1)', () => {
  const a = fresh('older');
  const r = cli(['init', '--yes', '--from', SRC, '--to', 'v9.6.0', '--tool', 'cursor'], a);
  assert.equal(r.code, 0, r.err + r.out); assert.ok(existsSync(path.join(a, 'adapters', 'cursor')));
  assert.match(r.out, /Installed: old/); assert.ok(existsSync(path.join(a, '.cursor', 'commands', 'bootstrap.md')));
  assert.equal(cli(['init', 'cursor', '--from', SRC], a).code, 0);
});

test('spec 0036: generic links its instructions, in every place they are named (M-3)', () => {
  const a = fresh('generic');
  const r = cli(['init', '--yes', '--from', SRC, '--to', 'v9.9.0', '--tool', 'generic'], a);
  assert.equal(r.code, 0, r.err); assert.equal(lastLine(r.out), nextLine('generic')); assert.ok(lastLine(r.out).includes(GENERIC));
  for (const f of ['scripts/init', 'install.sh']) assert.ok(readFileSync(path.join(REPO, f), 'utf8').includes(`GENERIC=${GENERIC}\n`), f);
  assert.ok(existsSync(path.join(REPO, GENERIC.split('/blob/main/')[1])));
});

test('A-1 / L-7: from a subfolder of a plain repository, the repository\'s top is the target', () => {
  const p = fresh('top'); mkdirSync(path.join(p, 'sub'));
  const r = cli(['init', '--yes', '--from', SRC, '--to', 'v9.9.0'], path.join(p, 'sub'));
  assert.equal(r.code, 0, r.err); assert.ok(existsSync(path.join(p, 'AGENTS.md'))); assert.equal(existsSync(path.join(p, 'sub', 'AGENTS.md')), false);
  assert.match(r.out, /the repository's top/);
});

test('a folder that does not exist yet: created and git-initialised after the confirmation', () => {
  const target = path.join(T.dir, `newproj-${++n}`);
  const r = cli(['init', '--yes', '--from', SRC, '--to', 'v9.9.0', target], T.dir);
  assert.equal(r.code, 0, r.err); assert.ok(existsSync(path.join(target, '.git'))); assert.ok(existsSync(path.join(target, 'AGENTS.md')));
});

test('AC-2: the project\'s own README.md and .gitignore are kept; adopt\'s .gitignore.anew beside it', () => {
  const a = fresh('own');
  writeFileSync(path.join(a, 'README.md'), 'mine\n'); writeFileSync(path.join(a, '.gitignore'), 'mine-ignore\n');
  const r = cli(['init', '--yes', '--from', SRC, '--to', 'v9.9.0'], a);
  assert.equal(r.code, 0, r.err);
  assert.equal(readFileSync(path.join(a, 'README.md'), 'utf8'), 'mine\n');
  assert.equal(readFileSync(path.join(a, '.gitignore'), 'utf8'), 'mine-ignore\n');
  assert.ok(existsSync(path.join(a, '.gitignore.anew')));
});

test('AC-3: markers → tools; AGENTS.md alone marks none', () => {
  const has = (...f: string[]) => (p: string) => f.some((x) => p.replace(/\\/g, '/').endsWith(`/${x}`));
  assert.deepEqual(detect('/p', has('.claude')), ['claude-code']);
  assert.deepEqual(detect('/p', has('CLAUDE.md')), ['claude-code']);
  assert.deepEqual(detect('/p', has('.cursor')), ['cursor']);
  assert.deepEqual(detect('/p', has('.github/copilot-instructions.md')), ['github-copilot']);
  assert.deepEqual(detect('/p', has('.github/prompts')), ['github-copilot']);
  assert.deepEqual(detect('/p', has('.agents')), ['codex']);
  assert.deepEqual(detect('/p', has('.codex')), ['codex']);
  assert.deepEqual(detect('/p', has('AGENTS.md')), []);
  assert.deepEqual(detect('/p', has('.claude', '.cursor')), ['claude-code', 'cursor']);
});

test('AC-3: a project with .claude/ gets Claude Code connected (scripts/init ran)', () => {
  const a = fresh('claude'); put(path.join(a, '.claude', 'settings.local.json'), '{}\n');
  const r = cli(['init', '--yes', '--from', SRC, '--to', 'v9.9.0'], a);
  assert.equal(r.code, 0, r.err);
  assert.ok(existsSync(path.join(a, '.claude', 'commands', 'bootstrap.md')));
  assert.equal(lastLine(r.out), 'Next: /bootstrap in Claude Code');
});

test('A-2: several tools under --yes: none connected, said, one Next line', () => {
  const a = fresh('several'); put(path.join(a, '.claude', 'x'), 'x'); put(path.join(a, '.cursor', 'x'), 'x');
  const r = cli(['init', '--yes', '--from', SRC, '--to', 'v9.9.0'], a);
  assert.equal(r.code, 0, r.err); assert.match(r.out, /Several tools found \(claude-code, cursor\): none connected/);
  assert.equal(existsSync(path.join(a, '.claude', 'commands')), false);
  assert.equal(lastLine(r.out), nextLine(null));
});

test('AC-5: --to latest, a missing tag (nearest named), the CLI\'s own version by default', () => {
  const a = fresh('latest');
  assert.equal(cli(['init', '--yes', '--from', SRC, '--to', 'latest'], a).code, 0);
  assert.equal(readFileSync(path.join(a, '.anew-version'), 'utf8').trim(), 'v9.9.1');
  const r = cli(['init', '--yes', '--from', SRC, '--to', 'v9.9.9'], fresh('missing'));
  assert.equal(r.code, 1); assert.match(r.err, /no release v9\.9\.9 .*nearest: v9\.9\.1/);
  const tags = ['v9.9.1', 'v9.9.0', 'v1.35'];
  assert.deepEqual(pick({ to: '', version: '9.9.0', tags, source: 's' }), { tag: 'v9.9.0' });
  assert.deepEqual(pick({ to: '', version: '1.35.0', tags, source: 's' }), { tag: 'v1.35' });
  const own = pick({ to: '', version: '2.1.0', tags, source: 's' });
  assert.ok('error' in own && /no release v2\.1\.0 .*--to <tag>/.test(own.error));
});

test('A-3 / I-4: a release without scripts/adopt is refused after the clone; temp gone', () => {
  const a = fresh('noadopt'); const t = tmpEnv();
  const r = cli(['init', '--yes', '--from', SRC, '--to', 'v9.7.0'], a, t.env);
  assert.equal(r.code, 1); assert.match(r.err, /has no scripts\/adopt/);
  assert.deepEqual(files(a), []); assert.deepEqual(readdirSync(t.dir), []);
});

test('L-1 (review round 1): a new folder inside a repository is said as such — no git init promised, none made', () => {
  const p = fresh('outer');
  const r = cli(['init', '--yes', '--from', SRC, '--to', 'v9.9.0', 'newsvc'], p);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /a new folder inside the repository .* \(no git init\)/);
  assert.doesNotMatch(r.out, /then git init/);
  assert.equal(existsSync(path.join(p, 'newsvc', '.git')), false);
  assert.ok(existsSync(path.join(p, 'newsvc', 'AGENTS.md')));
});

test('M-1 (review round 1): a cancelled question at "Continue?" — rejects Cancelled, nothing written, the temp folder gone', async () => {
  const t = tmpEnv(); const saved = { ...process.env }; Object.assign(process.env, t.env);
  const target = path.join(T.dir, `cancelled-${++n}`);
  try {
    await assert.rejects(init(['--from', SRC, '--to', 'v9.9.0', target], { io: { out: () => {}, err: () => {} }, cwd: T.dir, shell: shell(), version: '9.9.0', tty: true, ask: async () => { throw new Cancelled(); } }), Cancelled);
  } finally { process.env = saved; }
  assert.equal(existsSync(target), false);
  assert.deepEqual(readdirSync(t.dir), []);
});
