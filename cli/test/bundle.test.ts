// The file that ships is the esbuild CJS bundle, not the source the other tests run (plan A-4):
// build it and run it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import * as path from 'node:path';

const dir = path.resolve(import.meta.dirname, '..');
const pkg = JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8')) as { version: string };

test('dist/anew.cjs builds and answers --version and --help', () => {
  execSync('npm run build', { cwd: dir, stdio: 'ignore' });
  const bin = path.join(dir, 'dist', 'anew.cjs');
  assert.match(readFileSync(bin, 'utf8'), /^#!\/usr\/bin\/env node/);
  const v = spawnSync(process.execPath, [bin, '--version'], { encoding: 'utf8' });
  assert.equal(v.status, 0, v.stderr);
  assert.equal(v.stdout.trim(), pkg.version);
  const h = spawnSync(process.execPath, [bin, '--help'], { encoding: 'utf8' });
  assert.equal(h.status, 0, h.stderr);
  assert.match(h.stdout, /npx @anewdev\/create-anew init/);
});
