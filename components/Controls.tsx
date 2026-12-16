"use client";
import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { ChevronDown, Globe, Menu, X } from "lucide-react";
export function Dropdown({
  label,
  children,
  kind = "",
}: {
  label: string;
  children: React.ReactNode;
  kind?: string;
}) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (e: Event) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        ref.current.open = false;
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);
  return (
    <details
      ref={ref}
      className={"drop " + kind}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          ref.current!.open = false;
          ref.current!.querySelector("summary")?.focus();
        }
      }}
    >
      <summary aria-label={label}>
        {kind === "burger" ? (
          <>
            <Menu />
            <X />
          </>
        ) : (
          <>
            {kind === "lang" && <Globe size={19} />}
            {label}
            <ChevronDown size={16} />
          </>
        )}
      </summary>
      <div onClick={() => (ref.current!.open = false)}>{children}</div>
    </details>
  );
}
export function Language({ en }: { en: boolean }) {
  useEffect(() => {
    document.documentElement.lang = en ? "en" : "ru";
  }, [en]);
  return (
    <Dropdown label={en ? "EN" : "RU"} kind="lang">
      {["Русский", "English"].map((l, i) => (
        <a
          key={l}
          href={"?lang=" + (i ? "en" : "ru")}
          onClick={(e) => {
            e.preventDefault();
            const url = new URL(location.href);
            url.searchParams.set("lang", i ? "en" : "ru");
            location.assign(url);
          }}
        >
          {l}
        </a>
      ))}
    </Dropdown>
  );
}
export function Effects({ en }: { en: boolean }) {
  const [url, set] = useState("");
  useEffect(() => {
    set(location.origin + "/plan" + (en ? "?lang=en" : ""));
    const obs = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("seen");
          obs.unobserve(e.target);
        }
      }),
    );
    document.querySelectorAll(".reveal").forEach((el) => {
      el.classList.add("ready");
      obs.observe(el);
    });
    return () => obs.disconnect();
  }, [en]);
  return url ? <QRCodeSVG value={url} size={146} marginSize={3} /> : null;
}
