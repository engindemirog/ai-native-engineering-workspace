// Test helpers: a temp folder the test owns, a child run of the CLI from source (Node strips types).
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import * as os from 'node:os';
import * as path from 'node:path';

export const CLI = path.resolve(import.meta.dirname, '..', 'src', 'anew.ts');
export const REPO = path.resolve(import.meta.dirname, '..', '..');

export function tmp(prefix = 'anew-cli-'): { dir: string; done: () => void } {
  const dir = mkdtempSync(path.join(os.tmpdir(), prefix));
  return { dir, done: () => rmSync(dir, { recursive: true, force: true }) };
}

export function put(file: string, text: string): void {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
}

export interface Ran { code: number; out: string; err: string }
export function cli(args: string[], cwd: string, env: NodeJS.ProcessEnv = {}): Ran {
  const r = spawnSync(process.execPath, [CLI, ...args], { cwd, env: { ...process.env, ...env }, encoding: 'utf8', windowsHide: true, timeout: 120_000 });
  return { code: r.status ?? -1, out: r.stdout ?? '', err: r.stderr ?? '' };
}

export function git(cwd: string, ...args: string[]): string {
  const r = spawnSync('git', ['-c', 'user.name=selftest', '-c', 'user.email=selftest@example.invalid', '-c', 'core.autocrlf=false', ...args], { cwd, encoding: 'utf8', windowsHide: true });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
}

// A release source for the tests (plan L-5): this repository's committed core as v9.9.0, then
// v9.9.1 (a changed doc and script, a `## v9.9.1` CHANGELOG heading), and v9.7.0 without
// scripts/adopt; v9.6.0 is as releases were until v2.7.0: its adopt copies adapters/, its init takes a tool alone
// (spec 0036). Each tag's .anew-version says its tag; AGENTS.md stays NOT CONFIGURED.
import { appendFileSync, readFileSync, readdirSync, existsSync } from 'node:fs';
// what an older scripts/init does: one tool, nothing else, from the project's own adapters/
const OLD_INIT = `#!/bin/sh
set -e
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
[ $# -eq 1 ] || { echo "Usage: ./scripts/init <adapter>"; exit 1; }
[ "$1" = cursor ] || { echo "Unknown adapter: $1" >&2; exit 1; }
mkdir -p "$ROOT/.cursor"
cp -R "$ROOT/adapters/cursor/rules" "$ROOT/adapters/cursor/commands" "$ROOT/.cursor/"
echo "Installed: old"
`;
export function makeSource(dir: string): string {
  const src = path.join(dir, 'source');
  spawnSync('git', ['clone', '--quiet', '-c', 'core.autocrlf=false', REPO, src], { windowsHide: true });
  const tags = git(src, 'tag', '-l').split('\n').filter(Boolean);
  for (let i = 0; i < tags.length; i += 200) git(src, 'tag', '-d', ...tags.slice(i, i + 200));
  writeFileSync(path.join(src, '.anew-version'), 'v9.9.0\n');
  git(src, 'commit', '-qam', 'v9.9.0'); git(src, 'tag', 'v9.9.0');
  writeFileSync(path.join(src, '.anew-version'), 'v9.9.1\n');
  appendFileSync(path.join(src, 'docs', 'testing.md'), '\nv9.9.1 text\n');
  appendFileSync(path.join(src, 'scripts', 'doctor'), '\n# v9.9.1\n');
  const cl = readFileSync(path.join(src, 'CHANGELOG.md'), 'utf8').replace(/\n## /, '\n## v9.9.1 — the test release\n\nText.\n\n## ');
  writeFileSync(path.join(src, 'CHANGELOG.md'), cl);
  git(src, 'commit', '-qam', 'v9.9.1'); git(src, 'tag', 'v9.9.1');
  git(src, 'checkout', '-q', '-b', 'old', 'v9.9.0'); git(src, 'rm', '-q', 'scripts/adopt');
  git(src, 'commit', '-qm', 'no adopt'); git(src, 'tag', 'v9.7.0');
  git(src, 'checkout', '-q', '-b', 'v27', 'v9.9.0'); writeFileSync(path.join(src, '.anew-version'), 'v9.6.0\n');
  const adopt = path.join(src, 'scripts', 'adopt');
  const old = readFileSync(adopt, 'utf8').replace('DIRS="docs workflows prompts scripts"', 'DIRS="docs workflows prompts scripts adapters"').replace(/^    template_only .*\|\| put /m, '    put ').replaceAll('template_only', 'unused');
  if (!old.includes('scripts adapters"') || old.includes('template_only')) throw new Error('makeSource: scripts/adopt changed its form');
  writeFileSync(adopt, old);
  writeFileSync(path.join(src, 'scripts', 'init'), OLD_INIT);
  git(src, 'commit', '-qam', 'v9.6.0'); git(src, 'tag', 'v9.6.0'); git(src, 'checkout', '-q', 'v9.9.1');
  return src;
}

// Every file under a folder, relative, sorted; .git left out.
export function files(dir: string, base = dir): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...files(p, base)); else out.push(path.relative(base, p).replace(/\\/g, '/'));
  }
  return out.sort();
}
