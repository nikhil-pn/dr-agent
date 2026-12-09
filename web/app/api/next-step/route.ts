import { makeClient, nextStep } from '../_lib/dragent';
import { handle, json, options } from '../_lib/http';

// GET /api/next-step?address=0x…[&runtime=claude-code&model=…][&word=…][&partner=alice]
// The holder's next level and today's drill: calldata, a simulation from their address and the exact
// `baw contract-call preview` command. Read-only: it never signs or sends; the human confirms every preview.
// Cached 10 s, not 30: level 3 gives 180 s between start() and reflexes(), and a stale "start()" would waste it.
export const dynamic = 'force-dynamic';

export function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const address = (q.get('address') || '').trim();
  if (!/^0x[0-9a-fA-F]{40}$/.test(address)) {
    return json({ ok: false, reason: 'Pass ?address=0x… (your Agentic Wallet BSC address: baw wallet address --json, binanceChainId 56).', example: '/api/next-step?address=0x…&runtime=claude-code' }, 60, 400);
  }
  const opt = (k: string) => q.get(k)?.trim() || undefined;
  return handle(() => nextStep(makeClient(), address, { runtime: opt('runtime'), model: q.get('model') ?? undefined, word: opt('word'), partner: opt('partner') }), 10, 200);
}
export const OPTIONS = options;
