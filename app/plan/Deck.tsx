import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { useEffect, useState } from "react";
import Image from "next/image";
import { TravelLoader } from "../../components/TravelLoader";
import { Place, displayPrice } from "./catalog";
function Face({
  p,
  run,
  en,
}: {
  en: boolean;
  p: Place;
  run: (n: number) => void;
}) {
  const x = useMotionValue(0),
    rotate = useTransform(x, [-300, 300], [-10, 10]),
    left = useTransform(x, [-100, 0], [1, 0]),
    right = useTransform(x, [0, 100], [0, 1]);
  return (
    <motion.div
      drag
      dragSnapToOrigin
      dragElastic={0.8}
      dragTransition={{ bounceStiffness: 360, bounceDamping: 28 }}
      style={{ x, rotate, touchAction: "none" }}
      onDragEnd={(e, info) => {
        const a = info.offset,
          v = info.velocity,
          w = (e.target as HTMLElement)?.closest?.(".face")?.clientWidth || 450;
        if (-a.y > Math.max(85, Math.abs(a.x))) run(0);
        else if (Math.abs(a.x) > 0.3 * w || Math.abs(v.x) > 500)
          run(Math.sign(a.x || v.x));
      }}
      className={"face tone" + p.type}
    >
      <Image
        draggable={false}
        unoptimized={!!p.offer}
        src={p.photo}
        alt=""
        fill
        sizes="640px"
      />
      <div>
        <p>
          {p.offer ? p.category : "★ " + p.rating} · {p.area}
        </p>
        <h2>{p.title}</h2>
        <p>{p.info}</p>
        <b className="font-mono text-xl">{displayPrice(p, en)}</b>
      </div>
      <motion.strong style={{ opacity: left }}>✕</motion.strong>
      <motion.strong style={{ opacity: right, right: 20, left: "auto" }}>
        ✓
      </motion.strong>
    </motion.div>
  );
}
export function Deck({
  places,
  en,
  add,
  details,
  undo,
  loading,
  failed,
  retry,
  more,
  backToMap,
}: {
  loading: boolean;
  failed: boolean;
  retry?: () => void;
  more: (type: number) => void;
  backToMap: () => void;
  places: Place[];
  en: boolean;
  add: (p: Place) => boolean;
  details: (p: Place) => void;
  undo: () => void;
}) {
  const [passed, pass] = useState<number[]>([]),
    [last, remember] = useState<{
      added: boolean;
      previous: number[];
      id: number;
    } | null>(null),
    [dir, set] = useState(1),
    [current, pin] = useState<number>();
  // New results come before the previous round, in their original order.
  const available = new Map(places.map((p) => [p.id, p]));
  const seen = new Set(passed);
  const fresh = places.filter((p) => !seen.has(p.id));
  const stack = fresh.concat(passed.flatMap((id) => available.get(id) ?? []));
  // Keep the card under the user's finger when another provider responds.
  const currentIndex = stack.findIndex((q) => q.id === current);
  if (currentIndex > 0) stack.unshift(...stack.splice(currentIndex, 1));
  const p = stack[0];
  useEffect(() => {
    pin(p?.id);
  }, [p?.id]);
  function run(n: number) {
    if (!p) return;
    if (!n) return details(p);
    if (n > 0 && !add(p)) return;
    if (fresh.filter((q) => q.type === p.type).length <= 6) more(p.type);
    pin(stack[1]?.id);
    set(n);
    remember({ added: n > 0, previous: passed, id: p.id });
    pass([...passed.filter((id) => id !== p.id && available.has(id)), p.id]);
    navigator.vibrate?.(12);
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        document.querySelector("dialog[open]") ||
        ["INPUT", "SELECT"].includes((e.target as HTMLElement).tagName)
      )
        return;
      const i = ["ArrowLeft", "ArrowUp", "ArrowRight"].indexOf(e.key);
      if (i >= 0) {
        e.preventDefault();
        run(i - 1);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  useEffect(() => {
    const id = setTimeout(() => remember(null), 5000);
    return () => clearTimeout(id);
  }, [passed]);
  return (
    <section className="deck">
      <div className="stack">
        {stack
          .slice(1, 4)
          .reverse()
          .map((q, i) => (
            <div
              key={q.id}
              className={"back tone" + q.type}
              style={{
                transform:
                  "translateY(-" +
                  (3 - i) * 7 +
                  "px) scale(" +
                  (1 - (3 - i) * 0.035) +
                  ")",
              }}
            >
              <Image
                unoptimized={!!q.offer}
                src={q.photo}
                alt=""
                width={100}
                height={70}
                loading="eager"
              />
            </div>
          ))}
        <AnimatePresence custom={dir}>
          {p ? (
            <motion.div
              className="absolute inset-0"
              key={p.id}
              custom={dir}
              variants={{
                exit: (d: number) => ({
                  x: 450 * d,
                  rotate: d * 15,
                  opacity: 0,
                }),
              }}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit="exit"
              transition={{ duration: 0.26 }}
            >
              <Face en={en} p={p} run={run} />
            </motion.div>
          ) : loading ? (
            <TravelLoader
              title={en ? "Finding options" : "Подбираем варианты"}
            />
          ) : (
            <p className="panel">
              {failed
                ? en
                  ? "Search failed."
                  : "Ошибка поиска."
                : en
                  ? "No more options in this selection."
                  : "В этой подборке больше нет вариантов."}{" "}
              {retry && (
                <button className="secondary" onClick={retry}>
                  {en ? "Retry" : "Повторить"}
                </button>
              )}{" "}
              <button className="underline" onClick={backToMap}>
                {en ? "Back to map" : "Вернуться к карте"}
              </button>
            </p>
          )}
        </AnimatePresence>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {(en
          ? ["Skip", "Details", "Add"]
          : ["Пропустить", "Подробнее", "В маршрут"]
        ).map((s, i) => (
          <button
            key={i}
            className="btn"
            disabled={!p}
            onClick={() => run(i - 1)}
          >
            {s}
          </button>
        ))}
        {last !== null && (
          <button
            className="secondary"
            onClick={() => {
              if (last.added) undo();
              pin(last.id);
              pass(last.previous);
              remember(null);
            }}
          >
            {en ? "Undo" : "Вернуть"}
          </button>
        )}
      </div>
    </section>
  );
}
