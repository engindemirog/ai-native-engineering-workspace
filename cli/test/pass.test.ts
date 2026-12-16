// AC-7: `anew <script>` runs the project's ./scripts/<script> from any folder below the ANEW root,
// with its exit code; never a script above the root; an unknown name lists the project's scripts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as path from 'node:path';
import { tmp, put, cli } from './helpers.ts';

function project(dir: string): string {
  const root = path.join(dir, 'proj');
  put(path.join(root, 'AGENTS.md'), '# AGENTS\n');
  put(path.join(root, '.anew-version'), 'v9.9.0\n');
  put(path.join(root, 'scripts', 'status'), '#!/bin/sh\necho "status-ran in $(basename "$PWD"): $*"\nexit 3\n');
  put(path.join(root, 'scripts', 'check.conf.example'), 'x\n');
  put(path.join(root, 'src', 'deep', 'x.txt'), 'x\n');
  put(path.join(dir, 'scripts', 'build'), '#!/bin/sh\necho ABOVE-ROOT-RAN\n');
  return root;
}

test('from a subfolder: the root\'s script runs there, its exit code returned', () => {
  const t = tmp();
  try {
    const root = project(t.dir);
    const r = cli(['status', '--json', 'a b'], path.join(root, 'src', 'deep'));
    assert.equal(r.code, 3, r.err);
    assert.match(r.out, /status-ran in proj: --json a b/);
  } finally { t.done(); }
});

test('a script above the ANEW root is never run; an unknown name lists the scripts', () => {
  const t = tmp();
  try {
    const root = project(t.dir);
    const r = cli(['build'], root);
    assert.equal(r.code, 2);
    assert.doesNotMatch(r.out + r.err, /ABOVE-ROOT-RAN/);
    assert.match(r.err, /unknown command: build .*this project's scripts: status/);
    assert.doesNotMatch(r.err, /check\.conf\.example/);
  } finally { t.done(); }
});

test('outside any ANEW project: says so and points at init', () => {
  const t = tmp();
  try {
    const r = cli(['status'], t.dir);
    assert.equal(r.code, 2);
    assert.match(r.err, /no ANEW project here .*npx @anewdev\/create-anew init/);
  } finally { t.done(); }
});
