// Shared response helpers for the read-only JSON API: open CORS, short CDN cache, errors as JSON.

export const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, OPTIONS',
  'access-control-allow-headers': 'content-type',
};

/** JSON with open CORS, cached at the edge for `seconds` (stale copies served for a while if the chain read fails); 0 = never cached. */
export function json(body: unknown, seconds = 30, status = 200) {
  return Response.json(body, {
    status,
    headers: {
      ...CORS,
      'cache-control': seconds > 0 ? `public, max-age=${seconds}, s-maxage=${seconds}, stale-while-revalidate=${seconds * 4}` : 'no-store',
    },
  });
}

/** Runs a chain read; `{ ok: false }` answers get `badStatus`, a node failure becomes a 503 JSON body (never an HTML page). */
export async function handle(fn: () => Promise<unknown>, seconds = 30, badStatus = 404) {
  try {
    const body = await fn();
    const bad = body && typeof body === 'object' && (body as { ok?: boolean }).ok === false;
    return json(body, bad ? Math.min(10, seconds) : seconds, bad ? badStatus : 200);
  } catch (e) {
    const msg = String((e as { shortMessage?: string })?.shortMessage || (e as Error)?.message || e).split('\n')[0].slice(0, 200);
    return Response.json({ ok: false, error: 'ChainReadFailed', reason: `Could not read BNB Chain: ${msg}. Try again shortly.` }, { status: 503, headers: { ...CORS, 'cache-control': 'no-store' } });
  }
}

export function options() {
  return new Response(null, { status: 204, headers: { ...CORS, 'access-control-max-age': '86400' } });
}
