// ANEW releases (specs 0013, 0015, 0022): tags, the version offer, the CHANGELOG headings,
// scripts/upgrade's answer and the clone arguments. Pure — shared by the VS Code extension and
// the create-anew CLI; nothing here touches the network or the disk.

export const DEFAULT_REPOSITORY = 'engindemirog/ai-native-engineering-workspace';
// The official template as a git URL: the CLI's default source (spec 0022, G-4: git, no host API).
export const DEFAULT_SOURCE = `https://github.com/${DEFAULT_REPOSITORY}.git`;

// git's arguments for the release: one commit deep, the tag only.
export function cloneArgs(url: string, tag: string, dir: string): string[] {
  return ['clone', '--quiet', '--depth', '1', '--branch', tag, '--', url, dir];
}

export const DIR = 'anew-upgrade'; // under the git directory: never committed (G-5)
export const branchFor = (tag: string) => `chore/anew-${tag}`;
export const LTS = 'v1.24.'; // the LTS line: it has no scripts/upgrade (review round 1, M-1)
export const FIRST = 'v1.32'; // the first release with scripts/upgrade

export const isTag = (s: string) => /^v\d+(\.\d+){1,2}$/.test(s);
const parts = (t: string) => t.slice(1).split('.').map(Number);
export function cmpTag(a: string, b: string): number {
  const x = parts(a), y = parts(b);
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
  return 0;
}

// `git ls-remote --tags <url>`: the release tags, newest first.
export function tagsFrom(lsRemote: string): string[] {
  const t = lsRemote.replace(/\r/g, '').split('\n').map((l) => /\trefs\/tags\/(v[^\s^]+)$/.exec(l)?.[1] ?? '').filter(isTag);
  return [...new Set(t)].sort((a, b) => cmpTag(b, a));
}

export interface Offer { choices: string[]; why: string; note: string }

// What to offer from the project's base (G-2, G-3): the releases to move to, the recommended one
// first, or why nothing can be offered. No choices and no why: up to date. On the LTS line, which
// has no scripts/upgrade, the latest only as an explicit choice, with a note (M-1, L-1).
export function offer(o: { version: string; latest: string; tags: string[] }): Offer {
  const v = o.version.trim();
  if (!v) return { note: '', choices: [], why: '.anew-version is missing: write the ANEW version this project is based on (e.g. v1.31) — doctor warns about it too. Nothing is guessed.' };
  if (!isTag(v)) return { note: '', choices: [], why: `.anew-version says “${v}”, not a release tag (e.g. v1.31): write the version this project is based on.` };
  if (o.tags.length && !o.tags.includes(v)) return { note: '', choices: [], why: `no release ${v} in the template repository: the base cannot be fetched. Write the version this project is based on into .anew-version.` };
  const latest = isTag(o.latest) && cmpTag(o.latest, v) > 0 && cmpTag(o.latest, FIRST) >= 0 ? [o.latest] : [];
  if (v === LTS.slice(0, -1) || v.startsWith(LTS)) { // v1.24 itself too (N-7a)
    return latest.length ? { choices: latest, why: '', note: `This project is on the LTS line (${LTS}x), which has no scripts/upgrade: upgrade within the line by hand (CHANGELOG, "How to upgrade"). ${latest[0]} leaves the line — pick it only if you mean to.` } : { choices: [], why: '', note: '' };
  }
  return { choices: latest, why: '', note: '' };
}

// The CHANGELOG headings above the base, up to the new tag, oldest first (A-2: once it is fetched).
export function headings(changelog: string, base: string, to: string): string[] {
  return changelog.replace(/\r/g, '').split('\n')
    .map((l) => /^## (v\d+(?:\.\d+){1,2})\b.*$/.exec(l))
    .filter((m): m is RegExpExecArray => m !== null && cmpTag(m[1], base) > 0 && cmpTag(m[1], to) <= 0)
    .map((m) => m[0].slice(3))
    .reverse();
}

// scripts/upgrade's answer: the counts, the files to merge, its summary line.
export interface Script { code: number; replaced: number; added: number; removed: number; kept: number; merge: string[]; skipped: string[]; summary: string; out: string }
export function readScript(code: number, out: string): Script {
  const lines = out.replace(/\r/g, '').split('\n');
  const n = (w: string) => lines.filter((l) => l.startsWith(`${w} `)).length;
  return {
    code, replaced: n('replaced'), added: n('added'), removed: n('removed'), kept: n('kept'),
    merge: lines.filter((l) => l.startsWith('merge ')).map((l) => l.replace(/^merge\s+/, '').replace(/ \(changed by the project and by [^)]*\)$/, '')), // L-5
    skipped: lines.filter((l) => l.startsWith('skipped ')).map((l) => l.replace(/^skipped\s+/, '')), // VERIFY Low-1
    summary: lines.find((l) => l.startsWith('Upgrade ')) ?? '', out,
  };
}

// The tag of an npm version (spec 0022): `X.Y.Z` → `vX.Y.Z`, or `vX.Y` when Z is 0 and only the
// short form exists (ANEW has both: v1.35, v2.0.0). Without the list of tags: `vX.Y.Z`.
export function tagFor(version: string, tags: string[] = []): string {
  const v = version.trim().replace(/^v/, '');
  const full = `v${v}`;
  if (!tags.length || tags.includes(full)) return full;
  const short = full.replace(/^(v\d+\.\d+)\.0$/, '$1');
  return tags.includes(short) ? short : full;
}

// The tags closest to a wanted one (by version distance), at most n, newest first: named when the
// wanted tag does not exist.
export function nearest(tag: string, tags: string[], n = 3): string[] {
  if (!isTag(tag)) return tags.slice(0, n);
  const w = parts(tag);
  const dist = (t: string) => { const p = parts(t); return Math.abs((p[0] - w[0]) * 1e6 + ((p[1] ?? 0) - (w[1] ?? 0)) * 1e3 + ((p[2] ?? 0) - (w[2] ?? 0))); };
  return [...tags].filter(isTag).sort((a, b) => dist(a) - dist(b) || cmpTag(b, a)).slice(0, n).sort((a, b) => cmpTag(b, a));
}
