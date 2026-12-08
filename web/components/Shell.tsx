import Link from "next/link";
import { BRAND, CONTRACT_URL, IS_LIVE, REPO_URL } from "@/lib/config";
import { getLang, DICTS } from "@/lib/i18n";
import { LangToggle, NavLinks } from "./Client";

export async function Nav() {
  const lang = await getLang();
  const t = DICTS[lang];
  const items = [
    { href: "/test", label: t.nav_test },
    { href: "/leaderboard", label: t.nav_board },
    { href: "/convoy", label: t.nav_convoy },
    { href: "/for-dapps", label: t.nav_dapps },
    { href: "/about", label: t.nav_about },
  ];
  return (
    <header className="nav">
      <div className="wrap">
        <div className="nav-top">
          <Link href="/" className="brand" aria-label={`${BRAND.name} home`}>
            <span className="plate" aria-hidden>L</span> {BRAND.name}
          </Link>
          <NavLinks className="nav-links" items={items} />
          <div className="nav-right">
            <LangToggle lang={lang} />
          </div>
        </div>
        <NavLinks className="nav-scroll" items={items} />
      </div>
    </header>
  );
}

export async function Footer() {
  const lang = await getLang();
  const t = DICTS[lang];
  return (
    <footer>
      <div className="wrap foot">
        <div>
          <p style={{ color: "var(--ink)", fontWeight: 650, marginBottom: 6 }}>
            <span className="plate" aria-hidden style={{ width: 22, height: 22, fontSize: 14, marginRight: 8, verticalAlign: "-4px" }}>L</span>
            {BRAND.name}
          </p>
          <p>{t.footer}</p>
          <p className="tiny">{t.footer_built}</p>
        </div>
        <nav aria-label="Footer">
          <Link href="/test">{t.nav_test}</Link>
          <Link href="/leaderboard">{t.nav_board}</Link>
          <Link href="/convoy">{t.nav_convoy}</Link>
          <Link href="/for-dapps">{t.nav_dapps}</Link>
          <Link href="/about">{t.nav_about}</Link>
          <a href={REPO_URL} rel="noopener">GitHub</a>
          {IS_LIVE && <a href={`${CONTRACT_URL}#code`} rel="noopener">BscScan</a>}
        </nav>
      </div>
    </footer>
  );
}
