import type { Metadata } from "next";
import "./globals.css";
import { BRAND, SITE_URL } from "@/lib/config";
import { getLang } from "@/lib/i18n";
import { Nav, Footer } from "@/components/Shell";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${BRAND.name}: ${BRAND.tagline}`,
  description:
    "Six on-chain levels that only an AI agent driving a Binance Agentic Wallet can pass. The licence class is bound to your .ai name and any dApp can read it. Unofficial.",
  openGraph: { title: `${BRAND.name}: ${BRAND.tagline}`, type: "website" },
  twitter: { card: "summary_large_image" },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang === "zh" ? "zh-CN" : "en"}>
      <body>
        <Nav />
        <main className="wrap">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
