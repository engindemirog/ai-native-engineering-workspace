// The agent's next step (spec 0012): the command that takes a row one step further while it waits
// for the agent, and whether the agent's CLI can be started with it (Claude Code; Codex, spec 0016). Read from the row's stage and who
// — never from status's text, which is written for a human (G-1).
import type { Row } from './status.ts';
import { adapter, type Tool } from './setup.ts';

// scripts/status's stage and who for each row that waits for the agent, and its segment.
export const SEGMENTS: { stage: string; who: string; segment: string }[] = [
  { stage: 'PLAN', who: 'Developer', segment: '/plan' },
  { stage: 'BUILD', who: 'Developer', segment: '/build' },
  { stage: 'FIX ROUND', who: 'Developer', segment: '/build' }, // /build runs the fix rounds (G-3)
  { stage: 'REVIEW', who: 'fresh session / read-only reviewer', segment: '/review' },
  { stage: 'VERIFY', who: 'QA', segment: '/verify' },
];

// The command for the row, `/build 0003`; null for the human's, shipped and unclear rows.
export function nextFor(row: Row): string | null {
  const s = SEGMENTS.find((x) => x.stage === row.stage && x.who === row.who);
  return s ? `${s.segment} ${row.spec}` : null;
}

// The agent the command is for, as the Start screen reads it (spec 0011).
export interface Agent {
  agent: Tool;
  claude: boolean; // `claude` was found
  codex?: boolean; // `codex` was found (spec 0016)
  have: Tool[]; // the adapters installed
}

// The agents a session can be opened for with the command: the ones with a CLI (spec 0016).
export const hasCli = (t: Tool) => t === 'claude-code' || t === 'codex';
export const cliFound = (a: Agent) => a.agent === 'claude-code' ? a.claude : a.agent === 'codex' ? a.codex === true : false;

// Start and Continue: 0011's rule for Start, per agent — the picked agent's CLI found and its
// adapter installed.
export function canContinue(a: Agent): boolean {
  return cliFound(a) && a.have.includes(a.agent);
}

// Why the screen offers Copy alone; '' when Continue is offered.
export function copyWhy(a: Agent): string {
  if (canContinue(a)) return '';
  const l = adapter(a.agent).label;
  if (!hasCli(a.agent)) return `Copy the command into ${l}'s chat.`;
  return !cliFound(a) ? `${l} was not found on PATH (or its shim was not understood): copy the command.` : `Continue waits for the ${l} adapter (the Start screen installs it).`;
}

// REVIEW and VERIFY run in a session of their own: the producer never verifies its own work.
export const fresh = (cmd: string) => /^\/(review|verify)( |$)/.test(cmd);
