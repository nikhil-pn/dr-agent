import { getLicence, getStats, makeClient } from '../../api/_lib/dragent';
import { BRAND } from '@/lib/config';
import { badgeSvg, SVG_HEADERS, TONES } from '@/lib/badge';

// GET /badge/<name>.svg (or /badge/<name>): live licence badge for an Agent ID name. /badge/stats.svg: licensed drivers.
// Shields-style SVG, CORS open, cached 60 s. Never shows a wallet address (the licence view carries none).
export const dynamic = 'force-dynamic';

const svg = (body: string, seconds = 60) => new Response(body, { headers: SVG_HEADERS(seconds) });

export async function GET(_: Request, ctx: { params: Promise<{ name: string }> }) {
  const raw = decodeURIComponent((await ctx.params).name).trim().toLowerCase().replace(/\.svg$/, '');
  const client = makeClient();
  try {
    if (raw === 'stats') {
      const s = await getStats(client);
      return svg(badgeSvg(BRAND.name, `${s.drivers} licensed driver${s.drivers === 1 ? '' : 's'}`, TONES.info));
    }
    const label = `${BRAND.name} licence`;
    const l = await getLicence(client, raw);
    if (!l.ok) {
      const shown = 'name' in l && l.name ? `${l.name} · not licensed` : 'not licensed';
      return svg(badgeSvg(label, shown, TONES.none));
    }
    const lic = l as { name: string; class: string; current: boolean };
    return svg(badgeSvg(label, `${lic.name} · Class ${lic.class} · ${lic.current ? 'current' : 'expired'}`,
      lic.current ? TONES.current : TONES.expired));
  } catch {
    return svg(badgeSvg(BRAND.name, 'chain unavailable', TONES.none), 10);
  }
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, OPTIONS', 'access-control-max-age': '86400' } });
}
