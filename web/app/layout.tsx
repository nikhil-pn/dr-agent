import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";
import { BRAND, SITE_URL } from "@/lib/config";
import { getLang, LANGS } from "@/lib/i18n";
import { Nav, Footer } from "@/components/Shell";
import { THEME, themeCss } from "@/lib/theme";

// Fredoka: rounded, chunky and still clean in long headlines; pairs with the rounded Nunito body. CJK falls back to the system font.
const display = Fredoka({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-display", display: "swap" });
const sans = Nunito({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: BRAND.title, template: `%s · ${BRAND.name}` },
  description: BRAND.description,
  applicationName: BRAND.name,
  openGraph: { title: BRAND.title, description: BRAND.description, type: "website", siteName: BRAND.name },
  twitter: { card: "summary_large_image", title: BRAND.title, description: BRAND.description },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: THEME.bg,
  colorScheme: "light",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const html = LANGS.find((l) => l.code === lang)?.html ?? "en";
  return (
    <html lang={html} className={`${sans.variable} ${display.variable}`}>
      <head>
        <style id="theme" dangerouslySetInnerHTML={{ __html: themeCss() }} />
      </head>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <Nav />
        <main id="main" className="wrap">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
