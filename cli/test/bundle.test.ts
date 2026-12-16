// The file that ships is the esbuild CJS bundle, not the source the other tests run (plan A-4):
// build it and run it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import * as os from 'node:os';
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

// CB-2 (spec 0023): `npx @anewdev/create-anew …` runs the CLI — npx picks the one file all bins
// point to, or else the bin named like the package without its scope. Shown without a registry: the packed tarball installed offline into
// a temp folder (no runtime dependencies), then npx resolves the package by name there.
test('CB-2: npx @anewdev/create-anew runs the create-anew bin from the packed tarball', () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'anew-cb2-'));
  try {
    const sh = (cmd: string, cwd: string) => spawnSync(cmd, { cwd, shell: true, encoding: 'utf8' });
    const pack = sh(`npm pack --silent --pack-destination "${tmp}"`, dir);
    assert.equal(pack.status, 0, pack.stderr);
    const tgz = path.join(tmp, pack.stdout.trim().split(/\r?\n/).pop() as string);
    assert.match(path.basename(tgz), /^anewdev-create-anew-.*\.tgz$/);
    const proj = path.join(tmp, 'proj');
    mkdirSync(proj);
    writeFileSync(path.join(proj, 'package.json'), '{"private":true}\n');
    const inst = sh(`npm install --offline --no-audit --no-fund "${tgz}"`, proj);
    assert.equal(inst.status, 0, inst.stderr);
    const run = sh('npx --offline @anewdev/create-anew --version', proj);
    assert.equal(run.status, 0, run.stderr);
    assert.equal(run.stdout.trim(), pkg.version);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
