// Starting a piece of work (mockup "Yeni iş başlat"): the kind, a description, and the command it
// builds for the agent. The screen writes no file and never drives the agent: it opens a fresh
// session with the command, or hands the command over to copy (spec 0010, G-2).
import * as path from 'node:path';
import { esc, page } from './screens.ts';
import { ADAPTERS, adapter, forAgent, type Tool } from './setup.ts';
import { cliFound, hasCli } from './next.ts';
import * as boot from './bootstrap.ts';
import * as up from './upgrade.ts';

export type Kind = 'feature' | 'change' | 'fix' | 'refactor';
export type Mode = 'lite' | 'strict' | 'unset';

export const KINDS: { id: Kind; label: string; hint: string; cmd: string }[] = [
  { id: 'feature', label: 'New feature', hint: 'A new behaviour: spec → plan → build → review → verify → ship.', cmd: '/new-feature' },
  { id: 'change', label: 'Change', hint: 'Changes a behaviour that shipped; triaged first, then its lane.', cmd: '/change' },
  { id: 'fix', label: 'Bug fix', hint: 'A test that reproduces the bug first, then the fix.', cmd: '/fix-bug' },
  { id: 'refactor', label: 'Refactor', hint: 'Structure changes, behaviour provably the same.', cmd: '/refactor' },
];

const PROMPT: Record<Kind, string> = {
  feature: 'What should it do, for whom, and why?',
  change: 'What should change, and the work item key',
  fix: 'What is broken: expected vs actual',
  refactor: 'What to refactor, and why',
};

// AGENTS.md's `**Mode: lite**` line (bootstrap writes it).
export function mode(agents: string): Mode {
  const m = /\*\*Mode:\s*(lite|strict|unset)\*\*/i.exec(agents);
  return m ? (m[1].toLowerCase() as Mode) : 'unset';
}

// The agent command: the kind's command and the description on one line, in the form the agent
// runs it (Codex: `$new-feature`, spec 0011 G-3). In strict mode a new feature starts with its
// first segment, /analyze (the chainer refuses there). null until there is a description.
export function command(kind: Kind, description: string, m: Mode, agent: Tool = 'claude-code'): string | null {
  const d = description.replace(/\s+/g, ' ').trim();
  if (d === '') return null;
  const k = KINDS.find((x) => x.id === kind) ?? KINDS[0];
  return forAgent(`${kind === 'feature' && m === 'strict' ? '/analyze' : k.cmd} ${d}`, agent);
}

// Before bootstrap the one piece of work is setting the project up (spec 0011, R4).
export const bootstrap = (agent: Tool) => forAgent('/bootstrap', agent);

// The number the agent will most likely give the spec: the highest in specs/active, specs/done
// and specs/plans, plus one. Information only — the agent assigns it.
export function nextNumber(names: string[]): string {
  const n = names.map((f) => /^(\d{4})-/.exec(f)?.[1]).filter((x): x is string => !!x).map(Number);
  return String((n.length ? Math.max(...n) : 0) + 1).padStart(4, '0');
}

// The claude executable on PATH, as a program a terminal can start with arguments (no shell
// string, so a description needs no quoting). Windows: claude.exe, or the exe an npm shim
// (claude.cmd) points at. null when there is none: the screen then offers Copy only.
// How an agent's CLI is run: the program and the arguments before the command (spec 0016, G-1).
export interface Launch { exe: string; args: string[] }

// An agent's CLI (`claude`, `codex`) as a program: on PATH, or what the npm shim runs — an exe as
// it is, a script with the shim's node.exe beside it, else node.exe on PATH. Never through
// cmd.exe, which would read the human's description as its own (`&`, `|`, `%`); a shim not
// understood is not found.
export function findCli(name: string, o: { platform: string; pathEnv: string; exists: (p: string) => boolean; read: (p: string) => string }): Launch | null {
  const sep = o.platform === 'win32' ? ';' : ':';
  const join = o.platform === 'win32' ? path.win32.join : path.posix.join;
  const dirs = o.pathEnv.split(sep).filter(Boolean);
  for (const dir of dirs) {
    if (o.platform !== 'win32') {
      const p = join(dir, name);
      if (o.exists(p)) return { exe: p, args: [] };
      continue;
    }
    const exe = join(dir, `${name}.exe`);
    if (o.exists(exe)) return { exe, args: [] };
    const cmd = join(dir, `${name}.cmd`);
    if (!o.exists(cmd)) continue;
    const targets = [...o.read(cmd).matchAll(/"%dp0%\\?([^"]+\.(?:exe|js))"/gi)].map((m) => m[1]).filter((t) => !/(^|\\)node\.exe$/i.test(t));
    const target = targets.length === 1 ? join(dir, targets[0]) : '';
    if (!target || !o.exists(target)) continue;
    if (/\.exe$/i.test(target)) return { exe: target, args: [] };
    const node = [dir, ...dirs].map((d) => join(d, 'node.exe')).find((p) => o.exists(p));
    if (node) return { exe: node, args: [target] };
  }
  return null;
}

// The terminal's command line: the program, its arguments, the command as one argument — no shell
// between, so the command reaches the agent unchanged (spec 0016, AC-3).
export const session = (l: Launch, cmd: string) => ({ shellPath: l.exe, shellArgs: [...l.args, cmd] });

const EMPTY = '— write what you want first —';

export interface StartView {
  kind: Kind;
  description: string;
  mode: Mode;
  number: string;
  claude: boolean; // claude was found on PATH
  codex?: boolean; // codex was found on PATH (spec 0016)
  started: string | null; // the command a session was opened with
  agent: Tool; // the agent the command is built for (the human's pick)
  have: Tool[]; // installed adapters
  installable: Tool[]; // adapters scripts/init can install here
  why: Partial<Record<Tool, string>>; // why Install is not offered (setup.whyNot)
  bootstrapped: boolean;
  shell: boolean;
  installing: Tool | null;
  installed: { tool: Tool; written: boolean; code: number; text: string } | null; // init's answer
  boot?: boot.BootView | null; // bootstrap on the screen (spec 0014); without it, 0011's card
  upgrade?: up.View | null; // ANEW upgraded on the screen (spec 0015), in a bootstrapped project
  nonce: string;
  cspSource: string;
}

// The agent card: each adapter installed or not, the pick, Install for a missing one (spec 0011).
function agents(v: StartView): string {
  const rows = ADAPTERS.map((a) => {
    const on = v.have.includes(a.id);
    const state = on ? '<span class="ok">✓ installed</span>' : '<span class="missing">not installed</span>';
    const install = on ? ''
      : !v.installable.includes(a.id) ? `<span class="muted small">${esc(v.why[a.id] || 'not installable here')}: run ./scripts/init from a template copy</span>`
      : `<button id="install-${a.id}" class="secondary small"${!v.shell || v.installing ? ' disabled' : ''}>${v.installing === a.id ? 'Installing…' : 'Install'}</button>`;
    return `<li class="agent"><button id="agent-${a.id}" class="secondary small" data-keep="1" aria-pressed="${a.id === v.agent}"${v.installing ? ' disabled' : ''}>${esc(a.label)}</button>${state}${install}</li>`;
  }).join('');
  const picked = adapter(v.agent);
  const warn = v.have.includes(v.agent) ? '' : `<p class="missing small" role="note">${esc(picked.label)} is not installed here: it does not know the ANEW commands until it is.</p>`;
  const r = v.installed;
  const answer = r ? `<div class="result ${r.written ? 'ok' : 'refused'}" role="${r.written ? 'status' : 'alert'}"><strong>${r.written
    ? `✓ ${esc(adapter(r.tool).label)} installed — the files are new and not committed; the commit is yours.`
    : `scripts/init exited ${r.code} — see its output.`}</strong><pre class="out">${esc(r.text)}</pre></div>` : '';
  return `<section class="card" aria-label="Your agent"><span class="label">Your agent</span>
<ul class="agents">${rows}</ul>
${warn}
<p class="foot">Install runs <code>./scripts/init &lt;tool&gt;</code>; files that exist are kept. To refresh an installed adapter, run <code>./scripts/init --force &lt;tool&gt;</code> in a terminal — it overwrites files you customized. Any other tool: paste AGENTS.md at the start of a session (<button id="generic" class="link" data-keep="1">adapters/generic/README.md</button>).</p>
${v.shell ? '' : '<p class="hint" role="status">No POSIX shell found: set anew.shell. Nothing can be installed.</p>'}
${answer}
</section>`;
}

export function html(v: StartView): string {
  const setup = !v.bootstrapped;
  // bootstrap's command, or none while its output waits on chore/bootstrap or is merged unpulled
  const offer = setup && v.boot ? boot.offered(v.boot) : null;
  const cmd = setup ? (offer ? offer.cmd : bootstrap(v.agent)) : command(v.kind, v.description, v.mode, v.agent);
  const base = setup ? '' : (command(v.kind, 'x', v.mode, v.agent) as string).slice(0, -2);
  const kinds = KINDS.map((k) => `<button id="kind-${k.id}" class="kind" aria-pressed="${k.id === v.kind}" data-keep="1">
  <strong>${esc(k.label)}</strong><span>${esc(k.hint)}</span><code>${esc(forAgent(k.id === 'feature' && v.mode === 'strict' ? '/analyze' : k.cmd, v.agent))}</code>
</button>`).join('\n');
  const modeLine = v.mode === 'strict' ? 'Mode: strict — one segment per role; it stops at its handoff'
    : v.mode === 'lite' ? 'Mode: lite — it stops at every gate' : 'Mode: unset — bootstrap sets it';
  // Start in the picked agent's CLI when it is found (Claude Code; Codex, spec 0016)
  const label = adapter(v.agent).label;
  const canStart = cliFound({ agent: v.agent, claude: v.claude, codex: v.codex, have: v.have });
  // a session whose agent lacks the adapter does not know the command: Start waits for Install (L-1)
  const ready = v.have.includes(v.agent);
  const start = canStart ? `<button id="start" class="primary"${canStart && (!ready || v.installing !== null) ? ' data-hold="1"' : ''}${cmd && ready && !v.installing ? '' : ' disabled'}>Start in ${esc(label)}</button>` : '';
  const foot = canStart ? 'Copilot, Cursor: pick it above, then copy the command into its chat.'
    : hasCli(v.agent) ? `${label} was not found on PATH: copy the command into your agent's chat.`
    : `Copy the command into ${label}'s chat.`;
  // the bootstrap section: in place of 0011's card, and above the kinds until chore/bootstrap is merged
  const bootHtml = v.boot ? boot.section(v.boot) : '';
  const work = setup && v.boot ? bootHtml : setup
    ? `<section class="card" aria-label="Set up the project"><span class="label">Set up the project</span>
<p class="prose"><strong>The project is not set up yet</strong> (AGENTS.md is not configured, or names no mode). Bootstrap is the first work: the agent reads the project, asks what it cannot see, and writes AGENTS.md, the docs and <code>scripts/check.conf</code>, stopping for your approval. The kinds of work appear once it has set the mode.</p></section>`
    : `${v.upgrade ? up.section(v.upgrade) : ''}${bootHtml}<section aria-label="Kind"><span class="label">Kind of work</span><div class="kinds">${kinds}</div></section>
<label class="field"><span class="label">What do you want?</span>
<textarea name="description" placeholder="${esc(PROMPT[v.kind])}">${esc(v.description)}</textarea></label>
<p class="foot">You need not write the acceptance criteria: the agent proposes them in the spec draft, and you approve it. Its number will most likely be ${esc(v.number)}; the agent assigns it.</p>`;
  const script = setup ? '' : `<script nonce="${v.nonce}">
// the preview follows the typing; the extension builds the command again from the text it receives
const ta = document.querySelector('textarea[name=description]');
const pre = document.getElementById('preview');
const live = ['start', 'copy'].map((id) => document.getElementById(id)).filter((b) => b && !b.dataset.hold);
ta.addEventListener('input', () => {
  const d = ta.value.replace(/\\s+/g, ' ').trim();
  pre.textContent = d ? pre.dataset.cmd + ' ' + d : ${JSON.stringify(EMPTY)};
  for (const b of live) b.disabled = !d;
});
</script>`;
  return page({ title: 'ANEW · new work', nonce: v.nonce, cspSource: v.cspSource }, `
<header>
  <span class="path">ANEW · new work</span>
  <h1>${setup ? 'Set up the project' : 'Start new work'}</h1>
</header>
<p class="muted">This screen does not run the agent: it describes the work, builds the command and opens a fresh session with it.</p>
${agents(v)}
${work}
<div class="decide">
  <span class="label">Goes to the agent</span>
  <pre id="preview" class="out" aria-live="polite" data-cmd="${esc(base)}">${cmd ? esc(cmd) : offer?.instead ? esc(offer.instead) : EMPTY}</pre>
  <ul class="facts"><li>A new session — no context carried over</li><li>${esc(modeLine)}</li><li>${setup ? 'It stops for your approval of what bootstrap writes' : 'First stop: the spec approval is yours'}</li></ul>
  <div class="row">${start}<button id="copy" class="secondary" data-keep="1"${v.installing ? ' data-hold="1"' : ''}${cmd && !v.installing ? '' : ' disabled'}>Copy command</button></div>
  <p class="foot">${esc(canStart && !ready ? `Start waits for the ${label} adapter: install it above, or copy the command.` : foot)}</p>
</div>
${v.started ? `<div class="result ok" role="status"><strong>✓ A session opened in a new terminal with the command.</strong><p class="prose">${setup ? 'When bootstrap has set the mode, the kinds of work appear here.' : 'When the spec draft is written, it appears under “Your turn” in the sidebar.'}</p></div>` : ''}
${script}
<style nonce="${v.nonce}">
.kinds { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; }
.kind { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; text-align: left; padding: 12px 14px; min-height: 0; background: var(--card); color: var(--fg); border: 1px solid var(--line); font-weight: 400; }
.kind span { font-size: 12.5px; color: var(--muted); }
.kind[aria-pressed="true"] span, .kind[aria-pressed="true"] code { color: inherit; }
.field { display: flex; flex-direction: column; gap: 8px; }
.facts { font-size: 12.5px; color: var(--muted); }
.agents { gap: 8px; }
.agent { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.agent > button:first-child { min-width: 150px; }
.small { font-size: 12.5px; }
button.small { min-height: 30px; padding: 0 10px; }
button.link { min-height: 0; padding: 0; border: 0; background: none; color: var(--vscode-textLink-foreground); font-weight: 400; text-decoration: underline; }
${boot.CSS}
${up.CSS}
</style>`);
}
