"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { Icon } from "./Icons";

type Lang = "en" | "zh" | "id";
const LANG_OPTS: { code: Lang; label: string; name: string; html: string }[] = [
  { code: "en", label: "EN", name: "English", html: "en" },
  { code: "zh", label: "中文", name: "中文", html: "zh-CN" },
  { code: "id", label: "ID", name: "Bahasa Indonesia", html: "id" },
];

/** EN / 中文 / ID. Sets a cookie and re-renders on the server; no page reload. */
export function LangSwitch({ lang, label }: { lang: Lang; label: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="lang" role="group" aria-label={label} aria-busy={pending}>
      {LANG_OPTS.map((o) => (
        <button
          key={o.code}
          type="button"
          lang={o.html}
          aria-pressed={lang === o.code}
          aria-label={o.name}
          onClick={() => {
            if (o.code === lang) return;
            document.cookie = `lang=${o.code}; path=/; max-age=31536000; samesite=lax`;
            start(() => router.refresh());
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));

export function NavLinks({ items, className }: { items: { href: string; label: string }[]; className: string }) {
  const path = usePathname();
  return (
    <nav className={className} aria-label="Main">
      {items.map((i) => (
        <Link key={i.href} href={i.href} aria-current={isActive(path, i.href) ? "page" : undefined}>
          {i.label}
        </Link>
      ))}
    </nav>
  );
}

/**
 * Phone menu: a native <dialog> (focus trap, Esc, inert page for free) that drops from the top.
 * Entry uses @starting-style; exit sets data-closing, waits for the transition, then closes.
 */
export function MenuSheet({
  items,
  labels,
  head,
  foot,
}: {
  items: { href: string; label: string; icon: ReactNode }[];
  labels: { open: string; close: string };
  head: ReactNode;
  foot: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const closing = useRef<ReturnType<typeof setTimeout> | null>(null);

  const close = () => {
    const d = ref.current;
    if (!d?.open || d.dataset.closing) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    d.dataset.closing = "1";
    closing.current = setTimeout(() => {
      d.close();
      delete d.dataset.closing;
    }, reduce ? 150 : 190);
  };

  // Close on route change (a link inside was followed).
  useEffect(() => {
    const d = ref.current;
    if (d?.open) {
      d.close();
      delete d.dataset.closing;
    }
  }, [path]);
  useEffect(() => () => { if (closing.current) clearTimeout(closing.current); }, []);

  return (
    <>
      <button className="menu-btn" type="button" aria-label={labels.open} aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        <Icon name="menu" />
      </button>
      <dialog
        ref={ref}
        className="sheet"
        aria-label={labels.open}
        onCancel={(e) => { e.preventDefault(); close(); }}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      >
        <div className="sheet-head">
          {head}
          <button className="menu-btn" type="button" aria-label={labels.close} onClick={close} style={{ display: "grid" }}>
            <Icon name="close" />
          </button>
        </div>
        <nav className="sheet-links" aria-label="Main">
          {items.map((i) => (
            <Link key={i.href} href={i.href} aria-current={isActive(path, i.href) ? "page" : undefined}>
              {i.icon}
              <span>{i.label}</span>
              <Icon name="go" className="go" />
            </Link>
          ))}
        </nav>
        <div className="sheet-foot">{foot}</div>
      </dialog>
    </>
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
  className = "",
}: {
  text: string;
  title?: string;
  label?: string;
  done?: string;
  className?: string;
}) {
  const [ok, flash] = useCopied();
  return (
    <div className={`copybox ${className}`}>
      <div className="bar2">
        <span><i className="lights" aria-hidden><i /><i /><i /></i>{title ?? ""}</span>
        <button className="copy-btn" type="button" data-ok={ok} onClick={async () => (await copyText(text)) && flash()}>
          <Icon name={ok ? "check" : "copy"} className="sm" />
          {ok ? done : label}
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
    <button className="btn white" type="button" onClick={async () => (await copyText(url || window.location.href)) && flash()}>
      <Icon name={ok ? "check" : "copy"} />
      <span aria-live="polite">{ok ? done : label}</span>
    </button>
  );
}

/** Segmented control that shows one panel at a time. Panels are rendered on the server and passed in. */
export function Tabs({ labels, children, name }: { labels: string[]; children: ReactNode[]; name: string }) {
  const [i, setI] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (k: number) => {
    const n = (k + labels.length) % labels.length;
    setI(n);
    refs.current[n]?.focus();
  };
  return (
    <div>
      <div className="tabs" role="tablist" aria-label={name}>
        {labels.map((l, k) => (
          <button
            key={l}
            ref={(el) => { refs.current[k] = el; }}
            className="tab"
            type="button"
            role="tab"
            id={`${name}-tab-${k}`}
            aria-selected={i === k}
            aria-controls={`${name}-panel-${k}`}
            tabIndex={i === k ? 0 : -1}
            onClick={() => setI(k)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") go(k + 1);
              if (e.key === "ArrowLeft") go(k - 1);
            }}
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

/** A button that copies a block of text (the text itself is shown elsewhere or on another page). */
export function CopyButton({ text, label, done, className = "btn white" }: { text: string; label: string; done: string; className?: string }) {
  const [ok, flash] = useCopied();
  return (
    <button className={className} type="button" data-ok={ok} onClick={async () => (await copyText(text)) && flash()}>
      <Icon name={ok ? "check" : "copy"} />
      <span aria-live="polite">{ok ? done : label}</span>
    </button>
  );
}
