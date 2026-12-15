import type { Ctx } from './ctx.ts';

// spec 0022: built in plan step 3.
export async function init(_args: string[], c: Ctx): Promise<number> {
  c.io.err('anew: init is not built yet');
  return 1;
}
