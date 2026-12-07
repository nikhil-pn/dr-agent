import Link from "next/link";
import { BRAND, REPO_URL } from "@/lib/config";
import { getLang, DICTS } from "@/lib/i18n";
import { LangToggle } from "./Client";

export async function Nav() {
  const lang = await getLang();
  const t = DICTS[lang];
  return (
    <nav className="nav">
      <div className="wrap">
        <Link href="/" className="brand">
          <span className="plate">L</span> {BRAND.name}
        </Link>
        <div className="nav-links">
          <Link href="/how">{t.nav_test}</Link>
          <Link href="/#board">{t.nav_board}</Link>
          <Link href="/convoy">{t.nav_convoy}</Link>
          <Link href="/for-dapps">{t.nav_dapps}</Link>
          <LangToggle lang={lang} />
        </div>
      </div>
    </nav>
  );
}

export async function Footer() {
  const t = DICTS[await getLang()];
  return (
    <footer>
      <div className="wrap">
        <p>{t.footer}</p>
        <p>
          <a href={REPO_URL}>Source code</a> · Agent ID registry{" "}
          <code>0x60B9…022F</code> · Built for the Binance Wallet × BNB Chain Agent ID Hackathon (Dec 2026).
        </p>
      </div>
    </footer>
  );
}
