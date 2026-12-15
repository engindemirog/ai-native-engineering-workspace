import type { Ctx } from './ctx.ts';

// spec 0022: built in plan step 4.
export async function upgrade(_args: string[], c: Ctx): Promise<number> {
  c.io.err('anew: upgrade is not built yet');
  return 1;
}
