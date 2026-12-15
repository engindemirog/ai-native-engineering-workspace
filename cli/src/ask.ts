// Questions on the terminal: a yes/no, and a free answer.
import * as readline from 'node:readline/promises';

async function question(q: string): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try { return (await rl.question(q)).trim(); } finally { rl.close(); }
}
export const confirm = async (q: string): Promise<boolean> => /^(y|yes|e|evet)$/i.test(await question(q));
export const choose = (q: string): Promise<string> => question(q);
