import Link from "next/link";
import { BRAND, CONTRACT_URL, IS_LIVE, REPO_URL, STUDIO } from "@/lib/config";
import { getLang, DICTS, brandFor } from "@/lib/i18n";
import { LangSwitch, MenuSheet, NavLinks } from "./Client";
import { Icon } from "./Icons";
import { Emblem, Sticker } from "./stickers";

export async function Nav() {
  const lang = await getLang();
  const t = DICTS[lang];
  const b = brandFor(lang);
  const items = [
    { href: "/test", label: t.nav_test, icon: <Sticker name="lplate" size={36} /> },
    { href: "/simulator", label: t.nav_sim, icon: <Sticker name="speedo" size={36} /> },
    { href: "/leaderboard", label: t.nav_board, icon: <Sticker name="trophy" size={36} /> },
    { href: "/convoy", label: t.nav_convoy, icon: <Sticker name="convoy" size={36} /> },
    { href: "/for-dapps", label: t.nav_dapps, icon: <Sticker name="key" size={36} /> },
    { href: "/about", label: t.nav_about, icon: <Sticker name="clipboard" size={36} /> },
  ];
  const brand = (
    <Link href="/" className="brand" aria-label={`${BRAND.name}: ${b.tagline}`}>
      <Emblem size={32} />
      <span className="brand-name">{BRAND.name}</span>
      <span className="brand-tag">{b.tagline}</span>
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
          items={[{ href: "/", label: t.nav_home, icon: <Sticker name="wheel" size={36} /> }, ...items]}
          labels={{ open: t.menu, close: t.menu_close }}
          head={
            <Link href="/" className="brand">
              <Emblem size={32} />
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
            <Emblem size={28} />
            {BRAND.name}
          </Link>
          <p style={{ color: "var(--text-2)" }}>{b.title}</p>
          <p>{t.footer}</p>
          <p>{t.footer_built} <a href={STUDIO.href} rel="noopener">{STUDIO.name}</a></p>
        </div>
        <nav aria-label="Footer">
          <Link href="/test">{t.nav_test}</Link>
          <Link href="/simulator">{t.nav_sim}</Link>
          <Link href="/leaderboard">{t.nav_board}</Link>
          <Link href="/convoy">{t.nav_convoy}</Link>
          <Link href="/for-dapps">{t.nav_dapps}</Link>
          <Link href="/about">{t.nav_about}</Link>
          <a href={REPO_URL} rel="noopener">GitHub <Icon name="external" className="sm" /></a>
          {IS_LIVE && <a href={`${CONTRACT_URL}#code`} rel="noopener">BscScan <Icon name="external" className="sm" /></a>}
          <a href="/llms.txt">llms.txt</a>
          <a href="/skill.md">skill.md</a>
        </nav>
        <div className="foot-lang">
          <span>{t.language}</span>
          <LangSwitch lang={lang} label={t.language} />
        </div>
      </div>
    </footer>
  );
}
