// Pass-through (spec 0022, Requirement 5): `anew <script> [args]` runs the project's own
// ./scripts/<script> with the POSIX shell, so a Windows terminal needs no `sh -c`.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import * as path from 'node:path';
import { anewRoot } from './root.ts';

// The project's scripts: files in scripts/ without an extension (check.conf.example etc. are not).
export function scriptsOf(root: string): string[] {
  try {
    return readdirSync(path.join(root, 'scripts'))
      .filter((f) => !f.includes('.') && statSync(path.join(root, 'scripts', f)).isFile())
      .sort();
  } catch { return []; }
}

export type Resolved = { root: string; script: string } | { error: string };

export function resolvePass(name: string, cwd: string): Resolved {
  const root = anewRoot(cwd);
  if (root === null) return { error: `no ANEW project here (no AGENTS.md and .anew-version in ${cwd} or above) — add ANEW first: npx @anewdev/create-anew init` };
  if (!/^[a-z][a-z0-9-]*$/.test(name) || !existsSync(path.join(root, 'scripts', name))) {
    return { error: `unknown command: ${name} — the CLI's own: init, upgrade, help; this project's scripts: ${scriptsOf(root).join(', ') || '(none)'}` };
  }
  return { root, script: name };
}

export function runPass(shell: string, root: string, script: string, args: string[]): number {
  const r = spawnSync(shell, [`scripts/${script}`, ...args], { cwd: root, stdio: 'inherit', windowsHide: true });
  if (r.error) { process.stderr.write(`anew: could not run scripts/${script}: ${r.error.message}\n`); return 127; }
  return r.status ?? 1;
}
