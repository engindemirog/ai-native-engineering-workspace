// Preflight (spec 0022, Requirement 4): git and a POSIX shell before anything is downloaded. The
// scripts are POSIX sh; on Windows the shell is Git for Windows' bash (the extension's lookup).
import { execFileSync } from 'node:child_process';
import { findShell } from '../../extensions/shared/shell.ts';

export interface EnvQuery {
  platform: NodeJS.Platform;
  pathEnv: string;
  shellSetting: string; // ANEW_SHELL
  exists?: (file: string) => boolean;
  hasGit?: () => boolean;
}

export type Preflight = { shell: string } | { error: string };

const gitRuns = (): boolean => {
  try { execFileSync('git', ['--version'], { stdio: 'ignore', windowsHide: true }); return true; } catch { return false; }
};

export function preflight(q: EnvQuery): Preflight {
  const win = q.platform === 'win32';
  if (!(q.hasGit ?? gitRuns)()) {
    return { error: win
      ? 'git not found — install Git for Windows (https://git-scm.com/download/win): it brings git and the POSIX shell ANEW\'s scripts need. Then open a new terminal.'
      : 'git not found — install git (your package manager, or https://git-scm.com/downloads), then run this again.' };
  }
  const shell = findShell({ setting: q.shellSetting, platform: q.platform, pathEnv: q.pathEnv, exists: q.exists });
  if (shell === null) {
    return { error: q.shellSetting.trim()
      ? `ANEW_SHELL names no file: ${q.shellSetting.trim()}`
      : win
        ? 'no POSIX shell found — ANEW\'s scripts run in Git for Windows\' bash: install Git for Windows (https://git-scm.com/download/win), or set ANEW_SHELL to a bash.exe.'
        : 'no sh on PATH — ANEW\'s scripts are POSIX sh: install one, or set ANEW_SHELL.' };
  }
  return { shell };
}

export const fromProcess = (): EnvQuery => ({
  platform: process.platform,
  pathEnv: process.env.PATH ?? process.env.Path ?? '',
  shellSetting: process.env.ANEW_SHELL ?? '',
});
