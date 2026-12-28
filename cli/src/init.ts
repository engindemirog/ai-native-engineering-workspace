// anew init (spec 0022, Requirement 1): the chosen release cloned into a temp folder, shown and
// confirmed once, its own scripts/adopt run into the project, the AI tool connected with the
// release's scripts/init (a project has no adapters/: spec 0036). Nothing is committed; the temp folder always goes.
import { existsSync, mkdirSync, mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import * as os from 'node:os';
import * as path from 'node:path';
import { DEFAULT_SOURCE } from './shared/release.ts';
import type { Ctx } from './ctx.ts';
import { git, listTags, pick, clone } from './fetch.ts';
import { confirm, choose as chooseTty } from './ask.ts';

export const TOOLS = ['claude-code', 'github-copilot', 'cursor', 'codex', 'generic'] as const;
export type Tool = typeof TOOLS[number];
const NAMES: Record<Tool, string> = { 'claude-code': 'Claude Code', 'github-copilot': 'GitHub Copilot', cursor: 'Cursor', codex: 'Codex', generic: 'your tool' };
// how to wire any other tool: the same link in scripts/init and install.sh
export const GENERIC = 'https://github.com/engindemirog/ai-native-engineering-workspace/blob/main/adapters/generic/README.md';
const isTool = (s: string): s is Tool => (TOOLS as readonly string[]).includes(s);

// The AI tools a project already uses, from their marker files (plan A-1, L-1). AGENTS.md alone is
// read by several tools: it marks none.
export function detect(dir: string, exists: (f: string) => boolean = existsSync): Tool[] {
  const has = (...p: string[]) => p.some((x) => exists(path.join(dir, x)));
  const found: Tool[] = [];
  if (has('.claude', 'CLAUDE.md')) found.push('claude-code');
  if (has('.github/copilot-instructions.md', '.github/prompts')) found.push('github-copilot');
  if (has('.cursor')) found.push('cursor');
  if (has('.codex', '.agents')) found.push('codex');
  return found;
}

export function nextLine(tool: Tool | null): string {
  if (tool === null) return `Next: npx @anewdev/create-anew init <tool> (${TOOLS.join('|')}), then /bootstrap in it`;
  if (tool === 'generic') return `Next: run the bootstrap prompt (prompts/bootstrap.md) in your tool — ${GENERIC}`;
  return `Next: ${tool === 'codex' ? '$bootstrap' : '/bootstrap'} in ${NAMES[tool]}`;
}

interface Opts { folder: string; tool: Tool | null; to: string; from: string; fromGiven: boolean; yes: boolean; force: boolean }
function parse(args: string[]): Opts | string {
  const o: Opts = { folder: '', tool: null, to: '', from: DEFAULT_SOURCE, fromGiven: false, yes: false, force: false };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    const val = () => { const v = args[++i]; if (!v) throw new Error(`${a} needs a value`); return v; };
    try {
      if (a === '--yes' || a === '-y') o.yes = true;
      else if (a === '--force') o.force = true;
      else if (a === '--to') o.to = val();
      else if (a === '--from') { o.from = val(); o.fromGiven = true; }
      else if (a === '--tool') { const t = val(); if (!isTool(t)) return `unknown tool: ${t} (${TOOLS.join(', ')})`; o.tool = t; }
      else if (a.startsWith('-')) return `unknown option: ${a}`;
      else if (o.folder || o.tool) return `one folder or tool, not ${a} too`;
      // a tool's name is a tool, never a folder of that name; ./<name> is a folder (plan A-1)
      else if (isTool(a)) o.tool = a;
      else o.folder = a;
    } catch (e) { return (e as Error).message; }
  }
  return o;
}

const posix = (p: string) => p.replace(/\\/g, '/');
// a source that is a folder here, seen from the project's folder: scripts/init runs there
const sourceFrom = (from: string, cwd: string) => { const p = path.resolve(cwd, from); return existsSync(p) ? posix(p) : from; };
function topOf(dir: string): string | null {
  const r = git(['rev-parse', '--show-toplevel'], dir);
  return r.code === 0 && r.out ? path.resolve(r.out) : null;
}
const hasAnew = (d: string) => existsSync(path.join(d, '.anew-version')) && existsSync(path.join(d, 'scripts', 'init'));

function sh(c: Ctx, cwd: string, script: string, args: string[]): { code: number; out: string } {
  const r = spawnSync(c.shell, [`scripts/${script}`, ...args], { cwd, encoding: 'utf8', windowsHide: true, maxBuffer: 16 * 1024 * 1024 });
  return { code: r.status ?? 127, out: `${r.stdout ?? ''}${r.stderr ?? ''}${r.error ? r.error.message : ''}` };
}

// Since v2.8.0 (spec 0036) scripts/init takes --from and a project; an older one takes a tool alone and reads
// the adapters/ its adopt copied into the project.
const newInit = (dir: string) => readFileSync(path.join(dir, 'scripts', 'init'), 'utf8').includes('--from');

// <dir>'s scripts/init connects the tool: into <project>, or into <dir> itself.
function connect(c: Ctx, dir: string, tool: Tool, force: boolean, more: { from?: string; project?: string } = {}): number {
  const r = sh(c, dir, 'init', [...(force ? ['--force'] : []), ...(more.from ? ['--from', more.from] : []), tool, ...(more.project ? [posix(more.project)] : [])]);
  for (const l of r.out.split(/\r?\n/)) if (l && !l.startsWith('Next:')) c.io.out(l);
  return r.code;
}

export async function init(args: string[], c: Ctx): Promise<number> {
  const o = parse(args);
  if (typeof o === 'string') { c.io.err(`anew init: ${o}`); return 2; }
  const tty = c.tty ?? Boolean(process.stdin.isTTY);
  const ask = c.ask ?? confirm;
  const choose = c.choose ?? chooseTty;

  // The target: the folder given (or here); inside a git work tree, its top (plan A-1, L-7).
  const given = path.resolve(c.cwd, o.folder || '.');
  const top = existsSync(given) ? topOf(given) : null;
  const target = top ?? given;

  // ANEW already here: a tool is connected, nothing is adopted again (plan M-4, A-1).
  if (hasAnew(target)) {
    const v = readFileSync(path.join(target, '.anew-version'), 'utf8').split(/\r?\n/)[0].trim();
    if (o.tool === null) {
      c.io.err(`anew init: ANEW ${v} is already in ${target}; connect a tool: npx @anewdev/create-anew init <${TOOLS.join('|')}>${top && top !== given ? ` (from ${given})` : ''}`);
      return 1;
    }
    const code = connect(c, target, o.tool, o.force, o.fromGiven && newInit(target) ? { from: sourceFrom(o.from, c.cwd) } : {});
    if (code === 0) c.io.out(nextLine(o.tool));
    return code;
  }

  if (!o.yes && !tty) {
    const gitBash = process.platform === 'win32' && process.env.MSYSTEM;
    c.io.err(`anew init: no terminal to ask in — run with --yes${gitBash ? ' (Git Bash: or winpty npx @anewdev/create-anew init)' : ''}`);
    return 1;
  }

  const listed = listTags(o.from);
  if ('error' in listed) { c.io.err(`anew init: ${listed.error}`); return 1; }
  const picked = pick({ to: o.to, version: c.version, tags: listed.tags, source: o.from });
  if ('error' in picked) { c.io.err(`anew init: ${picked.error}`); return 1; }
  const tag = picked.tag;

  const tmp = mkdtempSync(path.join(os.tmpdir(), 'create-anew-'));
  try {
    const rel = path.join(tmp, 'release');
    const cl = clone(o.from, tag, rel);
    if ('error' in cl) { c.io.err(`anew init: ${cl.error}`); return 1; }
    if (!existsSync(path.join(rel, 'scripts', 'adopt'))) {
      c.io.err(`anew init: the release ${tag} has no scripts/adopt (needs v1.30 or later)`);
      return 1;
    }
    const detected = detect(target);
    // a new folder: the nearest existing folder's work tree decides whether git init follows (review round 1, L-1)
    let anc = target; while (!existsSync(anc) && path.dirname(anc) !== anc) anc = path.dirname(anc);
    const outer = existsSync(target) ? null : topOf(anc);
    const fresh = !existsSync(target) ? (outer ? `a new folder inside the repository ${outer} (no git init)` : 'a new folder, then git init') : top === null ? 'git init here' : '';
    c.io.out(`ANEW ${tag} (commit ${cl.commit}) from ${o.from}`);
    c.io.out(`into ${target}${fresh ? ` — ${fresh}` : ''}${top && top !== given ? ` (the repository's top, not ${given})` : ''}`);
    c.io.out('The ANEW core is copied by the release\'s own scripts/adopt; existing files are kept. Nothing is committed.');
    if (!o.yes && !(await ask('Continue? [y/N] '))) { c.io.out('Nothing written.'); return 1; }

    // only after "yes" (plan A-3)
    if (!existsSync(target)) mkdirSync(target, { recursive: true });
    if (topOf(target) === null) { const g = git(['init', '--quiet'], target); if (g.code !== 0) { c.io.err(`anew init: git init failed: ${g.err}`); return 1; } }

    const ad = sh(c, rel, 'adopt', [posix(target)]);
    for (const l of ad.out.split(/\r?\n/)) if (l && !l.startsWith('Next:')) c.io.out(l);
    if (ad.code !== 0) { c.io.err(`anew init: scripts/adopt failed (exit ${ad.code})`); return 1; }

    // the tool (plan A-2): --tool; else the one detected, confirmed; else (or several) a choice —
    // without a terminal, or under --yes with several or none, skipped and said
    let tool: Tool | null = o.tool;
    if (tool === null && detected.length === 1) {
      if (o.yes || (await ask(`Connect ${NAMES[detected[0]]}? [y/N] `))) tool = detected[0];
    } else if (tool === null && !o.yes) {
      c.io.out(detected.length ? `Several tools found: ${detected.join(', ')}.` : 'No AI tool found in the project.');
      const a = (await choose(`Connect which? (${TOOLS.join('/')}, empty: none) `)).trim();
      if (isTool(a)) tool = a;
    } else if (tool === null) {
      c.io.out(detected.length ? `Several tools found (${detected.join(', ')}): none connected — choose one with --tool.` : 'No AI tool found: none connected.');
    }
    if (tool !== null) {
      const code = newInit(rel) ? connect(c, rel, tool, o.force, { project: target }) : connect(c, target, tool, o.force);
      if (code !== 0) { c.io.err(`anew init: scripts/init ${tool} failed (exit ${code})`); return 1; }
    }
    c.io.out(nextLine(tool));
    return 0;
  } finally {
    rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
