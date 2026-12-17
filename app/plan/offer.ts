import { lastCity } from "./cities";
import { z } from "zod";

export const sources = ["hotel", "rail", "air", "place"] as const;
export type Source = (typeof sources)[number];
export const pageCount = { hotel: 3, rail: 1, air: 1, place: 3 } as const;
export const names = {
  hotel: "101Hotels",
  rail: "Яндекс Расписания",
  train: "Туту",
  air: "Авиасейлс",
  place: "Афиша",
};
const englishNames = {
  hotel: "101Hotels",
  rail: "Yandex Schedules",
  train: "Tutu",
  air: "Aviasales",
  place: "Afisha",
};
export function providerName(provider: keyof typeof names, en: boolean) {
  return (en ? englishNames : names)[provider];
}
const hosts = {
  hotel: "101hotels.com",
  rail: "travel.yandex.ru",
  train: "www.tutu.ru",
  air: "www.aviasales.ru",
  place: "www.afisha.ru",
};
export const quote = z
  .object({
    id: z.int().min(10).max(2147483647),
    provider: z.enum(["hotel", "rail", "train", "air", "place"]),
    city: z.int().min(0).max(lastCity),
    origin: z.int().min(0).max(lastCity).optional(),
    start: z.iso.date().optional(),
    end: z.iso.date().optional(),
    guests: z.int().min(1).max(4).optional(),
    title: z.string().trim().min(1).max(190),
    address: z.string().trim().min(1).max(240),
    detail: z.string().max(250),
    lat: z.number().min(40).max(83),
    lng: z.number().min(-180).max(180),
    price: z.number().positive().max(10000000).nullable(),
    rating: z.number().min(0).max(5).optional(),
    seats: z.int().positive().optional(),
    time: z.iso.time({ precision: -1 }).optional(),
    arrival: z.iso.date().optional(),
    url: z.url().max(1800),
    image: z.url().max(600).optional(),
    checked: z.iso.datetime(),
  })
  .refine((q) => {
    const u = new URL(q.url);
    if (
      u.protocol !== "https:" ||
      u.host !== hosts[q.provider] ||
      u.username ||
      u.password
    )
      return false;
    if (
      q.image &&
      !/^https:\/\/(s\.101hotelscdn\.ru\/uploads\/|s\d*\.afisha\.ru\/mediastorage\/)/.test(
        q.image,
      )
    )
      return false;
    return q.provider === "place" ? q.price === null : q.price !== null;
  });
export const signedQuote = z.object({
  data: quote,
  signature: z.string().regex(/^[a-f0-9]{64}$/),
});
export type Quote = z.infer<typeof quote>;
export type Offer = z.infer<typeof signedQuote>;
export const unit = (q: Quote, en: boolean) => {
  if (q.provider === "hotel") return en ? "entire stay" : "за весь срок";
  if (q.provider === "place") return en ? "check admission" : "уточнить вход";
  return q.provider === "rail"
    ? en
      ? "per passenger"
      : "за пассажира"
    : en
      ? "route minimum · no date"
      : "по направлению · без даты";
};
export const timestamp = (q: Quote, en: boolean) =>
  new Date(q.checked).toLocaleString(en ? "en-GB" : "ru-RU", {
    timeZone: "Europe/Moscow",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
