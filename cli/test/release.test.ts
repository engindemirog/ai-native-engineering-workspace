// The release code in src/shared/release.ts (specs 0013, 0015, 0022): tags, the offer, the CHANGELOG headings,
// scripts/upgrade's answer, the clone arguments. Moved from the VS Code extension's tests (spec 0035).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cloneArgs, cmpTag, DEFAULT_REPOSITORY, headings, offer, readScript, tagsFrom } from '../src/shared/release.ts';

test('AC-3: the official repository; the clone arguments — the tag only, one commit deep, the target as one argument', () => {
  assert.equal(DEFAULT_REPOSITORY, 'engindemirog/ai-native-engineering-workspace');
  assert.deepEqual(cloneArgs('https://github.com/a/b.git', 'v1.30', 'C:\\Temp\\anew x'), ['clone', '--quiet', '--depth', '1', '--branch', 'v1.30', '--', 'https://github.com/a/b.git', 'C:\\Temp\\anew x']);
});

test('AC-2: the release offered from the base, the LTS line, the base never guessed', () => {
  const tags = tagsFrom('a1\trefs/tags/v1.31\na2\trefs/tags/v1.31^{}\na3\trefs/tags/v1.24.1\na4\trefs/tags/v1.32\na5\trefs/tags/v1.24.2\na6\trefs/tags/v1.30\na7\trefs/tags/v1.9\nx\trefs/tags/nightly\n');
  assert.deepEqual(tags, ['v1.32', 'v1.31', 'v1.30', 'v1.24.2', 'v1.24.1', 'v1.9']);
  assert.ok(cmpTag('v1.10', 'v1.9') > 0 && cmpTag('v1.24.1', 'v1.24') > 0 && cmpTag('v1.31', 'v1.31') === 0);
  assert.deepEqual(offer({ version: 'v1.31', latest: 'v1.32', tags }), { choices: ['v1.32'], why: '', note: '' });
  assert.deepEqual(offer({ version: 'v1.32\r\n', latest: 'v1.32', tags }), { choices: [], why: '', note: '' }); // up to date
  assert.deepEqual(offer({ version: 'v1.30', latest: 'v1.31', tags }).choices, [], 'a latest without scripts/upgrade is not offered');
  // G-3, review round 1 M-1 and L-1: the LTS line has no scripts/upgrade — the latest only as an
  // explicit choice, with a note; never a v1.24.x, tags read or not
  assert.match(offer({ version: 'v1.24', latest: 'v1.32', tags: [] }).note, /LTS line/, 'v1.24 itself (N-7a)');
  for (const t of [tags, []]) {
    const o = offer({ version: 'v1.24.1', latest: 'v1.32', tags: t });
    assert.deepEqual(o.choices, ['v1.32']);
    assert.match(o.note, /LTS line .*no scripts\/upgrade.*by hand/);
  }
  // G-2: missing, not a tag, no such release → why, no choice
  for (const version of ['', 'main', 'v1.29']) {
    const o = offer({ version, latest: 'v1.32', tags });
    assert.deepEqual(o.choices, []);
    assert.ok(o.why.includes('.anew-version'), version);
  }
  assert.deepEqual(offer({ version: 'v1.29', latest: 'v1.32', tags: [] }).choices, ['v1.32']); // tags unknown: the clone refuses later
  // A-2: the headings between, oldest first
  const log = '# Changelog\n\n## How to upgrade\n\n## v1.32 — Upgrade on the screen\n\n## v1.31 — Bootstrap on the screen\n\n## v1.30 — Adopt\n\n### Upgrading\n';
  assert.deepEqual(headings(log, 'v1.30', 'v1.32'), ['v1.31 — Bootstrap on the screen', 'v1.32 — Upgrade on the screen']);
  assert.deepEqual(headings(log, 'v1.31', 'v1.31'), []);
});

test("the script's answer reads as it is", () => {
  const s = readScript(0, "replaced scripts/doctor\nadded    workflows/x.md\nkept     docs/a.md (the project's change; v1.32 left it as v1.31 had it)\nmerge    docs/domain.md (changed by the project and by v1.32)\nmerge    AGENTS.md (changed by the project and by v1.32)\nUpgrade v1.31 → v1.32 in /p: 1 replaced, 1 added, 0 removed, 1 kept, 2 to merge.\n");
  assert.deepEqual([s.replaced, s.added, s.removed, s.kept], [1, 1, 0, 1]);
  assert.deepEqual(s.merge, ['docs/domain.md', 'AGENTS.md']);
  assert.deepEqual(readScript(0, 'merge    docs/a (b).md (changed by the project and by v1.32)\n').merge, ['docs/a (b).md'], 'L-5');
  const sk = readScript(0, 'skipped  .cursor/ (no ANEW cursor adapter found there: if it is installed, upgrade it by hand)\nUpgrade v1.31 → v1.32 in /p: 0 replaced, 0 added, 0 removed, 0 kept, 0 to merge.\n');
  assert.deepEqual(sk.skipped, ['.cursor/ (no ANEW cursor adapter found there: if it is installed, upgrade it by hand)']);
  assert.match(s.summary, /^Upgrade v1.31 → v1.32/);
});
