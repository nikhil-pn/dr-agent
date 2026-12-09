import { getLicence, makeClient } from '../../api/_lib/dragent';
import { BRAND, SITE_URL } from '@/lib/config';
import { TONES } from '@/lib/badge';

// GET /embed/<name>: iframe alternative to /embed.js. A tiny standalone HTML page with the same pill, no scripts.
//   <iframe src="https://dragent.exprmnts.fun/embed/alice" width="260" height="28" style="border:0" title="Dr. Agent licence"></iframe>
// Framable from anywhere (no X-Frame-Options / frame-ancestors), cached 60 s, never shows a wallet address.
export const dynamic = 'force-dynamic';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const CHECK = (c: string) => `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const CROSS = (c: string) => `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/></svg>`;

function page(inner: string, seconds: number) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(BRAND.name)} licence</title><style>html,body{margin:0;background:transparent}a,span.p{display:inline-flex;align-items:center;gap:5px;padding:2px 10px 2px 7px;border-radius:999px;font:600 13px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;text-decoration:none;white-space:nowrap}svg{flex:none;display:block}</style></head><body>${inner}</body></html>`;
  return new Response(html, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'",
      'cache-control': `public, max-age=${seconds}, s-maxage=${seconds}, stale-while-revalidate=${seconds * 5}`,
    },
  });
}

export async function GET(_: Request, ctx: { params: Promise<{ name: string }> }) {
  const raw = decodeURIComponent((await ctx.params).name);
  const no = TONES.none;
  try {
    const l = await getLicence(makeClient(), raw);
    if (!l.ok) return page(`<span class="p" style="background:${no.bg};color:${no.fg}">${CROSS(no.fg)}Not licensed</span>`, 60);
    const lic = l as { name: string; class: string; current: boolean; page: string; licence: number };
    const t = lic.current ? TONES.current : TONES.expired;
    const title = `${BRAND.name} licence #${lic.licence} for ${lic.name}: Class ${lic.class}, ${lic.current ? 'current' : 'not current'}`;
    const href = `${SITE_URL}/licence/${lic.name.replace(/\.ai$/, '')}`;
    return page(`<a href="${esc(href)}" target="_blank" rel="noopener" title="${esc(title)}" style="background:${t.bg};color:${t.fg}">${lic.current ? CHECK(t.fg) : ''}Licensed driver · Class ${esc(lic.class)}${lic.current ? '' : ' · expired'}</a>`, 60);
  } catch {
    return page(`<span class="p" style="background:${no.bg};color:${no.fg}">Licence unavailable</span>`, 10);
  }
}
