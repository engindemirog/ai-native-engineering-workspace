// create-anew — ANEW into a project, and up to date, with one command (spec 0022). The CLI fetches,
// asks and calls the release's own scripts (adopt, upgrade, init); no gate, status or doctor logic
// lives here: ./scripts/* stay the single source of truth.
import pkg from '../package.json' with { type: 'json' };
import { preflight, fromProcess } from './env.ts';
import { resolvePass, runPass } from './pass.ts';
import { Cancelled } from './ask.ts';
import { init } from './init.ts';
import { upgrade } from './upgrade.ts';

export const VERSION: string = pkg.version;

export const HELP = `create-anew ${VERSION} — ANEW into a project, and up to date, with one command

  npx create-anew init [<folder>]     add ANEW (release v${VERSION} by default) and connect your AI tool
  npx create-anew upgrade             upgrade this project to the CLI's release (or --to <tag>)
  npx create-anew <script> [args]     run this project's ./scripts/<script> (status, gate, doctor, ci, …)

  With npm create, options go after --:  npm create anew@${VERSION} -- init --yes
  Installed globally (npm i -g create-anew) the command is: anew init | upgrade | status | …

Options
  --to <tag>|latest   the release to fetch (default: v${VERSION}; latest = the newest release tag)
  --from <git url>    another source: a mirror, a GitLab copy, a local path
  --tool <name>       the AI tool to connect: claude-code, github-copilot, cursor, codex, generic
  --yes               no questions (CI, scripts); without a terminal it is required
  --version, --help

Needs git and a POSIX shell (Windows: Git for Windows). Without Node: install.sh (Git Bash, macOS, Linux).`;

export interface Io { out: (s: string) => void; err: (s: string) => void }
const stdio: Io = { out: (s) => process.stdout.write(`${s}\n`), err: (s) => process.stderr.write(`${s}\n`) };

export async function main(argv: string[], io: Io = stdio, cwd = process.cwd()): Promise<number> {
  const [cmd = 'init', ...rest] = argv;
  if (cmd === '--version' || cmd === '-v') { io.out(VERSION); return 0; }
  if (cmd === 'help' || cmd === '--help' || cmd === '-h') { io.out(HELP); return 0; }
  const pre = preflight(fromProcess());
  if ('error' in pre) { io.err(`anew: ${pre.error}`); return 1; }
  if (cmd === 'init' || cmd.startsWith('-')) {
    return init(cmd === 'init' ? rest : argv, { io, cwd, shell: pre.shell, version: VERSION });
  }
  if (cmd === 'upgrade') {
    return upgrade(rest, { io, cwd, shell: pre.shell, version: VERSION });
  }
  const r = resolvePass(cmd, cwd);
  if ('error' in r) { io.err(`anew: ${r.error}`); return 2; }
  return runPass(pre.shell, r.root, r.script, rest);
}

// A rejection from main: a cancelled question exits 130 (review round 1, M-1), anything else 1.
export function failed(e: unknown, io: Io): number {
  if (e instanceof Cancelled) { io.err('anew: cancelled — nothing more written'); return 130; }
  io.err(`anew: ${e instanceof Error ? e.message : String(e)}`);
  return 1;
}

// The entry, when run as the bin (not when a test imports it). No top-level await: the bundle is CJS.
const self = process.argv[1] ?? '';
if (/(?:anew\.(?:c?js|ts)|create-anew|[\\/]anew)$/.test(self)) {
  main(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e: unknown) => { process.exitCode = failed(e, stdio); });
}
