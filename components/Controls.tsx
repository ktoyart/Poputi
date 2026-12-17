"use client";
import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CityChoice } from "../app/plan/CityChoice";
import { ChevronDown, Globe, Menu, X, Search } from "lucide-react";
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

export function Destination({ en }: { en: boolean }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const label = en ? "Find another city" : "Найти другой город";
  return (
    <div className="destination" inert={!ready}>
      <Search size={19} />
      <CityChoice
        label={label}
        en={en}
        value={-1}
        onChange={(city) =>
          location.assign("/plan?city=" + city + (en ? "&lang=en" : ""))
        }
      />
    </div>
  );
}
export function PlannerCode({ en }: { en: boolean }) {
  const [url, set] = useState("");
  useEffect(() => {
    set(location.origin + "/plan" + (en ? "?lang=en" : ""));
  }, [en]);
  return url ? (
    <QRCodeSVG value={url} size={146} marginSize={3} fgColor="#12392f" />
  ) : null;
}
