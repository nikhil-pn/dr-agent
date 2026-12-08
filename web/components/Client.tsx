"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

export function LangToggle({ lang }: { lang: "en" | "zh" }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      className="lang"
      type="button"
      onClick={() => {
        document.cookie = `lang=${lang === "en" ? "zh" : "en"}; path=/; max-age=31536000; samesite=lax`;
        start(() => router.refresh());
      }}
      aria-label={lang === "en" ? "切换到中文" : "Switch to English"}
      aria-busy={pending}
      lang={lang === "en" ? "zh-CN" : "en"}
    >
      {lang === "en" ? "中文" : "EN"}
    </button>
  );
}

export function NavLinks({ items, className }: { items: { href: string; label: string }[]; className: string }) {
  const path = usePathname();
  return (
    <div className={className}>
      {items.map((i) => (
        <Link key={i.href} href={i.href} aria-current={path === i.href || path.startsWith(i.href + "/") ? "page" : undefined}>
          {i.label}
        </Link>
      ))}
    </div>
  );
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older in-app browsers: fall back to a hidden textarea.
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

function useCopied() {
  const [ok, setOk] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flash = () => {
    setOk(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOk(false), 1600);
  };
  return [ok, flash] as const;
}

export function CopyBox({
  text,
  title,
  label = "Copy",
  done = "Copied",
}: {
  text: string;
  title?: string;
  label?: string;
  done?: string;
}) {
  const [ok, flash] = useCopied();
  return (
    <div className="copybox">
      <div className="bar">
        <span>{title ?? ""}</span>
        <button className="copy-btn" type="button" data-ok={ok} onClick={async () => (await copyText(text)) && flash()}>
          {ok ? `✓ ${done}` : label}
        </button>
      </div>
      <pre>{text}</pre>
      <span className="sr-only" aria-live="polite">{ok ? done : ""}</span>
    </div>
  );
}

export function CopyLink({ label, done, url }: { label: string; done: string; url?: string }) {
  const [ok, flash] = useCopied();
  return (
    <button
      className="btn ghost"
      type="button"
      onClick={async () => (await copyText(url || window.location.href)) && flash()}
      aria-live="polite"
    >
      {ok ? `✓ ${done}` : label}
    </button>
  );
}

/** Segmented control that shows one panel at a time. Panels are rendered on the server and passed in. */
export function Tabs({ labels, children, name }: { labels: string[]; children: React.ReactNode[]; name: string }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="tabs" role="tablist" aria-label={name}>
        {labels.map((l, k) => (
          <button
            key={l}
            className="tab"
            type="button"
            role="tab"
            id={`${name}-tab-${k}`}
            aria-selected={i === k}
            aria-controls={`${name}-panel-${k}`}
            onClick={() => setI(k)}
          >
            {l}
          </button>
        ))}
      </div>
      {children.map((c, k) => (
        <div key={k} role="tabpanel" id={`${name}-panel-${k}`} aria-labelledby={`${name}-tab-${k}`} hidden={i !== k}>
          {c}
        </div>
      ))}
    </div>
  );
}
