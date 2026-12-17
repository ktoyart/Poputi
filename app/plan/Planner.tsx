"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  KeyboardSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  pointerWithin,
  closestCenter,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { motion, MotionConfig } from "framer-motion";
import Image from "next/image";
import dynamic from "next/dynamic";
import {
  Search,
  SlidersHorizontal,
  GripVertical,
  TriangleAlert,
  Map as MapIcon,
  Layers,
  Route,
  Check,
} from "lucide-react";
import { TravelLoader } from "../../components/TravelLoader";
import { demoCount, lastCity } from "./cities";
import { Choice } from "../../components/Choice";
import { CityChoice } from "./CityChoice";
import { useOffers } from "./useOffers";
import { OfferInfo } from "./OfferInfo";
import { providerName } from "./offer";
import {
  selected,
  Trip,
  calculate,
  day,
  schema,
  fresh,
  sample,
  insert,
} from "./model";
import {
  displayPrice,
  cities,
  Place,
  km,
  money,
  types,
  items,
} from "./catalog";
import { Modal } from "../../components/Modal";
import { Checkout } from "./Checkout";
import { Deck } from "./Deck";
import { Timeline } from "./Timeline";
import type { MapProvider } from "./MapProvider";
const CityMap = dynamic(() => import("./MapProvider"), {
  ssr: false,
  loading: () => <div className="bg-surface size-full animate-pulse" />,
});
function MapDrop(props: MapProvider & { state: string }) {
  const { setNodeRef } = useDroppable({ id: "map" });
  return (
    <div ref={setNodeRef} className={"city " + props.state}>
      <CityMap {...props} key={props.city} />
    </div>
  );
}
function Listing({
  p,
  en,
  chosen,
  more,
  add,
  active,
  hover,
  distance,
  repeat,
}: {
  repeat: boolean;
  p: Place;
  en: boolean;
  chosen: boolean;
  more: () => void;
  add: () => void;
  active: boolean;
  hover: (i: number | null) => void;
  distance: number;
}) {
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: "p" + p.id + (repeat ? ":repeat" : ""),
    disabled: chosen,
  });
  return (
    <article
      ref={setNodeRef}
      className={"result " + (active ? "hot" : "")}
      onMouseEnter={() => hover(p.id)}
      onMouseLeave={() => hover(null)}
      style={{ opacity: isDragging ? 0.35 : 1 }}
    >
      <div className="handle" {...attributes} {...listeners}>
        <Image
          draggable={false}
          unoptimized={!!p.offer}
          loading={active || !p.offer ? "eager" : "lazy"}
          src={p.photo}
          alt=""
          width={110}
          height={100}
        />
        <div>
          <span className={"tag tone" + p.type}>{p.category}</span>
          <h3>{p.title}</h3>
          <small>
            {p.rating > 0 && (
              <>★ {p.offer ? (p.rating * 2).toFixed(1) + "/10" : p.rating} · </>
            )}
            {p.offer ? (
              p.area
            ) : (
              <>
                {distance.toFixed(1)} {en ? "km" : "км"}
              </>
            )}
          </small>
        </div>
        <GripVertical size={17} />
      </div>
      {p.offer ? (
        <OfferInfo q={p.offer.data} en={en} compact />
      ) : (
        <p>
          {p.detail} · {p.time}
        </p>
      )}
      <div className="resultBar">
        <button onClick={more} className="text-left">
          <b className="font-mono">{displayPrice(p, en)}</b>
          <small className="block underline">
            {en ? "Details" : "Подробнее"}
          </small>
        </button>
        <button className="btn" onClick={add} disabled={chosen}>
          {chosen ? (en ? "Added" : "Добавлено") : en ? "Add" : "В маршрут"}
        </button>
      </div>
    </article>
  );
}
export default function Planner({
  storageEnabled,
  en,
  restored,
  live,
  userId,
}: {
  en: boolean;
  storageEnabled: boolean;
  restored?: Trip;
  live: boolean;
  userId?: string;
}) {
  const t = (r: string, e: string) => (en ? e : r);
  const [trip, set] = useState<Trip>(fresh),
    [ready, init] = useState(false),
    [past, back] = useState<Trip[]>([]),
    [future, forward] = useState<Trip[]>([]),
    [tab, show] = useState(0),
    [drag, startDrag] = useState<string | null>(null),
    [focus, hover] = useState<number | null>(null),
    [detail, view] = useState<Place | null>(null),
    [mode, pick] = useState(false),
    [booking, book] = useState(false),
    [bounds, area] = useState<number[] | null>(null),
    [selection, freeze] = useState<number[] | null>(null),
    [pending, wait] = useState(false),
    [message, say] = useState(""),
    [query, search] = useState(""),
    [max, cap] = useState(""),
    [stars, rate] = useState(""),
    [sort, order] = useState(""),
    [extra, toggle] = useState(false),
    [sheet, expand] = useState(1),
    [kind, category] = useState(""),
    [line, draw] = useState<number[]>([]);
  const { city, start, end, guests, stops } = trip;
  const storageKey =
    (userId ? "poputi:" + userId : "poputi2") + (live ? ":live" : "");
  const validDates = start >= day() && end <= day(730);
  const {
    places,
    groups,
    origin,
    key: searchKey,
  } = useOffers(trip, live && ready && validDates, en);
  const all: Place[] = useMemo(
    () => (live ? places : items(city, en)),
    [live, city, en, places],
  );
  const byId = useMemo(
    () => Object.fromEntries(all.map((p) => [p.id, p])),
    [all],
  );
  const chosen = useMemo(() => selected(trip, en), [trip, en]),
    bill = useMemo(() => calculate(trip, en), [trip, en]);
  const ids = stops.map((s) => s.id);
  const route = ids.map((id) => chosen[id]);
  const showOrigin = live && (tab === 1 || tab === 3 || mode);
  const relevant = groups.filter(({ source }) => {
    if (tab === 3) return true;
    if (tab === 0) return source === "hotel";
    if (tab === 2) return source === "place";
    return (
      (source === "air" && kind !== "train") ||
      (source === "rail" && kind !== "air")
    );
  });
  const loading = live && validDates && relevant.some((g) => g.loading);
  const next = relevant.find((g) => g.canLoadMore && !g.loading);
  const [repeat, setRepeat] = useState(false);
  const sheetRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const repeatRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setRepeat(false);
    sheetRef.current?.scrollTo(0, 0);
  }, [searchKey, tab, query, max, stars, sort, kind]);
  function scrollResults() {
    const sheet = sheetRef.current,
      list = listRef.current;
    if (!live || !sheet || !list || drag || mode) return;
    if (repeatRef.current) {
      const offset =
        repeatRef.current.getBoundingClientRect().top -
        sheet.getBoundingClientRect().top;
      if (offset <= 0) {
        sheet.scrollTop +=
          list.getBoundingClientRect().top -
          repeatRef.current.getBoundingClientRect().top;
        setRepeat(false);
      } else if (offset > sheet.clientHeight + 1200) setRepeat(false);
      return;
    }
    if (sheet.scrollHeight - sheet.scrollTop - sheet.clientHeight < 750) {
      if (next) next.more();
      else if (
        !loading &&
        filtered.length > 1 &&
        list.clientHeight > sheet.clientHeight
      )
        setRepeat(true);
    }
  }
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 230, tolerance: 7 },
    }),
    useSensor(KeyboardSensor),
  );
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    let saved = fresh();
    try {
      const r = schema.safeParse(
        JSON.parse(
          (userId
            ? sessionStorage.getItem(storageKey)
            : localStorage.getItem(storageKey)) || "null",
        ),
      );
      if (r.success && (live || r.data.city < demoCount)) saved = r.data;
      else if (!userId && !live) {
        const old = JSON.parse(localStorage.getItem("poputi1") || "null");
        if (old && old.city < demoCount && cities[old.city]) {
          const next = old.ids.reduce(
            (a: Trip, id: number) => insert(a, items(old.city, en)[id]),
            {
              ...fresh(old.city),
              start: old.start || day(7),
              end: old.end || day(9),
              guests: old.guests,
            },
          );
          if (schema.safeParse(next).success) saved = next;
        }
      }
    } catch {}
    if (restored) {
      back([saved]);
      saved = restored;
    }
    const cityParam = q.get("city");
    if (
      live &&
      !restored &&
      cityParam &&
      /^\d+$/.test(cityParam) &&
      Number(cityParam) <= lastCity &&
      Number(cityParam) !== saved.city
    ) {
      back([saved]);
      saved = fresh(Number(cityParam));
    }
    const sampleId = q.get("sample");
    if (!live && sampleId && /^[012]$/.test(sampleId)) {
      back([saved]);
      saved = sample(+sampleId);
      if (location.hash === "#route")
        requestAnimationFrame(() =>
          document.getElementById("route")?.scrollIntoView(),
        );
    }
    set(saved);
    draw(saved.stops.map((s) => s.id));
    show(/^[0123]$/.test(q.get("type") || "") ? Number(q.get("type")) : 0);
    cap(q.get("max") || "");
    rate(q.get("stars") || "");
    order(q.get("sort") || "");
    search(q.get("q") || "");
    category(q.get("kind") || "");
    toggle(!!(q.get("max") || q.get("stars") || q.get("kind")));
    init(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const url = new URL(location.href);
    url.searchParams.delete("sample");
    url.searchParams.delete("city");
    if (!live) url.searchParams.set("demo", "1");
    url.searchParams.delete("restore");
    Object.entries({
      type: String(tab),
      max,
      stars,
      sort,
      q: query,
      kind,
    }).forEach(([k, v]) =>
      v ? url.searchParams.set(k, v) : url.searchParams.delete(k),
    );
    if (url.href !== location.href)
      history.replaceState(history.state, "", url);
  }, [ready, tab, max, stars, sort, query, kind]);
  useEffect(() => {
    if (!ready) return;
    try {
      if (userId) sessionStorage.setItem(storageKey, JSON.stringify(trip));
      else localStorage.setItem(storageKey, JSON.stringify(trip));
    } catch {
      say(t("Автосохранение отключено", "Local storage disabled"));
    }
    const c = new AbortController();
    wait(true);
    const timer = setTimeout(async () => {
      try {
        const r = await fetch("/api/route", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(trip),
          signal: c.signal,
        });
        if (!r.ok) throw Error();
        const data = await r.json();
        if (!c.signal.aborted)
          draw(data.items.map((p: { id: string }) => Number(p.id.slice(3))));
      } catch {
        if (!c.signal.aborted) {
          draw(ids);
          say(t("Расчёт выполнен локально", "Calculated locally"));
        }
      } finally {
        if (!c.signal.aborted) wait(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, [trip, ready]);
  function commit(v: Trip) {
    let removed = false;
    if (live) {
      const compatible = v.stops.filter((s) => {
        const q = s.offer?.data;
        return (
          q &&
          (!q.start || q.start === v.start) &&
          (!q.end || q.end === v.end) &&
          (!q.guests || q.guests === v.guests) &&
          (!q.seats || q.seats >= v.guests) &&
          (q.origin === undefined ||
            q.origin === (v.origin ?? (v.city === 1 ? 0 : 1)))
        );
      });
      removed = compatible.length !== v.stops.length;
      v = { ...v, stops: compatible };
    }
    if (!schema.safeParse(v).success) {
      say(
        t(
          "Выезд должен быть позже заезда. Максимум 365 ночей.",
          "Choose 1–365 nights.",
        ),
      );
      return;
    }
    back([...past.slice(-19), trip]);
    forward([]);
    set(v);
    say(
      removed
        ? t(
            "Условия изменились. Выберите новые тарифы или отмените изменение.",
            "Search changed. Choose new fares or undo.",
          )
        : "",
    );
  }
  function undo() {
    if (!past.length) return;
    set(past[past.length - 1]);
    back(past.slice(0, -1));
    forward([trip, ...future]);
    say("");
  }
  function redo() {
    if (!future.length) return;
    set(future[0]);
    forward(future.slice(1));
    back([...past, trip]);
    say("");
  }
  function add(p: Place, at?: number) {
    if (ids.includes(p.id)) return false;
    if (stops.length >= 10) {
      say(t("В маршруте уже 10 мест", "Trip limit is 10 stops"));
      return false;
    }
    commit(insert(trip, p, at));
    view(null);
    say(
      p.type === 1 && !route.some((v) => !v.type)
        ? t("Билет добавлен. Выберите отель.", "Ticket added. Choose a hotel.")
        : p.title + t(" · В маршруте", " · Added"),
    );
    return true;
  }
  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => say(""), 3200);
    return () => clearTimeout(id);
  }, [message]);
  const target =
    drag && drag.startsWith("p")
      ? byId[Number(drag.slice(1).split(":")[0])]
      : null;
  const issue = target
    ? calculate(insert(trip, target), en).conflicts.find(
        (x) => !bill.conflicts.includes(x),
      )
    : null;
  const warning = target?.type === 1 && !route.some((p) => !p.type);
  const state = target ? (issue ? "bad" : warning ? "warn" : "good") : "";
  const reference = route.find((p) => p.type === 0) || (live ? all[0] : all[5]);
  const distanceTo = (p: Place) => (reference ? km(reference, p) : 0);
  const results = all
    .filter(
      (p) =>
        p.capacity >= guests &&
        (!max || (p.offer?.data.price !== null && p.price <= +max)) &&
        (!stars || p.rating >= +stars) &&
        (!query ||
          [p.title, p.area, p.detail]
            .join(" ")
            .toLowerCase()
            .includes(query.toLowerCase())) &&
        (!kind ||
          (kind === "air" &&
            (p.offer?.data.provider === "air" || [2, 7].includes(p.id))) ||
          (kind === "train" &&
            (p.id === 3 ||
              ["rail", "train"].includes(p.offer?.data.provider ?? ""))) ||
          kind === String(p.id)),
    )
    .sort((a, b) =>
      sort === "price"
        ? a.price - b.price
        : sort === "near"
          ? distanceTo(a) - distanceTo(b)
          : sort === "rating"
            ? b.rating - a.rating
            : 0,
    );
  const filtered = results.filter((p) => tab === 3 || p.type === tab);
  const noResults = !filtered.length && !loading && (!live || validDates);
  const failedSearch = live && relevant.some((g) => g.failed);
  const hasFilters = !!(query || kind || stars || max);
  const renderListing = (p: Place, repeat = false) => (
    <Listing
      key={p.id}
      p={p}
      repeat={repeat}
      en={en}
      chosen={ids.includes(p.id)}
      more={() => view(p)}
      add={() => add(p)}
      active={focus === p.id}
      hover={hover}
      distance={distanceTo(p)}
    />
  );
  function reset() {
    cap("");
    rate("");
    search("");
    category("");
    order("");
  }
  function changeStart(date: string) {
    if (!date) return;
    const diff = Date.parse(date) - Date.parse(start);
    const shift = (d: string) =>
      new Date(Date.parse(d) + diff).toISOString().slice(0, 10);
    commit({
      ...trip,
      start: date,
      end: shift(end),
      stops: stops.map((s) => ({ ...s, date: shift(s.date) })),
    });
  }
  const notice = target
    ? issue ||
      (warning
        ? t("После билета выберите отель", "Pick a hotel next")
        : t("Отпустите на карте или в маршруте", "Drop on map or itinerary"))
    : message;
  const planProps = {
    trip,
    bill,
    en,
    commit,
    history: [!!past.length, !!future.length],
    undo,
    redo,
    state,
    startTrip: () => {
      pick(false);
      expand(2);
      requestAnimationFrame(() => {
        const sheet = sheetRef.current;
        sheet?.scrollTo(0, 0);
        sheet?.scrollIntoView({ block: "start" });
        sheet
          ?.querySelector<HTMLButtonElement>(".tabs [aria-pressed=true]")
          ?.focus({ preventScroll: true });
      });
    },
    book: () => {
      if (start < day()) {
        say(t("Обновите даты поездки", "Update travel dates"));
        document
          .querySelector<HTMLInputElement>('.filters input[type="date"]')
          ?.focus();
        return;
      }
      const unavailable = route.find((p) => p.capacity < guests);
      if (unavailable) {
        say(
          unavailable.title +
            t(
              " · Не хватает мест. Замените позицию.",
              " · Not enough places. Choose another option.",
            ),
        );
        return;
      }
      book(true);
    },
  };
  return (
    <MotionConfig reducedMotion="user">
      <main className="planner wrap pb-12" inert={!ready} aria-busy={!ready}>
        <h1 className="sr-only">{t("Планировщик поездки", "Trip planner")}</h1>
        {!live && (
          <p className="demoBar">
            {t("Деморежим · цены вымышлены", "Demo · sample prices")}{" "}
            <a href={en ? "/plan?lang=en" : "/plan"}>
              {t("К реальным предложениям", "View live offers")} ↗
            </a>
          </p>
        )}
        <div
          className={
            (mode ? "filters picking" : "filters") +
            (showOrigin ? " liveFilters" : "")
          }
        >
          {showOrigin && (
            <label>
              {t("Откуда", "From")}
              <CityChoice
                label={t("Откуда", "From")}
                en={en}
                value={origin}
                exclude={city}
                onChange={(origin) => commit({ ...trip, origin })}
              />
            </label>
          )}
          <label>
            {live ? t("Куда", "To") : t("Город", "City")}
            <CityChoice
              label={live ? t("Куда", "To") : t("Город", "City")}
              en={en}
              value={city}
              demo={!live}
              onChange={(destination) => {
                if (destination === city) return;
                commit({
                  ...trip,
                  city: destination,
                  origin: live
                    ? destination === origin
                      ? city
                      : origin
                    : undefined,
                  stops: [],
                });
                if (stops.length)
                  say(
                    t(
                      "Новый город. Предыдущий маршрут можно вернуть кнопкой отмены.",
                      "Undo to restore the previous city.",
                    ),
                  );
                area(null);
                freeze(null);
                reset();
                view(null);
              }}
            />
          </label>
          <label>
            {t("Заезд", "Check-in")}
            <input
              type="date"
              min={day()}
              value={start}
              onChange={(e) => changeStart(e.target.value)}
            />
          </label>
          <label>
            {t("Выезд", "Check-out")}
            <input
              type="date"
              min={start}
              value={end}
              onChange={(e) =>
                e.target.value && commit({ ...trip, end: e.target.value })
              }
            />
          </label>
          <label>
            {t("Гости", "Guests")}
            <Choice
              label={t("Гости", "Guests")}
              en={en}
              value={String(guests)}
              options={[1, 2, 3, 4].map((g) => ({
                value: String(g),
                label: String(g),
              }))}
              onChange={(n) => commit({ ...trip, guests: Number(n) })}
            />
          </label>
          <button
            className="btn"
            onClick={() => {
              freeze(bounds?.length ? bounds : null);
              pick(!mode);
            }}
          >
            {mode ? <MapIcon size={18} /> : <Layers size={18} />}
            {mode ? t("На карту", "Map") : t("Подбор", "Pick")}
          </button>
        </div>
        <DndContext
          id="planner"
          sensors={sensors}
          collisionDetection={(args) => {
            const over = pointerWithin(args);
            if (!args.pointerCoordinates) return closestCenter(args);
            return over.sort(
              (a, b) =>
                Number(String(b.id).startsWith("s")) -
                Number(String(a.id).startsWith("s")),
            );
          }}
          onDragStart={(e) => startDrag(String(e.active.id))}
          onDragCancel={() => startDrag(null)}
          onDragEnd={({ active, over }) => {
            startDrag(null);
            if (!over) return;
            const id = Number(String(active.id).slice(1).split(":")[0]),
              i = String(over.id).startsWith("s")
                ? ids.indexOf(Number(String(over.id).slice(1)))
                : -1;
            if (String(active.id).startsWith("p")) {
              if (byId[id]) add(byId[id], i < 0 ? undefined : i);
            } else if (i >= 0)
              commit({ ...trip, stops: arrayMove(stops, ids.indexOf(id), i) });
          }}
        >
          <div
            role="status"
            aria-live="polite"
            className={"notice " + (issue ? "text-error" : "")}
          >
            {notice && (
              <>
                {issue || warning ? (
                  <TriangleAlert size={18} />
                ) : (
                  <Check size={18} />
                )}
                {notice}
              </>
            )}
          </div>
          <div className={mode ? "workspace parked" : "workspace"} inert={mode}>
            <aside
              ref={sheetRef}
              onScroll={scrollResults}
              className={"panel sheet level" + sheet}
            >
              <button
                className="handleSheet"
                onPointerDown={(e) => {
                  e.currentTarget.dataset.start = String(e.clientY);
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerUp={(e) => {
                  const dy = e.clientY - Number(e.currentTarget.dataset.start);
                  if (Math.abs(dy) > 18) {
                    expand(Math.max(0, Math.min(2, sheet - Math.sign(dy))));
                    e.currentTarget.dataset.moved = "1";
                  }
                }}
                aria-label={t("Изменить высоту списка", "Resize results")}
                onClick={(e) => {
                  if (e.currentTarget.dataset.moved) {
                    delete e.currentTarget.dataset.moved;
                    return;
                  }
                  expand((sheet + 1) % 3);
                }}
              >
                <span />
              </button>
              <div className="searchBox">
                <Search size={18} />
                <Choice
                  label={t("Поиск", "Search")}
                  mode="search"
                  en={en}
                  value={query}
                  onChange={search}
                  placeholder={t("Место или адрес", "Place or address")}
                  options={Array.from(
                    new Map(
                      all.map((p) => [
                        p.title,
                        { value: p.title, label: p.title, hint: p.area },
                      ]),
                    ).values(),
                  )}
                />
                <button
                  aria-label={t("Фильтры", "Filters")}
                  aria-expanded={extra}
                  onClick={() => toggle(!extra)}
                >
                  <SlidersHorizontal size={19} />
                </button>
              </div>
              {extra && (
                <div className="extras">
                  <input
                    aria-label={t("Цена до", "Max price")}
                    type="number"
                    min={0}
                    value={max}
                    onChange={(e) => cap(e.target.value)}
                    placeholder={t("Цена до ₽", "Max ₽")}
                  />
                  <Choice
                    label={t("Рейтинг", "Rating")}
                    en={en}
                    value={stars}
                    onChange={rate}
                    options={[
                      { value: "", label: t("Рейтинг", "Rating") },
                      ...[4.6, 4.8, 4.9, 5].map((n) => ({
                        value: String(n),
                        label: "★ " + n + "+",
                      })),
                    ]}
                  />
                  <Choice
                    label={t("Сортировка", "Sort")}
                    en={en}
                    value={sort}
                    onChange={order}
                    options={[
                      { value: "", label: t("Сортировка", "Sort") },
                      { value: "price", label: t("Дешевле", "Price") },
                      { value: "near", label: t("Ближе", "Nearest") },
                      { value: "rating", label: t("Рейтинг", "Rating") },
                    ]}
                  />
                  <Choice
                    label={t("Категория", "Category")}
                    en={en}
                    value={kind}
                    onChange={category}
                    options={[
                      { value: "", label: t("Все", "All") },
                      ...(tab === 1
                        ? [
                            { value: "air", label: t("Самолёт", "Flight") },
                            { value: "train", label: t("Поезд", "Train") },
                          ]
                        : tab === 2
                          ? all
                              .filter((p) => p.type === 2)
                              .map((p) => ({
                                value: String(p.id),
                                label: p.title,
                              }))
                          : []),
                    ]}
                  />
                  <button className="underline" onClick={reset}>
                    {t("Сбросить", "Reset")}
                  </button>
                </div>
              )}
              <div className="tabs">
                {types(en).map((s, i) => (
                  <button
                    key={i}
                    aria-pressed={tab === i}
                    onClick={() => {
                      show(i);
                      category("");
                      say("");
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
              {live && (
                <div className="sourceStatus" role="status">
                  {!validDates
                    ? t(
                        "Выберите даты в ближайшие два года",
                        "Choose dates within the next two years",
                      )
                    : !noResults &&
                      relevant.map(
                        ({
                          source,
                          items,
                          loading: fetching,
                          failed,
                          retry,
                        }) => (
                          <span key={source}>
                            {providerName(
                              items[0]?.data.provider ?? source,
                              en,
                            )}{" "}
                            · {items.length > 0 && items.length}
                            {fetching ? (
                              items.length > 0 ? (
                                t(" · обновляем…", " · updating…")
                              ) : (
                                t("ищем…", "searching…")
                              )
                            ) : failed || !items.length ? (
                              <>
                                {failed
                                  ? items.length
                                    ? t(
                                        " · часть данных не обновилась",
                                        " · partial update failed",
                                      )
                                    : t("нет ответа", "unavailable")
                                  : t("нет предложений", "no results")}{" "}
                                <button onClick={retry}>
                                  {t("Повторить", "Retry")}
                                </button>
                              </>
                            ) : null}
                          </span>
                        ),
                      )}
                  {loading && filtered.length > 0 && (
                    <div className="searchProgress" />
                  )}
                  {loading && !filtered.length && !mode && (
                    <TravelLoader
                      title={
                        tab === 0
                          ? t("Ищем отели", "Finding hotels")
                          : tab === 1
                            ? t("Проверяем билеты", "Checking tickets")
                            : tab === 2
                              ? t("Ищем развлечения", "Finding activities")
                              : t("Подбираем варианты", "Finding options")
                      }
                    />
                  )}
                  {tab === 1 && (
                    <div className="transportFilter">
                      {["", "train", "air"].map((k, i) => (
                        <button
                          key={k}
                          aria-pressed={kind === k}
                          onClick={() => category(k)}
                        >
                          {
                            (en
                              ? ["All", "Train", "Flight"]
                              : ["Все", "Поезд", "Самолёт"])[i]
                          }
                        </button>
                      ))}
                    </div>
                  )}
                  {tab === 1 && (
                    <p>
                      {t(
                        "Выезд в день заезда. Цены без даты нужно уточнить у продавца.",
                        "Departure on check-in day. Confirm undated fares with the seller.",
                      )}
                    </p>
                  )}
                </div>
              )}
              <motion.div
                key={tab}
                ref={listRef}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {filtered.map((p) => renderListing(p))}
                {live && filtered.length > 0 && loading && !mode && (
                  <TravelLoader
                    compact
                    title={t("Проверяем предложения", "Checking offers")}
                  />
                )}
                {next && !loading && !noResults && (
                  <button className="secondary w-full" onClick={next.more}>
                    {t("Показать ещё", "Show more")}
                  </button>
                )}
                {repeat && filtered.length > 1 && (
                  <>
                    <div className="loopMark">
                      {t("Начало подборки", "Back to the first offers")}
                      <button
                        className="underline"
                        onClick={() => sheetRef.current?.scrollTo(0, 0)}
                      >
                        {t("К фильтрам", "Filters")}
                      </button>
                    </div>
                    <div ref={repeatRef}>
                      {filtered.slice(0, 6).map((p) => renderListing(p, true))}
                    </div>
                  </>
                )}
                {noResults && (
                  <div className="emptyResults" role="status">
                    <strong>
                      {failedSearch
                        ? t("Ошибка поиска", "Search failed")
                        : t("Ничего не найдено", "No results found")}
                    </strong>
                    <p className="my-3 text-sm">
                      {failedSearch
                        ? t(
                            "Не удалось получить предложения. Проверьте подключение и повторите поиск.",
                            "Couldn’t load offers. Check your connection and try again.",
                          )
                        : hasFilters
                          ? t(
                              "Измените запрос или сбросьте фильтры.",
                              "Try another search or clear the filters.",
                            )
                          : t(
                              "Попробуйте другие даты или выберите другой город.",
                              "Try different dates or choose another city.",
                            )}
                    </p>
                    <div className="flex flex-wrap gap-3">
                      {live && (
                        <button
                          className="secondary"
                          onClick={() => relevant.forEach((g) => g.retry())}
                        >
                          {t("Повторить", "Retry")}
                        </button>
                      )}
                      {hasFilters && (
                        <button className="underline" onClick={reset}>
                          {t("Сбросить фильтры", "Clear filters")}
                        </button>
                      )}
                      {next && !failedSearch && (
                        <button className="underline" onClick={next.more}>
                          {t("Показать ещё", "Show more")}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            </aside>
            <MapDrop
              sheet={sheet}
              city={city}
              en={en}
              places={live ? filtered : results}
              route={live ? route : line.map((id) => byId[id]).filter(Boolean)}
              active={focus}
              onHover={hover}
              onSelect={view}
              onBounds={area}
              pending={pending}
              state={state}
            />
          </div>
          {mode && (
            <Deck
              key={searchKey}
              loading={live && validDates && groups.some((g) => g.loading)}
              failed={live && validDates && groups.some((g) => g.failed)}
              retry={
                live &&
                validDates &&
                groups.some((g) => g.failed || !g.items.length)
                  ? () =>
                      groups
                        .filter((g) => g.failed || !g.items.length)
                        .forEach((g) => g.retry())
                  : undefined
              }
              more={(type) => {
                if (!selection && (type === 0 || type === 2))
                  groups[type === 0 ? 0 : 3].more();
              }}
              backToMap={() => pick(false)}
              places={results
                .filter(
                  (p) =>
                    !ids.includes(p.id) &&
                    (!selection || selection.includes(p.id)),
                )
                .sort(
                  (a, b) => Number(b.type === tab) - Number(a.type === tab),
                )}
              en={en}
              add={add}
              details={view}
              undo={undo}
            />
          )}
          <Timeline
            {...planProps}
            storageEnabled={storageEnabled}
            live={live}
          />
          <DragOverlay>
            {target && (
              <div className={`rounded-card p-5 tone${target.type}`}>
                {target.title} · {displayPrice(target, en)}
              </div>
            )}
          </DragOverlay>
        </DndContext>
        <div className="mobileNav">
          <button
            onClick={() => {
              pick(false);
              window.scrollTo(0, 0);
            }}
          >
            <MapIcon size={18} />
            {t("Карта", "Map")}
          </button>
          <button
            onClick={() => {
              freeze(bounds?.length ? bounds : null);
              pick(true);
              window.scrollTo(0, 0);
            }}
          >
            <Layers size={18} />
            {t("Подбор", "Pick")}
          </button>
          <a href="#route">
            <Route size={18} />
            {t("Маршрут", "Trip")} · {ids.length}
          </a>
        </div>
        {detail && (
          <Modal en={en} close={() => view(null)}>
            <h2 className="mb-5 text-2xl">{detail.title}</h2>
            <Image
              className="placePhoto rounded-card h-52 w-full object-cover"
              width={460}
              height={210}
              unoptimized={!!detail.offer}
              src={detail.photo}
              alt=""
            />
            {detail.offer ? (
              <>
                <p className="mt-4 font-mono text-lg">
                  {displayPrice(detail, en)}
                </p>
                <OfferInfo q={detail.offer.data} en={en} />
                {!detail.offer.data.image && (
                  <p className="mb-3 text-xs">
                    {t("Фото для примера", "Illustrative photo")}
                  </p>
                )}
              </>
            ) : (
              <>
                <p className="my-4">
                  ★ {detail.rating} · {detail.area} · {detail.info}
                </p>
                <p>
                  {money(detail.price)}{" "}
                  {detail.type === 0
                    ? t("за ночь", "per night")
                    : t("за гостя", "per guest")}
                </p>
                <p className="my-4 text-sm">
                  {km(reference, detail).toFixed(1)} {t("км от", "km from")} «
                  {reference.title}» ·{" "}
                  {t("Фото для примера", "Illustrative photo")}
                </p>
              </>
            )}
            <button
              className="btn"
              disabled={ids.includes(detail.id)}
              onClick={() => add(detail)}
            >
              {ids.includes(detail.id)
                ? t("Добавлено", "Added")
                : t("В маршрут", "Add")}
            </button>
          </Modal>
        )}
        {booking && live && (
          <Modal en={en} close={() => book(false)}>
            <h2 className="mb-4 text-2xl">
              {t("Бронирование", "Booking options")}
            </h2>
            <p>
              {t(
                "Выберите предложение. Бронь и оплата оформляются на сайте продавца.",
                "Choose an offer to confirm availability and pay on the seller’s website.",
              )}
            </p>
            {route.map((p) => (
              <div className="mt-4 border-t pt-4" key={p.id}>
                <b>
                  {p.title} · {displayPrice(p, en)}
                </b>
                <OfferInfo q={p.offer!.data} en={en} />
              </div>
            ))}
          </Modal>
        )}
        {booking && !live && (
          <Checkout trip={trip} en={en} close={() => book(false)} />
        )}
      </main>
    </MotionConfig>
  );
}
