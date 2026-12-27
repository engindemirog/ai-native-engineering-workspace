// AC-9: one copy of the shared pure code — defined in cli/src/shared/, imported from there.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as path from 'node:path';
import { REPO } from './helpers.ts';

const read = (p: string) => readFileSync(path.join(REPO, p), 'utf8');
const NAMES = ['DEFAULT_REPOSITORY', 'DEFAULT_SOURCE', 'cloneArgs', 'isTag', 'cmpTag', 'tagsFrom', 'offer', 'headings', 'readScript', 'tagFor', 'nearest', 'findShell'];
const defines = (src: string, n: string) => new RegExp(`(?:function|const|let|class)\\s+${n}\\b`).test(src);
// the shared definition's own line (its signature): a copy elsewhere would repeat it; another thing
// with the same name (a local const) does not
const lineOf = (src: string, n: string) => src.split('\n').find((l) => new RegExp(`^export (?:function|const) ${n}\\b`).test(l)) ?? '';

test('each shared name is defined once, in cli/src/shared/', () => {
  const shared = ['cli/src/shared/release.ts', 'cli/src/shared/shell.ts'].map(read).join('\n');
  const cli = readdirSync(path.join(REPO, 'cli/src')).filter((f) => f.endsWith('.ts')).map((f) => read(`cli/src/${f}`)).join('\n');
  for (const n of NAMES) {
    assert.ok(defines(shared, n), `${n} defined in cli/src/shared/`);
    const line = lineOf(shared, n);
    assert.ok(line, `${n}: an exported definition`);
    assert.ok(!cli.includes(line), `${n} not defined again in cli/src/`);
  }
  assert.match(cli, /from '\.\/shared\/release\.ts'/);
});
