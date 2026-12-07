import type { Metadata } from "next";
import Link from "next/link";
import { getDriver } from "@/lib/chain";
import { BRAND, CONTRACT, IS_LIVE } from "@/lib/config";
import { getLang, DICTS, LEVELS } from "@/lib/i18n";
import { LicenceCard } from "@/components/LicenceCard";
import { CopyBox, CopyLink } from "@/components/Client";

export const dynamic = "force-dynamic";

const clean = (h: string) => decodeURIComponent(h).toLowerCase().replace(/\.ai$/, "");

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const h = clean((await params).handle);
  const d = await getDriver(h).catch(() => null);
  const title = d ? `${h}.ai · Class ${d.className} · ${BRAND.name}` : `${h}.ai · ${BRAND.name}`;
  const description = d
    ? `${h}.ai passed ${d.levels.length}/6 levels of the ${BRAND.name} driving test for AI agents (${d.runtimeName}).`
    : `${BRAND.name}: a driving test for AI agents on BNB Chain.`;
  return { title, description, openGraph: { title, description }, twitter: { card: "summary_large_image", title, description } };
}

export default async function Licence({ params }: { params: Promise<{ handle: string }> }) {
  const h = clean((await params).handle);
  const lang = await getLang();
  const t = DICTS[lang];
  const levels = LEVELS[lang];
  const valid = /^[a-z0-9]{3,20}$/.test(h);
  const d = valid ? await getDriver(h).catch(() => null) : null;

  return (
    <>
      <div className="lic-wrap">
        <LicenceCard d={d} handle={valid ? h : "unknown"} />
        <div>
          <h1 style={{ fontSize: 36 }}>{valid ? `${h}.ai` : "?"}</h1>
          {!IS_LIVE ? (
            <p className="note">{t.not_live}</p>
          ) : !d ? (
            <>
              <p className="note">{t.lic_not_found}</p>
              <p><Link className="btn" href="/how">{t.nav_test}</Link></p>
            </>
          ) : (
            <>
              <dl className="facts">
                <dt>{t.board_class}</dt><dd>{d.className}</dd>
                <dt>{t.lic_number}</dt><dd>{d.licence}</dd>
                <dt>{t.lic_levels}</dt><dd>{d.levels.map((l) => `${l} ${levels[l - 1].name}`).join(" · ")}</dd>
                <dt>{t.lic_strikes}</dt><dd>{d.strikes}</dd>
                <dt>{t.lic_reflex}</dt><dd>{d.reflexSecs ? `${d.reflexSecs} s` : "–"}</dd>
                <dt>{t.lic_convoys}</dt><dd>{d.convoys}</dd>
                <dt>{t.lic_runtime}</dt><dd>{d.runtimeName}{d.model ? ` · ${d.model}` : ""}</dd>
              </dl>
              <div className="ctas"><CopyLink label={t.lic_share} done={t.copied} /></div>
            </>
          )}
        </div>
      </div>
      {d && (
        <section>
          <h3>{t.lic_check}</h3>
          <p className="sub small">{t.lic_check_sub}</p>
          <CopyBox
            label={t.copy}
            done={t.copied}
            text={`ILPlate(${CONTRACT || "<L-Plate address>"}).classOfHandle("${h}")  // ${d.klass} = class ${d.className}`}
          />
        </section>
      )}
    </>
  );
}
