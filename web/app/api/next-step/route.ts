import { makeClient, nextStep } from '../_lib/dragent';
import { handle, json, options } from '../_lib/http';

// GET /api/next-step?address=0x…[&runtime=claude-code&model=…][&word=…][&partner=alice][&sig=0x…&recovery=00]
// The holder's next level and today's drill: calldata, a simulation from their address and the exact
// `baw contract-call preview` command. Read-only: it never signs or sends; the human confirms every preview.
// Never cached: the answer changes with the holder's own last transaction. With 10 s + stale-while-revalidate an agent that
// asked again right after start() could be told to start() again, which throws away the 180 s level-3 challenge.
export const dynamic = 'force-dynamic';

export function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const address = (q.get('address') || '').trim();
  if (!/^0x[0-9a-fA-F]{40}$/.test(address)) {
    return json({ ok: false, reason: 'Pass ?address=0x… (your Agentic Wallet BSC address: baw wallet address --json, binanceChainId 56).', example: '/api/next-step?address=0x…&runtime=claude-code' }, 60, 400);
  }
  const opt = (k: string) => q.get(k)?.trim() || undefined;
  return handle(() => nextStep(makeClient(), address, { runtime: opt('runtime'), model: q.get('model') ?? undefined, word: opt('word'), partner: opt('partner'), sig: opt('sig'), recovery: opt('recovery') }), 0, 200);
}
export const OPTIONS = options;
