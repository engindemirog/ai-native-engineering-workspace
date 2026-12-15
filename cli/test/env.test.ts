// AC-6: without git or a POSIX shell the CLI stops before any download, naming what to install.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { preflight } from '../src/env.ts';

test('no git on Windows: names Git for Windows', () => {
  const r = preflight({ platform: 'win32', pathEnv: 'C:\\x', shellSetting: '', hasGit: () => false, exists: () => false });
  assert.ok('error' in r && /install Git for Windows/.test(r.error) && /git-scm\.com/.test(r.error));
});
test('no git elsewhere: install git', () => {
  const r = preflight({ platform: 'linux', pathEnv: '/usr/bin', shellSetting: '', hasGit: () => false });
  assert.ok('error' in r && /install git/.test(r.error));
});
test('git but no bash on Windows: names Git for Windows and ANEW_SHELL', () => {
  const r = preflight({ platform: 'win32', pathEnv: 'C:\\tools', shellSetting: '', hasGit: () => true, exists: () => false });
  assert.ok('error' in r && /no POSIX shell/.test(r.error) && /ANEW_SHELL/.test(r.error));
});
test('Git for Windows on PATH: its bash.exe is the shell', () => {
  const have = new Set(['C:\\Program Files\\Git\\cmd\\git.exe', 'C:\\Program Files\\Git\\bin\\bash.exe']);
  const r = preflight({ platform: 'win32', pathEnv: 'C:\\Program Files\\Git\\cmd', shellSetting: '', hasGit: () => true, exists: (f) => have.has(f) });
  assert.deepEqual(r, { shell: 'C:\\Program Files\\Git\\bin\\bash.exe' });
});
test('ANEW_SHELL naming no file is said', () => {
  const r = preflight({ platform: 'linux', pathEnv: '/usr/bin', shellSetting: '/nope/sh', hasGit: () => true, exists: () => false });
  assert.ok('error' in r && /ANEW_SHELL names no file: \/nope\/sh/.test(r.error));
});
