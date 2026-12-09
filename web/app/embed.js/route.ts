import { BRAND, SITE_URL } from '@/lib/config';
import { TONES } from '@/lib/badge';

// GET /embed.js: the drop-in verify widget. Generated from the brand + THEME so a palette switch carries over.
//   <span data-dragent="alice"></span><script src="https://dragent.exprmnts.fun/embed.js" async></script>
// Dependency-free. Reads /api/licence/<name> (never returns a wallet address) and renders a small pill linking to the
// licence page. Text goes in with textContent only. Call window.drAgentScan() after adding new spans.
export const dynamic = 'force-static';

const js = `/* ${BRAND.name} verify widget · ${SITE_URL} */
(function () {
  var s = document.currentScript, base = ${JSON.stringify(SITE_URL)};
  try { if (s && s.src) base = new URL(s.src).origin; } catch (e) {}
  var T = ${JSON.stringify({ ok: TONES.current, old: TONES.expired, no: TONES.none })};
  var NS = "http://www.w3.org/2000/svg";
  function icon(kind, color) {
    var v = document.createElementNS(NS, "svg");
    v.setAttribute("viewBox", "0 0 16 16"); v.setAttribute("width", "14"); v.setAttribute("height", "14"); v.setAttribute("aria-hidden", "true");
    v.style.cssText = "flex:none;display:block";
    var p = document.createElementNS(NS, "path");
    p.setAttribute("d", kind === "ok" ? "M3.5 8.5l3 3 6-7" : "M4.5 4.5l7 7M11.5 4.5l-7 7");
    p.setAttribute("fill", "none"); p.setAttribute("stroke", color); p.setAttribute("stroke-width", "2.4");
    p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round");
    v.appendChild(p); return v;
  }
  function pill(el, tone, kind, text, title, href) {
    var a = document.createElement(href ? "a" : "span");
    if (href) { a.href = href; a.target = "_blank"; a.rel = "noopener"; }
    a.title = title;
    a.style.cssText = "display:inline-flex;align-items:center;gap:5px;padding:2px 10px 2px 7px;border-radius:999px;" +
      "font:600 13px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;text-decoration:none;white-space:nowrap;vertical-align:middle;" +
      "background:" + tone.bg + ";color:" + tone.fg;
    if (kind) a.appendChild(icon(kind, tone.fg));
    var t = document.createElement("span"); t.textContent = text; a.appendChild(t);
    el.textContent = ""; el.appendChild(a);
  }
  function one(el) {
    if (el.getAttribute("data-dragent-done")) return;
    el.setAttribute("data-dragent-done", "1");
    var name = String(el.getAttribute("data-dragent") || "").trim().toLowerCase().replace(/\\.ai$/, "");
    if (!/^[a-z0-9]{1,32}$/.test(name)) return pill(el, T.no, "no", "Not licensed", "Not an Agent ID name");
    fetch(base + "/api/licence/" + name).then(function (r) {
      if (r.status >= 500) throw new Error("chain");
      return r.json();
    }).then(function (d) {
      var href = base + "/licence/" + name;
      if (!d || !d.ok) return pill(el, T.no, "no", "Not licensed", name + ".ai holds no ${BRAND.name} licence");
      var cur = !!d.current;
      pill(el, cur ? T.ok : T.old, cur ? "ok" : null,
        "Licensed driver \\u00b7 Class " + d["class"] + (cur ? "" : " \\u00b7 expired"),
        "${BRAND.name} licence #" + d.licence + " for " + d.name + ": Class " + d["class"] + ", levels " + (d.levelsPassed || []).join(",") +
          ", " + d.strikes + " strike(s), " + (cur ? "current until " + d.currentUntil : "not current"), href);
    })["catch"](function () {
      el.removeAttribute("data-dragent-done");
      pill(el, T.no, null, "Licence unavailable", "Could not read BNB Chain. Try again shortly.");
    });
  }
  function scan() { var l = document.querySelectorAll("[data-dragent]"); for (var i = 0; i < l.length; i++) one(l[i]); }
  window.drAgentScan = scan;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scan); else scan();
})();
`;

export function GET() {
  return new Response(js, {
    headers: {
      'content-type': 'text/javascript; charset=utf-8',
      'access-control-allow-origin': '*',
      'cache-control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
