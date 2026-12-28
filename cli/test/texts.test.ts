// The template's texts that must agree: /upgrade and /bootstrap in the prompts, the workflow and every
// adapter. This job runs in the template only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { REPO as repo } from './helpers.ts';

const read = (f: string) => fs.readFileSync(path.join(repo, f), 'utf8');

test('AC-3: prompts/upgrade.md, workflows/upgrade.md and every adapter\'s /upgrade agree', () => {
  const prompt = read('prompts/upgrade.md');
  for (const k of ['.git/anew-upgrade/', 'chore/anew-', '"merge"', 'oldest first', 'never a\n   plain copy', '.anew-version', './scripts/doctor', 'Never push or\nmerge']) assert.ok(prompt.includes(k), k);
  // spec 0036: a project has neither ANEW's decisions nor the selftest
  assert.doesNotMatch(prompt + read('workflows/upgrade.md'), /selftest|ANEW-\*/);
  const flow = read('workflows/upgrade.md');
  for (const k of ['prompts/upgrade.md', 'scripts/upgrade', '/upgrade <new tag>', '[GATE: human]', 'never the merge']) assert.ok(flow.includes(k), k);
  for (const f of ['adapters/claude-code/.claude/commands/upgrade.md', 'adapters/github-copilot/prompts/upgrade.prompt.md', 'adapters/cursor/commands/upgrade.md', 'adapters/codex/skills/upgrade/SKILL.md']) {
    const t = read(f);
    assert.ok(t.includes('execute workflows/upgrade.md using the prompt in prompts/upgrade.md'), f);
    assert.ok(t.includes('never push or merge'), f);
  }
  assert.ok(read('adapters/claude-code/.claude/commands/upgrade.md').includes('$ARGUMENTS'));
  assert.ok(read('adapters/codex/skills/upgrade/agents/openai.yaml').includes('allow_implicit_invocation: false'));
});

test('AC-3: prompts/bootstrap.md and every adapter\'s bootstrap command hold the given-answers rule', () => {
  const prompt = fs.readFileSync(path.join(repo, 'prompts', 'bootstrap.md'), 'utf8');
  assert.ok(prompt.includes('ANSWERS GIVEN WITH THE COMMAND'));
  for (const k of ['chat=', 'docs=', 'mode=', 'trivial=']) assert.ok(prompt.includes(k), k);
  assert.ok(prompt.includes('do not ask them again'));
  for (const f of ['adapters/claude-code/.claude/commands/bootstrap.md', 'adapters/github-copilot/prompts/bootstrap.prompt.md', 'adapters/cursor/commands/bootstrap.md', 'adapters/codex/skills/bootstrap/SKILL.md']) {
    const t = fs.readFileSync(path.join(repo, f), 'utf8');
    assert.ok(t.includes('follow prompts/bootstrap.md, "ANSWERS GIVEN WITH THE COMMAND"'), f);
  }
  assert.ok(fs.readFileSync(path.join(repo, 'adapters/claude-code/.claude/commands/bootstrap.md'), 'utf8').includes('$ARGUMENTS'));
});
