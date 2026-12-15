// The ANEW project a command stands in (plan 0022, A-1): the nearest folder up holding AGENTS.md
// and .anew-version — one rule for upgrade and pass-through; never a folder above it.
import { existsSync } from 'node:fs';
import * as path from 'node:path';

export function anewRoot(start: string, exists: (f: string) => boolean = existsSync): string | null {
  let d = path.resolve(start);
  for (;;) {
    if (exists(path.join(d, 'AGENTS.md')) && exists(path.join(d, '.anew-version'))) return d;
    const up = path.dirname(d);
    if (up === d) return null;
    d = up;
  }
}
