import codes from "./city-codes.json";
import { centers as mapCenters, latin } from "../app/plan/cities";
import { createHash } from "node:crypto";
import { parse } from "node-html-parser";
import { quote, type Quote, type Source } from "../app/plan/offer";
import { cities } from "../app/plan/catalog";

export type Search = {
  page?: number;
  city: number;
  origin: number;
  start: string;
  end: string;
  guests: number;
};
// Provider codes share the stable indexes of cities.json.
const hotelCity = codes.map(
  ([, , slug], i) =>
    slug || latin(cities[i][0]).toLowerCase().replace(/ /g, "_"),
);
const afishaCity = codes.map(([, slug]) => slug);
const railway = cities.map(([name]) => latin(name).replace(/ /g, "_"));
const iata = codes.map(([code]) => code);
const settlements: Record<string, number> = {
  "Санкт-Петербург": 2,
  Москва: 213,
  Казань: 43,
  Сочи: 239,
  Екатеринбург: 54,
  "Нижний Новгород": 47,
  Калининград: 22,
  Краснодар: 35,
  Новосибирск: 65,
  Владивосток: 75,
  Самара: 51,
  Омск: 66,
  Уфа: 172,
  Красноярск: 62,
  Воронеж: 193,
  Пермь: 50,
  Волгоград: 38,
  Саратов: 194,
  "Ростов-на-Дону": 39,
  Челябинск: 56,
  Иркутск: 63,
  Тюмень: 55,
  Ярославль: 16,
  Владимир: 192,
  Тула: 15,
  Рязань: 11,
  Мурманск: 23,
  Архангельск: 20,
  Тверь: 14,
  Псков: 25,
  Анапа: 1107,
  Адлер: 11059,
  Хабаровск: 76,
  Оренбург: 48,
};
const yandex = cities.map(([name]) =>
  settlements[name] ? "c" + settlements[name] : "",
);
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
const centers = mapCenters.map(([lng, lat]) => [lat, lng]);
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
        ["", "/inexpensive", "/center"][(s.page ?? 1) - 1] +
        "?" +
        hotelParams(s)
      );
    case "place":
      return (
        "https://www.afisha.ru/" +
        afishaCity[s.city] +
        "/museum/" +
        (s.page && s.page > 1 ? `page${s.page}/` : "")
      );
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
  const add = (raw: Record<string, unknown>) => {
    let row = quote.safeParse(raw);
    // A changed CDN or a placeholder image should not discard a valid fare.
    if (!row.success && raw.image !== undefined)
      row = quote.safeParse({ ...raw, image: undefined });
    if (row.success && !rows.has(row.data.id)) rows.set(row.data.id, row.data);
  };
  return { add, values: () => Array.from(rows.values()) };
}
function numberValue(value: unknown) {
  if (typeof value === "number") return value;
  if (typeof value !== "string") return NaN;
  const normalized = value.replace(/\s/g, "").replace(",", ".");
  return /^\d+(?:\.\d+)?$/.test(normalized) ? Number(normalized) : NaN;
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
    const state = html.match(
      /window\.INITIAL_STATE\s*=\s*(\{[\s\S]*?\})\s*;(?=\s*(?:window\.|<\/script>|$))/,
    );
    if (!state) throw Error("Missing rail data");
    const segments = JSON.parse(state[1]).search?.segments;
    const classes: Record<string, string> = {
      sitting: "Сидячий",
      platzkarte: "Плацкарт",
      compartment: "Купе",
      suite: "СВ",
      soft: "Люкс",
    };
    if (!Array.isArray(segments)) throw Error("Missing segments");
    for (const seg of segments) {
      const dep = seg?.departureLocalDt,
        arr = seg?.arrivalLocalDt;
      if (
        seg?.transport?.code !== "train" ||
        typeof dep !== "string" ||
        !dep.startsWith(start + "T") ||
        typeof arr !== "string" ||
        !(Date.parse(arr) > Date.parse(dep)) ||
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
          !URL.canParse(url) ||
          new URL(url).searchParams.get("when") !== start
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
          seats: numberValue(fare.seats),
          time,
          arrival: arr.slice(0, 10),
          lat,
          lng,
          price: numberValue(fare.price?.value),
          url,
        });
      }
    }
    return values()
      .sort((a, b) => a.price! - b.price!)
      .slice(0, 100);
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
      const href = anchor?.getAttribute("href");
      if (!href || !URL.canParse(href, link)) continue;
      const hotel = new URL(href, link);
      const path = hotel.pathname;
      const price = el.querySelector(
        ".item-price [data-price-currency=RUB][data-price-value]",
      );
      if (
        hotel.origin !== "https://101hotels.com" ||
        !path.startsWith("/main/cities/" + hotelCity[city] + "/") ||
        !address ||
        !price
      )
        continue;
      const [lat, lng] = (address.getAttribute("data-hotel-coords") || "")
        .replace(/[\[\]]/g, "")
        .split(",")
        .map(Number);
      // Two cities can have the same name and hotel URL slug.
      const [y, x] = centers[city];
      if (Math.hypot(lat - y, (lng - x) * Math.cos((y * Math.PI) / 180)) > 0.9)
        continue;
      const params = hotelParams(s);
      const room = new URLSearchParams(
        anchor?.getAttribute("data-query_params") ||
          el.querySelector(".item-price a")?.getAttribute("data-query_params"),
      );
      for (const key of ["selected_room_id", "selected_placement_id"]) {
        const value = room.get(key) ?? hotel.searchParams.get(key);
        if (value && /^\d+$/.test(value)) params.set(key, value);
      }
      const rating = numberValue(
        el.querySelector(".rating-value")?.text.split("/")[0],
      );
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
        price: numberValue(price.getAttribute("data-price-value")),
        detail: clean(el.querySelector(".meal-type")?.text),
        rating: rating > 0 && rating <= 10 ? rating / 2 : undefined,
        image: el.querySelector("[itemprop=image]")?.getAttribute("src"),
        url: "https://101hotels.com" + path + "?" + params,
      });
    }
  } else if (provider === "place") {
    let recognized = false;
    for (const script of dom.querySelectorAll(
      'script[type="application/ld+json"]',
    )) {
      let data;
      try {
        data = JSON.parse(script.rawText);
      } catch {
        continue;
      }
      const graph = data?.["@graph"] ?? data;
      for (const place of Array.isArray(graph) ? graph : [graph]) {
        if (place?.["@type"] !== "Place") continue;
        recognized = true;
        if (
          typeof place.url !== "string" ||
          !place.url.startsWith(
            "https://www.afisha.ru/" + afishaCity[city] + "/",
          )
        )
          continue;
        add({
          ...base,
          id: id(place.url),
          lat: numberValue(place.geo?.latitude),
          lng: numberValue(place.geo?.longitude),
          title: place.name,
          address: place.address?.streetAddress,
          detail: "",
          price: null,
          image: place.image?.url ?? place.image,
          url: place.url,
        });
      }
    }
    if (!recognized && (s.page ?? 1) === 1) throw Error("Missing museum data");
  } else if (provider === "air") {
    const cards = dom.querySelectorAll(".airlineCard");
    if (!cards.length) throw Error("Missing airlines");
    for (const el of cards) {
      const name = clean(el.querySelector(".text")?.text),
        cost = el.querySelector(".price")?.text;
      const amount = cost?.match(/([\d\s]+(?:[.,]\d{1,2})?)\s*₽/);
      if (!name || !amount) continue;
      const [lat, lng] = airports[city] ?? centers[city];
      add({
        ...base,
        origin,
        id: id(link + name),
        title: name,
        address: route(s),
        lat,
        lng,
        price: numberValue(amount[1]),
        detail: clean(el.querySelector(".days")?.text),
        url: link,
      });
    }
  } else {
    const data = dom.querySelector("script[data-ti=product-markup]");
    if (!data) throw Error("Missing train data");
    const product = JSON.parse(data.rawText);
    if (product.offers?.priceCurrency !== "RUB") return [];
    for (const fare of product.offers.offers || []) {
      const train = fare?.itemOffered;
      if (train?.["@type"] !== "TrainTrip" || !train.trainNumber) continue;
      const [lat, lng] = centers[city];
      add({
        ...base,
        origin,
        id: id(link + train.trainNumber + fare.category),
        title: "Поезд " + train.trainNumber + " · " + fare.category,
        address: route(s),
        detail: train.arrivalStation?.name ?? "",
        price: numberValue(fare.price),
        lat,
        lng,
        url: link,
      });
    }
  }
  return values().slice(0, 100);
}

const cache = new Map<string, { until: number; result: Promise<Quote[]> }>();
async function load(provider: Source | "train", s: Search) {
  const response = await fetch(sourceURL(provider, s), {
    signal: AbortSignal.timeout(provider === "hotel" ? 18_000 : 10_500),
    cache: "no-store",
    redirect: "error",
    headers: { "User-Agent": "Poputi/1.0 (educational travel planner)" },
  });
  if (response.status === 404) return [];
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
  // Share in-flight requests, but allow an immediate retry after an error or empty result.
  function evict() {
    if (cache.get(key) === entry) cache.delete(key);
  }
  result.then((rows) => {
    if (!rows.length) evict();
  }, evict);
  return result;
}
export async function offers(provider: Source, s: Search) {
  if (provider === "air" && (!iata[s.origin] || !iata[s.city])) return [];
  if (provider === "place" && !afishaCity[s.city]) return [];
  if (provider !== "rail") return search(provider, s);
  if (!yandex[s.origin] || !yandex[s.city]) return search("train", s);
  const dated = await search("rail", s).catch(() => []);
  return dated.length ? dated : search("train", s);
}
