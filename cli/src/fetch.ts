// Releases by git only (spec 0022, G-4): the tags of any git source, the one to fetch, a shallow
// clone of it. No host API.
import { spawnSync } from 'node:child_process';
import { tagsFrom, tagFor, nearest, cloneArgs, isTag } from '../../extensions/shared/release.ts';

const GIT_ENV = { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' };

export function git(args: string[], cwd?: string): { code: number; out: string; err: string } {
  const r = spawnSync('git', args, { cwd, env: GIT_ENV, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
  return { code: r.status ?? 1, out: (r.stdout ?? '').trim(), err: (r.stderr ?? '').trim() || (r.error?.message ?? '') };
}

export type Listed = { tags: string[] } | { error: string };
export function listTags(source: string): Listed {
  const r = git(['ls-remote', '--tags', '--', source]);
  if (r.code !== 0) return { error: `cannot read the releases of ${source}: ${r.err.split('\n').pop() || `git exit ${r.code}`}` };
  const tags = tagsFrom(r.out);
  return tags.length ? { tags } : { error: `${source} has no release tags (vX.Y or vX.Y.Z)` };
}

// The release to fetch: --to <tag> | --to latest | the CLI's own version (spec 0022, Requirement 3).
export type Picked = { tag: string } | { error: string };
export function pick(o: { to: string; version: string; tags: string[]; source: string }): Picked {
  const want = o.to === 'latest' ? o.tags[0] : o.to ? o.to : tagFor(o.version, o.tags);
  if (want && o.tags.includes(want)) return { tag: want };
  const near = nearest(isTag(want ?? '') ? want : `v${o.version}`, o.tags);
  return { error: `no release ${want || o.to} in ${o.source}${near.length ? ` — nearest: ${near.join(', ')}` : ''}${o.to ? '' : ' (pass --to <tag>, or --to latest)'}` };
}

// One commit deep, the tag only; line endings as committed (the scripts must stay LF).
export function clone(source: string, tag: string, dir: string): { commit: string } | { error: string } {
  const r = git(['-c', 'core.autocrlf=false', ...cloneArgs(source, tag, dir)]);
  if (r.code !== 0) return { error: `cannot fetch ${tag} from ${source}: ${r.err.split('\n').pop()}` };
  const c = git(['rev-parse', '--short', 'HEAD'], dir);
  return { commit: c.code === 0 ? c.out : '?' };
}
