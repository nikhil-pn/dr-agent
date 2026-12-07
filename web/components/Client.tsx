"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LangToggle({ lang }: { lang: "en" | "zh" }) {
  const router = useRouter();
  return (
    <button
      className="lang"
      onClick={() => {
        document.cookie = `lang=${lang === "en" ? "zh" : "en"}; path=/; max-age=31536000; samesite=lax`;
        router.refresh();
      }}
      aria-label="Switch language"
    >
      {lang === "en" ? "中文" : "EN"}
    </button>
  );
}

export function CopyBox({ text, label = "Copy", done = "Copied" }: { text: string; label?: string; done?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <div className="copybox">
      <button
        onClick={async () => {
          await navigator.clipboard.writeText(text);
          setOk(true);
          setTimeout(() => setOk(false), 1500);
        }}
      >
        {ok ? done : label}
      </button>
      <pre>{text}</pre>
    </div>
  );
}

export function CopyLink({ label, done }: { label: string; done: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      className="btn ghost"
      onClick={async () => {
        await navigator.clipboard.writeText(window.location.href);
        setOk(true);
        setTimeout(() => setOk(false), 1500);
      }}
    >
      {ok ? done : label}
    </button>
  );
}
