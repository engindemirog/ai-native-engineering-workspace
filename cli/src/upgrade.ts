// anew upgrade (spec 0022, Requirement 2): the project's base release and the target fetched into
// <git-dir>/anew-upgrade/ (never committed), shown and confirmed once, the
// target's own scripts/upgrade run on chore/anew-<tag>. Nothing is committed; /upgrade merges.
import { existsSync, readFileSync, rmSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import * as path from 'node:path';
import { DEFAULT_SOURCE, DIR, branchFor, isTag, cmpTag, offer, headings, readScript } from './shared/release.ts';
import type { Ctx } from './ctx.ts';
import { git, listTags, pick, clone } from './fetch.ts';
import { anewRoot } from './root.ts';
import { detect } from './init.ts';
import { confirm } from './ask.ts';

const NAMES: Record<string, string> = { 'claude-code': 'Claude Code', 'github-copilot': 'GitHub Copilot', cursor: 'Cursor', codex: 'Codex' };

interface Opts { to: string; from: string; yes: boolean }
function parse(args: string[]): Opts | string {
  const o: Opts = { to: '', from: DEFAULT_SOURCE, yes: false };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--yes' || a === '-y') o.yes = true;
    else if (a === '--to' || a === '--from') { const v = args[++i]; if (!v) return `${a} needs a value`; if (a === '--to') o.to = v; else o.from = v; }
    else return `unknown argument: ${a}`;
  }
  return o;
}

export async function upgrade(args: string[], c: Ctx): Promise<number> {
  const o = parse(args);
  if (typeof o === 'string') { c.io.err(`anew upgrade: ${o}`); return 2; }
  const fail = (m: string) => { c.io.err(`anew upgrade: ${m}`); return 1; };

  // Refusals before anything is downloaded (plan G-6).
  const root = anewRoot(c.cwd);
  if (root === null) return fail(`no ANEW project here (AGENTS.md and .anew-version in ${c.cwd} or above) — add ANEW first: npx @anewdev/create-anew init`);
  if (/STATUS: NOT CONFIGURED/.test(readFileSync(path.join(root, 'AGENTS.md'), 'utf8'))) return fail('this project is not bootstrapped yet — run /bootstrap first; an upgrade needs a configured project');
  const version = readFileSync(path.join(root, '.anew-version'), 'utf8').split(/\r?\n/)[0].trim();
  if (!isTag(version)) return fail(offer({ version, latest: '', tags: [] }).why);
  const st = git(['status', '--porcelain'], root);
  if (st.code !== 0) return fail(`${root} is not a git work tree`);
  if (st.out) return fail('uncommitted changes — commit or stash them first (the upgrade runs on a new branch)');
  const tty = c.tty ?? Boolean(process.stdin.isTTY);
  if (!o.yes && !tty) return fail(`no terminal to ask in — run with --yes${process.platform === 'win32' && process.env.MSYSTEM ? ' (Git Bash: or winpty npx @anewdev/create-anew upgrade)' : ''}`);

  const listed = listTags(o.from);
  if ('error' in listed) return fail(listed.error);
  const picked = pick({ to: o.to, version: c.version, tags: listed.tags, source: o.from });
  if ('error' in picked) return fail(picked.error);
  const to = picked.tag;
  const off = offer({ version, latest: to, tags: listed.tags });
  if (off.why) return fail(off.why);
  if (cmpTag(to, version) <= 0) return fail(`the project is on ${version}; ${to} is not newer — nothing to upgrade`);
  if (!off.choices.includes(to)) return fail(off.note || `${to} cannot be offered from ${version}`);
  if (off.note) c.io.out(off.note);
  if (cmpTag(`v${c.version}`, to) < 0) c.io.out(`Note: this CLI is ${c.version}; a newer create-anew exists for ${to} (npx @anewdev/create-anew@latest upgrade).`);

  const gd = git(['rev-parse', '--absolute-git-dir'], root);
  if (gd.code !== 0) return fail('cannot find the git directory');
  const dir = path.join(gd.out, DIR);
  mkdirSync(dir, { recursive: true });
  for (const t of [version, to]) {
    rmSync(path.join(dir, t), { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
  const b = clone(o.from, version, path.join(dir, version));
  if ('error' in b) return fail(b.error);
  const n = clone(o.from, to, path.join(dir, to));
  if ('error' in n) return fail(n.error);
  if (!existsSync(path.join(dir, to, 'scripts', 'upgrade'))) return fail(`the release ${to} has no scripts/upgrade`);

  const branch = branchFor(to);
  const exists = git(['rev-parse', '--verify', '-q', `refs/heads/${branch}`], root).code === 0;
  c.io.out(`Upgrade ANEW ${version} → ${to} (commit ${n.commit}) from ${o.from}`);
  c.io.out(`on the branch ${branch} (${exists ? 'it exists: switched to' : 'created from the current one'}); the releases go to .git/${DIR}/ (never committed).`);
  c.io.out('Files this project never changed are replaced, or removed when the release no longer puts them in a project; files it changed are kept or listed to merge. Nothing is committed.');
  if (!o.yes && !(await (c.ask ?? confirm)('Continue? [y/N] '))) { c.io.out('Nothing changed (the releases stay in .git/anew-upgrade/).'); return 1; }

  const sw = git(exists ? ['switch', '--quiet', branch] : ['switch', '--quiet', '-c', branch], root);
  if (sw.code !== 0) return fail(`git switch ${branch}: ${sw.err}`);
  const r = spawnSync(c.shell, ['scripts/upgrade', path.join(dir, version).replace(/\\/g, '/'), root.replace(/\\/g, '/')], { cwd: path.join(dir, to), encoding: 'utf8', windowsHide: true, maxBuffer: 16 * 1024 * 1024 });
  const out = `${r.stdout ?? ''}${r.stderr ?? ''}`;
  for (const l of out.split(/\r?\n/)) if (l) c.io.out(l);
  const s = readScript(r.status ?? 1, out);
  if (s.code !== 0) return fail(`scripts/upgrade failed (exit ${s.code})`);

  let heads: string[] = [];
  try { heads = headings(readFileSync(path.join(dir, to, 'CHANGELOG.md'), 'utf8'), version, to); } catch { /* no CHANGELOG */ }
  if (heads.length) { c.io.out('Read in CHANGELOG.md, oldest first:'); for (const h of heads) c.io.out(`  ${h}`); }
  if (s.merge.length) c.io.out(`To merge: ${s.merge.length} file(s) — /upgrade does it.`);
  const tools = detect(root);
  const tool = tools.length === 1 ? tools[0] : '';
  const cmd = tool === 'codex' ? `$upgrade ${to}` : `/upgrade ${to}`;
  c.io.out(`Next: ${cmd} in ${tool ? NAMES[tool] : 'your agent'} — merges the listed files, writes .anew-version, commits on ${branch}`);
  return 0;
}
