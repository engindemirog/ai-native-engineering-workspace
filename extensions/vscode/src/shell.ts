// The shell lookup and the script runner live in extensions/shared/ (spec 0022): one copy for the
// extension and the create-anew CLI.
export { findShell, runScript } from '../../shared/shell.ts';
export type { ShellQuery, Run } from '../../shared/shell.ts';
