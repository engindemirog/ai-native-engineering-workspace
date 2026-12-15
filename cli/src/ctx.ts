import type { Io } from './anew.ts';
// What init and upgrade get from the entry: output, where they run, the shell found, the CLI's version.
export interface Ctx { io: Io; cwd: string; shell: string; version: string; ask?: (q: string) => Promise<boolean>; choose?: (q: string) => Promise<string>; tty?: boolean }
