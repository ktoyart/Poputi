import { Choice } from "../../components/Choice";
import { Seller } from "./OfferInfo";
import { timestamp, unit } from "./offer";
import { useDroppable } from "@dnd-kit/core";
import { useSortable, SortableContext } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Plus,
  ArrowUp,
  ArrowDown,
  X,
  GripVertical,
  Undo2,
  Redo2,
  TriangleAlert,
  Download,
  Share2,
  Printer,
} from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Trip, Summary, selected } from "./model";
import { money } from "./catalog";
import { post } from "./Checkout";
function Row({
  id,
  en,
  children,
}: {
  id: number;
  en: boolean;
  children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: "s" + id });
  return (
    <div
      ref={setNodeRef}
      className="stop"
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <button
        className="touch-none"
        {...attributes}
        {...listeners}
        aria-label={en ? "Move" : "Переместить"}
      >
        <GripVertical size={18} />
      </button>
      {children}
    </div>
  );
}
export function Timeline({
  storageEnabled,
  trip,
  live,
  bill,
  en,
  commit,
  history,
  undo,
  redo,
  book,
  startTrip,
  state,
}: {
  trip: Trip;
  storageEnabled: boolean;
  live: boolean;
  bill: Summary;
  en: boolean;
  commit: (t: Trip) => void;
  history: boolean[];
  undo: () => void;
  redo: () => void;
  book: () => void;
  startTrip: () => void;
  state: string;
}) {
  const t = (r: string, e: string) => (en ? e : r);
  const { setNodeRef } = useDroppable({ id: "route" });
  const [link, set] = useState(""),
    [error, warn] = useState(false);
  const [saved, save] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    save("");
    set("");
  }, [trip]);
  const all = selected(trip, en);
  const stops = trip.stops;
  function move(i: number, n: number) {
    const a = stops.slice();
    a.splice(i + n, 0, ...a.splice(i, 1));
    commit({ ...trip, stops: a });
  }
  const groups = [...new Set(stops.map((s) => s.date))];
  const days = groups.map((date) => {
    const legs = bill.legs.filter((_, i) => stops[i + 1].date === date);
    return {
      date,
      km: legs.reduce((n, l) => n + l.distanceM, 0) / 1000,
      min: legs.reduce((n, l) => n + Math.ceil(l.durationSec / 60), 0),
    };
  });
  return (
    <section ref={setNodeRef} className={"panel timeline " + state} id="route">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto text-2xl">
          {t("Мой маршрут", "My trip")}
          {stops.length > 0 && (
            <span className="routeCount">{stops.length}</span>
          )}
          {!live && <span className="tag">{t("Демо", "Demo")}</span>}
        </h2>
        <button
          aria-label={t("Отменить", "Undo")}
          disabled={!history[0]}
          onClick={undo}
        >
          <Undo2 size={19} />
        </button>
        <button
          aria-label={t("Повторить изменение", "Redo")}
          disabled={!history[1]}
          onClick={redo}
        >
          <Redo2 size={19} />
        </button>
        <Choice
          label={t("Транспорт", "Transport")}
          en={en}
          value={trip.mode}
          onChange={(mode) => commit({ ...trip, mode: mode as Trip["mode"] })}
          options={[
            { value: "driving", label: t("На авто", "Driving") },
            { value: "walking", label: t("Пешком", "Walking") },
            { value: "cycling", label: t("На велосипеде", "Cycling") },
          ]}
        />
      </div>
      {!stops.length && (
        <div className="emptyRoute">
          <p>
            {t(
              "Перетащите карточку сюда или нажмите «В маршрут».",
              "Drag a card here or press Add.",
            )}
          </p>
          <button className="btn" onClick={startTrip}>
            <Plus size={18} />
            {t("Добавить первое место", "Add your first stop")}
          </button>
        </div>
      )}
      <SortableContext items={stops.map((s) => "s" + s.id)}>
        {stops.map((s, i) => {
          const p = all[s.id],
            leg = bill.legs[i - 1],
            d = days.find((x) => x.date === s.date)!;
          const edit = (change: Partial<typeof s>) =>
            commit({
              ...trip,
              stops: stops.map((a) =>
                a.id === s.id ? { ...a, ...change } : a,
              ),
            });
          return (
            <div key={s.id}>
              {stops[i - 1]?.date !== s.date && (
                <p className="my-4 font-bold">
                  {new Date(s.date).toLocaleDateString(en ? "en-GB" : "ru-RU", {
                    day: "numeric",
                    month: "long",
                  })}{" "}
                  · {d.km.toFixed(1)} {t("км", "km")} · {d.min}{" "}
                  {t("мин", "min")}
                </p>
              )}
              {leg && (
                <small>
                  ↳ {(leg.distanceM / 1000).toFixed(1)} {t("км", "km")} ·{" "}
                  {Math.ceil(leg.durationSec / 60)} {t("мин", "min")}
                </small>
              )}
              <Row en={en} id={s.id}>
                <div className="min-w-36 flex-1">
                  <span className={"tag tone" + p.type}>{p.category}</span>
                  <h3 className="mt-2">{p.title}</h3>
                  {p.offer && (
                    <>
                      <small className="my-1 block">
                        {unit(p.offer.data, en)} · {timestamp(p.offer.data, en)}{" "}
                        {en ? "MSK" : "мск"}
                      </small>
                      <Seller q={p.offer.data} en={en} />
                    </>
                  )}
                </div>
                <label>
                  {t("День", "Date")}
                  <input
                    type="date"
                    disabled={!!p.offer?.data.start}
                    value={s.date}
                    onChange={(e) =>
                      e.target.value && edit({ date: e.target.value })
                    }
                  />
                </label>
                <label>
                  {t("Начало", "Start")}
                  <input
                    type="time"
                    disabled={!!p.offer?.data.time}
                    value={s.time}
                    onChange={(e) =>
                      e.target.value && edit({ time: e.target.value })
                    }
                  />
                </label>
                <label>
                  {t("Минут", "Minutes")}
                  <input
                    key={s.minutes}
                    className="w-20"
                    type="number"
                    defaultValue={s.minutes}
                    min={5}
                    max={1440}
                    onBlur={(e) => {
                      if (e.target.value && e.target.validity.valid)
                        edit({ minutes: +e.target.value });
                      else e.target.value = String(s.minutes);
                    }}
                  />
                </label>
                <b className="font-mono">
                  {bill.items[i].unpriced
                    ? t("Цена не указана", "Price unknown")
                    : (live ? t("от ", "from ") : "") +
                      money(bill.items[i].price.amount)}
                </b>
                <div className="flex">
                  <button
                    aria-label={t("Выше", "Move up")}
                    disabled={!i}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp size={18} />
                  </button>
                  <button
                    aria-label={t("Ниже", "Move down")}
                    disabled={i === stops.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown size={18} />
                  </button>
                  <button
                    aria-label={t("Удалить", "Remove")}
                    onClick={() =>
                      commit({
                        ...trip,
                        stops: stops.filter((x) => x.id !== s.id),
                      })
                    }
                  >
                    <X size={18} />
                  </button>
                </div>
              </Row>
            </div>
          );
        })}
      </SortableContext>
      {stops
        .filter((s) => all[s.id].capacity < trip.guests)
        .map((s) => (
          <p key={s.id} role="alert" className="text-error my-3 flex gap-2">
            <TriangleAlert />
            {all[s.id].title} ·{" "}
            {t(
              "Недостаточно мест. Выберите другой вариант.",
              "Not enough places. Choose another option.",
            )}
          </p>
        ))}
      {bill.conflicts.map((msg, i) => (
        <p key={i} role="alert" className="text-error my-3 flex gap-2">
          <TriangleAlert />
          {msg}
        </p>
      ))}
      {stops.length > 0 && (
        <>
          <p className="my-4 text-sm">
            {t(
              "Расстояния и время в пути приблизительные. Для отеля укажите время на заселение.",
              "Estimated travel times. Hotel duration is check-in time.",
            )}
          </p>
          {live && (
            <p className="mb-4 text-sm">
              {t(
                "Итого по ценам на момент добавления. Места без цены в сумму не входят. Для билетов без даты время и точка прибытия примерные. Наличие и итоговую стоимость проверьте у продавца.",
                "Estimates at the time of adding. Unpriced venues excluded. Arrival times and locations for undated tickets are approximate. Confirm availability and prices with sellers.",
              )}
            </p>
          )}
          {!storageEnabled && (
            <p className="mb-3 text-sm">
              {t(
                "Маршрут хранится в этом браузере. Сохранение на сервере недоступно.",
                "Your trip is stored in this browser. Cloud saves are unavailable.",
              )}
            </p>
          )}
          <div className="tools">
            {storageEnabled && (
              <>
                <button
                  disabled={busy || !!saved}
                  onClick={async () => {
                    setBusy(true);
                    warn(false);
                    try {
                      const r = await post({ action: "draft", trip });
                      save(r.id);
                    } catch {
                      warn(true);
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {busy
                    ? t("Сохраняем…", "Saving…")
                    : saved
                      ? t("Сохранено", "Saved")
                      : t("Сохранить маршрут", "Save trip")}
                </button>
                {saved && (
                  <a
                    className="underline"
                    href={"/bookings" + (en ? "?lang=en" : "") + "#" + saved}
                  >
                    {t("Мои поездки", "My trips")}
                  </a>
                )}
                <button
                  onClick={async () => {
                    warn(false);
                    try {
                      const r = await post({ action: "share", trip });
                      const url =
                        location.origin +
                        "/trip/" +
                        r.id +
                        (en ? "?lang=en" : "");
                      set(url);
                      navigator.clipboard?.writeText(url).catch(() => {});
                    } catch {
                      warn(true);
                    }
                  }}
                >
                  <Share2 size={17} />
                  {t("Поделиться", "Share")}
                </button>
              </>
            )}
            <a
              download="trip.json"
              href={
                "data:application/json;charset=utf-8," +
                encodeURIComponent(JSON.stringify(bill, null, 2))
              }
            >
              <Download size={17} /> JSON
            </a>
            <button onClick={() => window.print()}>
              <Printer size={17} />
              {t("Печать", "Print")}
            </button>
          </div>
          {link && (
            <a href={link} className="block break-all underline">
              {link}
            </a>
          )}
          {error && (
            <p role="alert">
              {t("Не удалось сохранить маршрут", "Sharing failed")}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <motion.b
              key={bill.total.amount}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-mono text-3xl"
            >
              {live
                ? bill.total.amount
                  ? t("от ", "from ") + money(bill.total.amount)
                  : "—"
                : money(bill.total.amount)}
            </motion.b>
            {live ? (
              <button className="btn" onClick={book}>
                {t("К бронированию", "Booking options")}
              </button>
            ) : (
              <button disabled={!storageEnabled} className="btn" onClick={book}>
                {t("Оформить бронь", "Book")}
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
