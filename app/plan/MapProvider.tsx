"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { ArrowUpRight, MapPin, Tags } from "lucide-react";
import { type Place, cities } from "./catalog";

const PriceMap = dynamic(() => import("./PriceMap"), { ssr: false });
export interface MapProvider {
  city: number;
  sheet: number;
  en: boolean;
  places: Place[];
  route: Place[];
  active: number | null;
  onHover: (id: number | null) => void;
  onSelect: (p: Place) => void;
  onBounds: (ids: number[] | null) => void;
  pending: boolean;
}

const centers = [
  [30.33, 59.937],
  [37.618, 55.754],
  [49.113, 55.79],
];
function mapLinks({ city, route, places, en }: MapProvider) {
  const stops = route.length ? route : places;
  const points = Array.from(new Set(stops.map((p) => p.lng + "," + p.lat)));
  let center = centers[city],
    zoom = 12;
  if (route.length) {
    const x = route.map((p) => p.lng),
      y = route.map((p) => p.lat);
    const width = Math.max(...x) - Math.min(...x),
      height = Math.max(...y) - Math.min(...y);
    center = [Math.min(...x) + width / 2, Math.min(...y) + height / 2];
    // Allow room for the controls on a narrow phone.
    zoom = Math.max(
      8,
      Math.min(14, Math.floor(Math.log2(250 / Math.max(width, height * 3)))),
    );
  }
  const query = new URLSearchParams({
    ll: center.join(","),
    z: String(zoom),
    lang: en ? "en_US" : "ru_RU",
  });
  if (points.length) query.set("pt", points.join("~"));
  const embed = "https://yandex.ru/map-widget/v1/?" + query;
  if (route.length > 1) {
    query.delete("pt");
    query.set("rtext", route.map((p) => p.lat + "," + p.lng).join("~"));
  }
  return { embed, external: "https://yandex.ru/maps/?" + query };
}

export default function CityMap(props: MapProvider) {
  const [prices, setPrices] = useState(false);
  const { en, city, route, sheet, onBounds } = props;
  const { embed, external } = mapLinks(props);
  const label = en ? "Yandex Maps" : "Яндекс Карты";
  const link =
    route.length > 1
      ? en
        ? "Open itinerary"
        : "Открыть маршрут"
      : en
        ? "Open map"
        : "Открыть карту";
  return (
    <>
      <div className="mapSwitch">
        <button
          aria-pressed={!prices}
          onClick={() => {
            onBounds(null);
            setPrices(false);
          }}
        >
          <MapPin size={16} />
          {label}
        </button>
        <button aria-pressed={prices} onClick={() => setPrices(true)}>
          <Tags size={16} />
          {en ? "Prices" : "Цены"}
        </button>
        <a
          aria-label={link + " · " + label}
          title={link}
          href={external}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>{link}</span>
          <ArrowUpRight size={18} />
        </a>
      </div>
      <div className={"mapViewport sheet" + sheet}>
        {prices ? (
          <PriceMap {...props} sheet={0} />
        ) : (
          <iframe
            title={label + " · " + cities[city][Number(en)]}
            src={embed}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="geolocation"
          />
        )}
      </div>
    </>
  );
}
