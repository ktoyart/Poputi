"use client";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, MapPin } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type Option = {
  value: string;
  label: string;
  hint?: string;
  aliases?: string[];
};
type Props = {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  en: boolean;
  mode?: "city" | "search";
  placeholder?: string;
};
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[\s.-]+/g, "");

export function Choice({
  label,
  value,
  options,
  onChange,
  en,
  mode,
  placeholder,
}: Props) {
  const id = useId(),
    root = useRef<HTMLSpanElement>(null),
    menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false),
    [query, type] = useState(""),
    [index, activate] = useState(0),
    [limit, extend] = useState(40);
  const [position, place] = useState<CSSProperties>({});
  const reduce = useReducedMotion();
  const selected = options.find((o) => o.value === value);
  const term = open ? normalize(mode === "search" ? value : query) : "";
  const matches =
    term && mode
      ? options
          .map((o) => {
            const words = [o.label, ...(o.aliases ?? [])].map(normalize);
            const score = words.includes(term)
              ? 0
              : words.some((w) => w.startsWith(term))
                ? 1
                : words.some((w) => w.includes(term)) ||
                    normalize(o.hint ?? "").includes(term)
                  ? 2
                  : 3;
            return { o, score };
          })
          .filter((x) => x.score < 3)
          .sort((a, b) => a.score - b.score)
          .map((x) => x.o)
      : options;
  const active = Math.min(index, matches.length - 1);
  const visible = matches.slice(0, Math.max(limit, active + 1));
  const show = open && (mode !== "search" || (!!value && matches.length > 0));
  function start() {
    type("");
    extend(40);
    activate(
      mode
        ? 0
        : Math.max(
            0,
            options.findIndex((o) => o.value === value),
          ),
    );
    setOpen(true);
  }
  function choose(o: Option) {
    onChange(o.value);
    setOpen(false);
  }
  useLayoutEffect(() => {
    if (!show) return;
    function positionMenu() {
      const r = root.current!.getBoundingClientRect();
      const viewport = window.visualViewport;
      const top = viewport?.offsetTop ?? 0,
        bottom = top + (viewport?.height ?? innerHeight);
      const above = r.top - top > bottom - r.bottom && bottom - r.bottom < 235;
      const width = Math.min(
        innerWidth - 24,
        Math.max(r.width, mode ? 305 : 185),
      );
      const maxHeight = Math.max(
        80,
        Math.min(315, (above ? r.top - top : bottom - r.bottom) - 16),
      );
      place({
        width,
        left: Math.max(12, Math.min(r.left, innerWidth - width - 12)),
        maxHeight,
        ...(above
          ? { bottom: innerHeight - r.top + 6 }
          : { top: r.bottom + 6 }),
        transformOrigin: above ? "bottom" : "top",
      });
    }
    function scroll(e: Event) {
      if (!menu.current?.contains(e.target as Node)) positionMenu();
    }
    function outside(e: PointerEvent) {
      if (
        !root.current?.contains(e.target as Node) &&
        !menu.current?.contains(e.target as Node)
      )
        setOpen(false);
    }
    positionMenu();
    document.addEventListener("pointerdown", outside);
    window.addEventListener("scroll", scroll, true);
    window.addEventListener("resize", positionMenu);
    window.visualViewport?.addEventListener("resize", positionMenu);
    window.visualViewport?.addEventListener("scroll", positionMenu);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("scroll", scroll, true);
      window.removeEventListener("resize", positionMenu);
      window.visualViewport?.removeEventListener("resize", positionMenu);
      window.visualViewport?.removeEventListener("scroll", positionMenu);
    };
  }, [show, mode]);
  useEffect(() => {
    if (!show || !menu.current) return;
    const box = menu.current,
      row = box.children[active] as HTMLElement | undefined;
    if (!row || active === 0) box.scrollTop = 0;
    else if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop;
    else if (
      row.offsetTop + row.offsetHeight >
      box.scrollTop + box.clientHeight
    )
      box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight;
  }, [active, show, term]);
  const control = {
    role: "combobox",
    "aria-label": label,
    "aria-expanded": show,
    "aria-controls": show ? id : undefined,
    "aria-activedescendant":
      show && active >= 0 ? id + "-" + active : undefined,
    onBlur: () => setOpen(false),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.nativeEvent.isComposing) return;
      if (e.key === "Escape" && open) {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        e.stopPropagation();
        if (!open) start();
        else if (matches.length)
          activate(
            (active + (e.key === "ArrowDown" ? 1 : -1) + matches.length) %
              matches.length,
          );
      } else if (show && e.key === "Enter") {
        e.preventDefault();
        if (matches[active]) choose(matches[active]);
      }
    },
  };
  return (
    <span className={"choice choice-" + (mode ?? "select")} ref={root}>
      {mode ? (
        <input
          {...control}
          aria-autocomplete="list"
          autoComplete="off"
          type={mode === "search" ? "search" : "text"}
          placeholder={placeholder ?? selected?.label}
          value={
            mode === "search" ? value : open ? query : (selected?.label ?? "")
          }
          onFocus={start}
          onClick={() => {
            if (!open) start();
          }}
          onChange={(e) => {
            activate(0);
            extend(40);
            setOpen(true);
            if (mode === "search") onChange(e.target.value);
            else type(e.target.value);
          }}
        />
      ) : (
        <button
          {...control}
          type="button"
          onClick={() => (open ? setOpen(false) : start())}
        >
          <span>{selected?.label ?? label}</span>
        </button>
      )}
      {mode !== "search" && <ChevronDown size={16} aria-hidden="true" />}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {show && (
              <motion.div
                id={id}
                role="listbox"
                aria-label={label}
                key={id}
                className="choiceMenu"
                style={position}
                ref={menu}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.985 }}
                transition={{ duration: reduce ? 0 : 0.16, ease: "easeOut" }}
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onScroll={(e) => {
                  const el = e.currentTarget;
                  if (
                    el.scrollTop + el.clientHeight >= el.scrollHeight - 60 &&
                    limit < matches.length
                  )
                    extend(limit + 40);
                }}
              >
                {visible.map((o, i) => (
                  <div
                    key={o.value}
                    id={id + "-" + i}
                    role="option"
                    aria-selected={value === o.value}
                    data-active={active === i}
                    onClick={() => choose(o)}
                  >
                    {mode === "city" && <MapPin size={17} aria-hidden="true" />}
                    <span>
                      {o.label}
                      {o.hint && <small>{o.hint}</small>}
                    </span>
                    {o.value === value && (
                      <Check size={17} aria-hidden="true" />
                    )}
                  </div>
                ))}
                {!matches.length && (
                  <p role="status">
                    {en
                      ? "No matches. Check the spelling."
                      : "Ничего не нашли. Проверьте название."}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </span>
  );
}
