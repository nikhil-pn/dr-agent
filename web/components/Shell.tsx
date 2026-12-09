import Link from "next/link";
import { BRAND, CONTRACT_URL, IS_LIVE, REPO_URL } from "@/lib/config";
import { getLang, DICTS, brandFor } from "@/lib/i18n";
import { LangSwitch, MenuSheet, NavLinks } from "./Client";
import { Icon } from "./Icons";
import { Sticker } from "./stickers";

export async function Nav() {
  const lang = await getLang();
  const t = DICTS[lang];
  const items = [
    { href: "/test", label: t.nav_test, icon: <Sticker name="lplate" size={38} tilt={-6} /> },
    { href: "/simulator", label: t.nav_sim, icon: <Sticker name="speedo" size={38} tilt={4} /> },
    { href: "/leaderboard", label: t.nav_board, icon: <Sticker name="trophy" size={38} tilt={5} /> },
    { href: "/convoy", label: t.nav_convoy, icon: <Sticker name="convoy" size={42} tilt={-3} /> },
    { href: "/for-dapps", label: t.nav_dapps, icon: <Sticker name="wheel" size={38} tilt={6} /> },
    { href: "/about", label: t.nav_about, icon: <Sticker name="clipboard" size={38} tilt={-5} /> },
  ];
  const brand = (
    <Link href="/" className="brand" aria-label={`${BRAND.name}: ${brandFor(lang).tagline}`}>
      <Sticker name="doctor" size={44} tilt={-6} className="stk-hover" />
      <span className="brand-name">{BRAND.name}</span>
    </Link>
  );
  return (
    <div className="bar-wrap">
      <header className="bar">
        {brand}
        <NavLinks className="bar-links" items={items.slice(1)} />
        <Link className="btn sm bar-cta" href="/test">
          {t.nav_test}
        </Link>
        <MenuSheet
          items={items}
          labels={{ open: t.menu, close: t.menu_close }}
          head={
            <Link href="/" className="brand">
              <Sticker name="doctor" size={44} tilt={-6} />
              <span className="brand-name">{BRAND.name}</span>
            </Link>
          }
          foot={
            <>
              <span>{t.language}</span>
              <LangSwitch lang={lang} label={t.language} />
            </>
          }
        />
      </header>
    </div>
  );
}

export async function Footer() {
  const lang = await getLang();
  const t = DICTS[lang];
  const b = brandFor(lang);
  return (
    <footer>
      <div className="wrap foot">
        <div>
          <Link href="/" className="foot-brand">
            <Sticker name="doctor" size={48} tilt={-6} />
            {BRAND.name}
          </Link>
          <p style={{ color: "var(--white)", fontWeight: 800, marginTop: 8 }}>{b.title}</p>
          <p>{t.footer}</p>
          <p className="tiny">{t.footer_built}</p>
        </div>
        <nav aria-label="Footer">
          <Link href="/test">{t.nav_test}</Link>
          <Link href="/simulator">{t.nav_sim}</Link>
          <Link href="/leaderboard">{t.nav_board}</Link>
          <Link href="/convoy">{t.nav_convoy}</Link>
          <Link href="/for-dapps">{t.nav_dapps}</Link>
          <Link href="/about">{t.nav_about}</Link>
          <Link href="/about#proves">{t.proves}</Link>
          <a href={REPO_URL} rel="noopener">GitHub <Icon name="external" className="sm" /></a>
          {IS_LIVE && <a href={`${CONTRACT_URL}#code`} rel="noopener">BscScan <Icon name="external" className="sm" /></a>}
        </nav>
        <div className="foot-lang">
          <span>{t.language}</span>
          <LangSwitch lang={lang} label={t.language} />
        </div>
      </div>
    </footer>
  );
}
