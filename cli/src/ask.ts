// Questions on the terminal: a yes/no, and a free answer. Ctrl-C (or the input closing) cancels:
// the question rejects with Cancelled, so the caller's `finally` runs and main exits 130 — a
// readline/promises question pending at close would never settle (review round 1, M-1).
import * as readline from 'node:readline';

export class Cancelled extends Error { constructor() { super('cancelled'); } }

export function question(q: string, input: NodeJS.ReadableStream = process.stdin, output: NodeJS.WritableStream = process.stdout): Promise<string> {
  return new Promise((resolve, reject) => {
    const rl = readline.createInterface({ input, output });
    let done = false;
    rl.on('SIGINT', () => rl.close());
    rl.on('close', () => { if (!done) { done = true; output.write('\n'); reject(new Cancelled()); } });
    rl.question(q, (a) => { done = true; rl.close(); resolve(a.trim()); });
  });
}
export const confirm = async (q: string): Promise<boolean> => /^(y|yes|e|evet)$/i.test(await question(q));
export const choose = (q: string): Promise<string> => question(q);
