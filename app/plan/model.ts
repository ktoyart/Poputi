import { lastCity, demoCount } from "./cities";
import { z } from "zod";
import { signedQuote, names } from "./offer";
import { fromOffer, items, km, cities, Place } from "./catalog";
const stop = z.object({
  id: z.int().min(0).max(2147483647),
  offer: signedQuote.optional(),
  date: z.iso.date(),
  time: z.iso.time({ precision: -1 }),
  minutes: z.int().min(5).max(1440),
});
export const schema = z
  .object({
    origin: z.int().min(0).max(lastCity).optional(),
    city: z.int().min(0).max(lastCity),
    start: z.iso.date(),
    end: z.iso.date(),
    guests: z.int().min(1).max(4),
    mode: z.enum(["driving", "walking", "cycling"]),
    stops: z.array(stop).max(10),
  })
  .refine(
    (t) =>
      t.start < t.end &&
      t.origin !== t.city &&
      +new Date(t.end) - +new Date(t.start) <= 86400000 * 365 &&
      t.stops.every((s) => {
        if (!s.offer)
          return (
            t.city < demoCount &&
            s.id <= 9 &&
            t.stops.every((other) => !other.offer)
          );
        const q = s.offer.data;
        return (
          s.id === q.id &&
          q.city === t.city &&
          (!q.seats || q.seats >= t.guests) &&
          (!q.start || q.start === t.start) &&
          (!q.end || q.end === t.end) &&
          (!q.guests || q.guests === t.guests) &&
          (q.origin === undefined ||
            q.origin === (t.origin ?? (t.city === 1 ? 0 : 1)))
        );
      }) &&
      new Set(t.stops.map((s) => s.id)).size === t.stops.length,
  );
export type Trip = z.infer<typeof schema>;
export const contacts = z.object({
  names: z.array(z.string().trim().min(3).max(80)).min(1).max(4),
  email: z.email().max(254),
  consent: z.literal(true),
});
export const day = (offset = 0) =>
  new Date(Date.now() + 10800000 + offset * 86400000)
    .toISOString()
    .slice(0, 10);
export const fresh = (city = 0): Trip => ({
  city,
  start: day(7),
  end: day(9),
  guests: 1,
  mode: "driving",
  stops: [],
});
export function insert(t: Trip, p: Place, at?: number) {
  const stops = t.stops.slice();
  if (stops.some((s) => s.id === p.id)) return t;
  const idx = at ?? (p.type === 1 ? 0 : stops.length);
  stops.splice(idx, 0, {
    id: p.id,
    offer: p.offer,
    date: p.offer?.data.arrival ?? t.start,
    time: p.time,
    minutes: p.minutes,
  });
  return { ...t, stops };
}
export const sample = (city: number) =>
  [3, 0, [4, 5, 9][city]].reduce(
    (t, id) => insert(t, items(city, false)[id]),
    fresh(city),
  );
const rub = (amount: number) => ({
  amount: Math.round(amount * 100) / 100,
  currency: "RUB",
});
export function selected(t: Trip, en: boolean): Record<number, Place> {
  const all = t.city < demoCount ? items(t.city, en) : [];
  return Object.fromEntries(
    t.stops.map((s) => [s.id, s.offer ? fromOffer(s.offer, en) : all[s.id]]),
  );
}
export function calculate(t: Trip, en = false) {
  const all = selected(t, en),
    nights = Math.max(1, (Date.parse(t.end) - Date.parse(t.start)) / 86400000);
  const entries = t.stops.map((s, position) => {
    const p = all[s.id],
      startAt = s.date + "T" + s.time + ":00+03:00";
    return {
      id: "it_" + s.id,
      type: ["hotel", "ticket", "activity"][p.type],
      title: p.title,
      position,
      startAt,
      endAt:
        p.type === 0
          ? t.end + "T12:00:00+03:00"
          : new Date(Date.parse(startAt) + 60000 * s.minutes).toISOString(),
      lat: p.lat,
      lng: p.lng,
      providerId: p.offer
        ? names[p.offer.data.provider]
        : ["mock-hotels", "mock-transit", "mock-fun"][p.type],
      externalId: "c" + t.city + "-" + s.id,
      price: rub(p.price * (p.type === 0 ? (p.offer ? 1 : nights) : t.guests)),
      unpriced: p.offer?.data.price === null,
      url: p.offer?.data.url,
      packageId: "pkg_1",
    };
  });
  const legs = entries.slice(1).map((p, i) => {
    const distanceM = Math.round(
      km(all[t.stops[i].id], all[t.stops[i + 1].id]) * 1250,
    );
    return {
      from: entries[i].id,
      to: p.id,
      mode: t.mode,
      distanceM,
      durationSec: Math.ceil(
        (distanceM * 3.6) / { walking: 4.8, cycling: 15, driving: 32 }[t.mode],
      ),
    };
  });
  const conflicts: string[] = [];
  const hotel = entries.find((p) => p.type === "hotel");
  if (entries.filter((p) => p.type === "hotel").length > 1)
    conflicts.push(
      en
        ? "Multiple hotels for the same dates"
        : "Несколько отелей на одни даты",
    );
  entries.forEach((p, i) => {
    const s = t.stops[i],
      name = p.title + " — ";
    if (
      s.date < t.start ||
      s.date > t.end ||
      (p.type === "hotel" && s.date >= t.end) ||
      (p.type === "ticket" &&
        hotel &&
        (s.date < hotel.startAt.slice(0, 10) || s.date >= t.end))
    )
      conflicts.push(name + (en ? "outside stay" : "вне периода проживания"));
    if (!s.offer && hotel && p.type === "ticket" && s.time > "22:00")
      conflicts.push(
        name +
          (en
            ? "reception closes at 22:00"
            : "стойка регистрации закрывается в 22:00"),
      );
    for (let j = 0; j < i; j++) {
      const diff =
        (Date.parse(p.startAt) - Date.parse(entries[j].startAt)) / 60000;
      if (diff < t.stops[j].minutes && diff > -s.minutes)
        conflicts.push(
          name +
            (en ? "overlaps with " : "пересекается с «") +
            entries[j].title +
            (en ? "" : "»"),
        );
      else if (
        j === i - 1 &&
        diff < t.stops[j].minutes + legs[j].durationSec / 60
      )
        conflicts.push(
          name +
            (en
              ? "check sequence and transfer time"
              : "проверьте порядок и время на дорогу"),
        );
    }
  });
  return {
    id: "trp_" + t.city + "_" + t.start,
    title: cities[t.city][+en],
    startDate: t.start,
    endDate: t.end,
    guests: t.guests,
    items: entries,
    legs,
    conflicts,
    total: rub(entries.reduce((n, p) => n + p.price.amount, 0)),
  };
}
export type Summary = ReturnType<typeof calculate>;
