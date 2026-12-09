import { getLicence, makeClient } from '../../_lib/dragent';
import { handle, options } from '../../_lib/http';

// GET /api/licence/<name>: one licence by Agent ID name ("alice" or "alice.ai"). Returns no wallet address.
export const dynamic = 'force-dynamic';

export async function GET(_: Request, ctx: { params: Promise<{ handle: string }> }) {
  const { handle: name } = await ctx.params;
  return handle(() => getLicence(makeClient(), decodeURIComponent(name)));
}
export const OPTIONS = options;
