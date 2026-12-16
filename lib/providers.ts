import { createHash } from "node:crypto";
import { parse } from "node-html-parser";
import { quote, type Quote, type Source } from "../app/plan/offer";
import { cities } from "../app/plan/catalog";

export type Search = {
  city: number;
  origin: number;
  start: string;
  end: string;
  guests: number;
};
const hotelCity = ["sankt-peterburg", "moskva", "kazan"];
const afishaCity = ["spb", "msk", "kazan"];
const railway = ["Sankt-Peterburg", "Moskva", "Kazan"];
const iata = ["LED", "MOW", "KZN"];
const yandex = ["c2", "c213", "c43"];
const ruDate = (d: string) => d.split("-").reverse().join(".");
const id = (key: string) =>
  10 + (createHash("sha256").update(key).digest().readUInt32BE() % 2000000000);
const clean = (s?: string) => s?.replace(/\s+/g, " ").trim() || "";
const route = (s: Search) => cities[s.origin][0] + " → " + cities[s.city][0];
const stations: Record<string, [number, number]> = {
  "9602494": [59.9302, 30.3622],
  "9602499": [59.9322, 30.4415],
  "2006004": [55.7764, 37.6553],
  "9879173": [55.8031, 37.7466],
  "2000007": [55.7435, 37.5661],
  "2000003": [55.7737, 37.6563],
  "9623141": [55.788, 49.1002],
  "9612620": [55.8408, 49.0818],
};
const centers = [
  [59.936, 30.325],
  [55.755, 37.618],
  [55.791, 49.112],
];
const airports = [[59.8, 30.263], centers[1], [55.606, 49.278]];
function hotelParams(s: Search) {
  return new URLSearchParams({
    in: ruDate(s.start),
    out: ruDate(s.end),
    adults: String(s.guests),
  });
}
export function sourceURL(k: Source | "train", s: Search) {
  switch (k) {
    case "hotel":
      return (
        "https://101hotels.com/main/cities/" +
        hotelCity[s.city] +
        "?" +
        hotelParams(s)
      );
    case "place":
      return "https://www.afisha.ru/" + afishaCity[s.city] + "/museum/";
    case "air":
      return (
        "https://www.aviasales.ru/routes/" +
        iata[s.origin].toLowerCase() +
        "/" +
        iata[s.city].toLowerCase()
      );
    case "rail":
      return (
        "https://rasp.yandex.ru/search/train/?" +
        new URLSearchParams({
          fromId: yandex[s.origin],
          toId: yandex[s.city],
          when: s.start,
        })
      );
    case "train":
      return (
        "https://www.tutu.ru/poezda/" +
        railway[s.origin] +
        "/" +
        railway[s.city] +
        "/"
      );
  }
}
function collect() {
  const rows = new Map<number, Quote>();
  const add = (raw: unknown) => {
    const row = quote.safeParse(raw);
    if (row.success) rows.set(row.data.id, row.data);
  };
  return { add, values: () => Array.from(rows.values()) };
}
export function parsePage(
  provider: Source | "train",
  html: string,
  s: Search,
  checked: string,
) {
  const { city, origin, start, end, guests } = s;
  const { add, values } = collect();
  const link = sourceURL(provider, s);
  const base = { provider, city, checked };
  if (provider === "rail") {
    const state = html.match(/window\.INITIAL_STATE\s*=\s*(\{[^\n]+\});/);
    if (!state) return [];
    const segments = JSON.parse(state[1]).search?.segments;
    const classes: Record<string, string> = {
      sitting: "Сидячий",
      platzkarte: "Плацкарт",
      compartment: "Купе",
      suite: "СВ",
      soft: "Люкс",
    };
    if (!Array.isArray(segments)) return [];
    for (const seg of segments) {
      const dep = seg.departureLocalDt,
        arr = seg.arrivalLocalDt;
      if (
        seg.transport?.code !== "train" ||
        !dep?.startsWith(start + "T") ||
        !arr ||
        seg.isGone ||
        seg.cancelType ||
        "c" + seg.stationFrom?.settlementId !== yandex[origin] ||
        "c" + seg.stationTo?.settlementId !== yandex[city]
      )
        continue;
      const [lat, lng] = stations[seg.stationTo.id] || centers[city];
      for (const key of Object.keys(classes)) {
        const fare = seg.tariffs?.classes?.[key];
        if (
          !fare ||
          fare.price?.currency !== "RUB" ||
          !(fare.seats >= guests) ||
          !fare.orderUrl
        )
          continue;
        const url = String(fare.orderUrl).replaceAll("&amp;", "&");
        if (
          !url.startsWith("https://travel.yandex.ru/trains/order/") ||
          !url.includes("when=" + start)
        )
          continue;
        const time = arr.slice(11, 16);
        add({
          ...base,
          origin,
          start,
          id: id([link, seg.number, dep, key].join(":")),
          title: "Поезд " + seg.number + " · " + classes[key],
          address: seg.stationTo.title,
          detail:
            seg.stationFrom.title +
            " " +
            dep.slice(11, 16) +
            " → " +
            seg.stationTo.title +
            " " +
            time +
            (arr.slice(0, 10) !== start
              ? " · " + ruDate(arr.slice(0, 10))
              : ""),
          seats: fare.seats,
          time,
          arrival: arr.slice(0, 10),
          lat,
          lng,
          price: fare.price.value,
          url,
        });
      }
    }
    return values()
      .sort((a, b) => a.price! - b.price!)
      .slice(0, 50);
  }
  const dom = parse(html);
  if (provider === "hotel") {
    if (
      dom.querySelector("#arrival_date")?.getAttribute("value") !==
        ruDate(start) ||
      dom.querySelector("#departure_date")?.getAttribute("value") !==
        ruDate(end) ||
      dom
        .querySelector(".number-adults option[selected]")
        ?.getAttribute("value") !== String(guests)
    )
      throw Error("Provider did not confirm search parameters");
    for (const el of dom.querySelectorAll("li.item[itemtype]")) {
      const anchor = el.querySelector("[itemprop=url]"),
        address = el.querySelector("[data-hotel-coords]");
      const path = anchor?.getAttribute("href");
      const price = el.querySelector(
        ".item-price [data-price-currency=RUB][data-price-value]",
      );
      if (
        !path?.startsWith("/main/cities/" + hotelCity[city] + "/") ||
        !address ||
        !price
      )
        continue;
      const [lat, lng] = (address.getAttribute("data-hotel-coords") || "")
        .replace(/[\[\]]/g, "")
        .split(",")
        .map(Number);
      const params = hotelParams(s);
      const room = new URLSearchParams(
        anchor?.getAttribute("data-query_params"),
      );
      for (const key of ["selected_room_id", "selected_placement_id"]) {
        const value = room.get(key);
        if (value && /^\d+$/.test(value)) params.set(key, value);
      }
      const rating = parseFloat(el.querySelector(".rating-value")?.text || "");
      add({
        ...base,
        start,
        end,
        guests,
        id: id(path),
        lat,
        lng,
        title: clean(anchor?.text),
        address: clean(el.querySelector("[itemprop=streetAddress]")?.text),
        price: Number(
          price.getAttribute("data-price-value")?.replace(",", "."),
        ),
        detail: clean(el.querySelector(".meal-type")?.text),
        rating: rating ? rating / 2 : undefined,
        image: el.querySelector("[itemprop=image]")?.getAttribute("src"),
        url: "https://101hotels.com" + path + "?" + params,
      });
    }
  } else if (provider === "place") {
    const data = dom.querySelector('script[type="application/ld+json"]');
    if (!data) return [];
    for (const place of JSON.parse(data.rawText)["@graph"] || []) {
      if (
        place["@type"] !== "Place" ||
        !place.geo ||
        !place.url?.startsWith(
          "https://www.afisha.ru/" + afishaCity[city] + "/",
        )
      )
        continue;
      add({
        ...base,
        id: id(place.url),
        lat: place.geo.latitude,
        lng: place.geo.longitude,
        title: place.name,
        address: place.address?.streetAddress,
        detail: "",
        price: null,
        image: place.image?.url,
        url: place.url,
      });
    }
  } else if (provider === "air") {
    for (const el of dom.querySelectorAll(".airlineCard")) {
      const name = clean(el.querySelector(".text")?.text),
        cost = el.querySelector(".price")?.text;
      if (!name || !cost?.includes("₽")) continue;
      const [lat, lng] = airports[city];
      add({
        ...base,
        origin,
        id: id(link + name),
        title: name,
        address: route(s),
        lat,
        lng,
        price: Number(cost.replace(/\D/g, "")),
        detail: clean(el.querySelector(".days")?.text),
        url: link,
      });
    }
  } else {
    const data = dom.querySelector("script[data-ti=product-markup]");
    if (!data) return [];
    const product = JSON.parse(data.rawText);
    if (product.offers?.priceCurrency !== "RUB") return [];
    for (const fare of product.offers.offers || []) {
      const train = fare.itemOffered;
      if (train?.["@type"] !== "TrainTrip" || !train.trainNumber) continue;
      const [lat, lng] = centers[city];
      add({
        ...base,
        origin,
        id: id(link + train.trainNumber + fare.category),
        title: "Поезд " + train.trainNumber + " · " + fare.category,
        address: route(s),
        detail: train.arrivalStation?.name,
        price: fare.price,
        lat,
        lng,
        url: link,
      });
    }
  }
  return values().slice(0, 24);
}

const cache = new Map<string, { until: number; result: Promise<Quote[]> }>();
async function load(provider: Source | "train", s: Search) {
  const response = await fetch(sourceURL(provider, s), {
    signal: AbortSignal.timeout(10500),
    cache: "no-store",
    redirect: "error",
    headers: { "User-Agent": "Poputi/1.0 (educational travel planner)" },
  });
  if (!response.ok) throw Error("Unavailable");
  const html = await response.text();
  if (html.length > 4_000_000) throw Error("Oversized document");
  return parsePage(provider, html, s, new Date().toISOString());
}
function search(provider: Source | "train", s: Search) {
  const now = Date.now(),
    key = sourceURL(provider, s) + (provider === "rail" ? ":" + s.guests : "");
  const found = cache.get(key);
  if (found && found.until > now) return found.result;
  const result = load(provider, s);
  if (cache.size >= 100) cache.delete(cache.keys().next().value!);
  const entry = { until: now + 300000, result };
  cache.set(key, entry);
  result.then(
    (rows) => {
      if (!rows.length) entry.until = now + 30000;
    },
    () => {
      entry.until = now + 30000;
    },
  );
  return result;
}
export async function offers(provider: Source, s: Search) {
  if (provider !== "rail") return search(provider, s);
  const dated = await search("rail", s).catch(() => []);
  return dated.length ? dated : search("train", s);
}
