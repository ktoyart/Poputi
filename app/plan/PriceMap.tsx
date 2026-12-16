"use client";
import { useEffect, useRef, useState } from "react";
import {
  Map,
  NavigationControl,
  GeolocateControl,
  GeoJSONSource,
  LngLatBounds,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  TrainFront,
  BedDouble,
  Plane,
  Ticket,
  Check,
  Scan,
  Layers,
} from "lucide-react";
import { motion } from "framer-motion";
import { displayPrice, type Place, types } from "./catalog";
import type { MapProvider } from "./MapProvider";
const xy = (p: Place): [number, number] => [p.lng, p.lat];
type Mark = {
  id: number;
  x: number;
  y: number;
  count: number;
  coords: [number, number];
};
export default function PriceMap({
  city,
  en,
  places,
  route,
  active,
  onHover,
  onSelect,
  onBounds,
  pending,
}: MapProvider) {
  const root = useRef<HTMLDivElement>(null),
    [map, setMap] = useState<Map>(),
    [offline, fail] = useState(false),
    [marks, draw] = useState<Mark[]>([]),
    [hidden, hide] = useState<number[]>([]),
    [open, toggle] = useState(false);
  const center: [number, number] = [
    [30.33, 59.937],
    [37.618, 55.754],
    [49.113, 55.79],
  ][city] as [number, number];
  useEffect(() => {
    let m: Map;
    try {
      m = new Map({
        container: root.current!,
        center,
        zoom: window.innerWidth < 1024 ? 11.25 : 12.15,
        style: {
          version: 8,
          sources: {
            base: {
              type: "raster",
              tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
              tileSize: 256,
              maxzoom: 19,
              attribution:
                '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
            },
          },
          layers: [
            {
              id: "floor",
              type: "background",
              paint: { "background-color": "#fff1eb" },
            },
            {
              id: "map",
              type: "raster",
              source: "base",
              paint: { "raster-saturation": -0.44, "raster-opacity": 0.83 },
            },
          ],
        },
      });
    } catch {
      fail(true);
      return;
    }
    let ok = false;
    const watchdog = setTimeout(() => {
      if (!ok) fail(true);
    }, 8500);
    m.addControl(new NavigationControl()).addControl(
      new GeolocateControl({ trackUserLocation: false }),
    );
    m.on("sourcedata", (e) => {
      if (e.sourceId === "base" && e.sourceDataType === "content") {
        ok = true;
        fail(false);
      }
    });
    m.on("style.load", () => {
      m.addSource("points", {
        type: "geojson",
        cluster: true,
        clusterMaxZoom: 16,
        clusterRadius: 55,
        data: { type: "FeatureCollection", features: [] },
      });
      m.addLayer({
        id: "anchors",
        source: "points",
        type: "circle",
        paint: { "circle-opacity": 0 },
      });
      m.addSource("path", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      m.addLayer({
        id: "route",
        type: "line",
        source: "path",
        paint: {
          "line-color": "#f45813",
          "line-width": 5,
          "line-dasharray": [2, 1.3],
        },
      });
      setMap(m);
    });
    let last = "";
    m.on("render", () => {
      if (!m.getSource("points")) return;
      const unique = new globalThis.Map<number, Mark>();
      for (const f of m.querySourceFeatures("points")) {
        if (f.geometry.type !== "Point") continue;
        const coords = f.geometry.coordinates as [number, number],
          { x, y } = m.project(coords),
          id = f.properties.cluster
            ? -f.properties.cluster_id
            : f.properties.id;
        if (
          x > -10 &&
          y > -10 &&
          x < m.getContainer().clientWidth + 10 &&
          y < m.getContainer().clientHeight + 10
        )
          unique.set(id, {
            id,
            x,
            y,
            count: f.properties.point_count || 1,
            coords,
          });
      }
      const list = Array.from(unique.values()),
        key = JSON.stringify(list);
      if (last !== key) {
        last = key;
        draw(list);
      }
    });
    return () => {
      clearTimeout(watchdog);

      m.remove();
    };
  }, [city]);
  const visible = places.filter((p) => !hidden.includes(p.type));
  useEffect(() => {
    if (!map) return;
    const update = () =>
      onBounds(
        places.filter((p) => map.getBounds().contains(xy(p))).map((p) => p.id),
      );
    update();
    map.on("moveend", update);
    return () => {
      map.off("moveend", update);
    };
  }, [map, places.map((p) => p.id).join(","), onBounds]);
  const ids = visible.map((p) => p.id).join(",");
  useEffect(() => {
    if (!map) return;
    (map.getSource("points") as GeoJSONSource).setData({
      type: "FeatureCollection",
      features: visible.map((p) => ({
        type: "Feature",
        properties: { id: p.id },
        geometry: { type: "Point", coordinates: xy(p) },
      })),
    });
  }, [map, ids]);
  useEffect(() => {
    if (!map) return;
    (map.getSource("path") as GeoJSONSource).setData({
      type: "FeatureCollection",
      features:
        route.length < 2
          ? []
          : [
              {
                type: "Feature",
                properties: {},
                geometry: { type: "LineString", coordinates: route.map(xy) },
              },
            ],
    });
    map.setPaintProperty("route", "line-opacity", pending ? 0.4 : 1);
  }, [map, route.map((p) => p.id).join(","), pending]);
  function padding(m: Map) {
    const w = m.getContainer().clientWidth,
      h = m.getContainer().clientHeight;
    const compact = window.innerWidth < 1024;
    return {
      top: compact ? 62 : 70,
      left: Math.min(w * 0.16, 72),
      right: Math.min(w * 0.2, 94),
      bottom: compact ? Math.min(h * 0.25, 55) : 76,
    };
  }
  useEffect(() => {
    if (!map) return;
    const adjust = () => {
      map.resize();
      map.easeTo({
        padding: padding(map),
        duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 0
          : 260,
      });
    };
    adjust();
    const observer = new ResizeObserver(() => map.resize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  useEffect(() => {
    if (!map || !route.length || pending) return;

    if (route.some((stop) => !map.getBounds().contains(xy(stop)))) fit();
  }, [map, pending, route.map((p) => p.id).join(",")]);
  function fit() {
    if (!map) return;
    const group = route.length ? route : places;
    if (!group.length) return;
    const b = new LngLatBounds();
    group.forEach((p) => b.extend(xy(p)));
    map.fitBounds(b, {
      padding: 0,
      maxZoom: 14,
      duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : 550,
    });
  }
  return (
    <>
      <div className="absolute inset-0" ref={root} />
      {offline && (
        <div className="rounded-card absolute top-20 left-2 z-2 max-w-56 bg-white p-3 text-xs">
          {en
            ? "Map unavailable. Use the list."
            : "Карта недоступна. Выбирайте места из списка."}
        </div>
      )}
      {marks.map((m) => {
        const p = places.find((a) => a.id === m.id),
          Icon =
            p &&
            (p.type === 1 && p.offer && p.offer.data.provider !== "air"
              ? TrainFront
              : [BedDouble, Plane, Ticket][p.type]);
        if (!p && m.count === 1) return null;
        return (
          <button
            key={m.id}
            style={{ left: m.x, top: m.y }}
            title={p?.title}
            className={
              "mapPin " +
              (p ? "tone" + p.type : "cluster") +
              (active === m.id ? " hot" : "")
            }
            onMouseEnter={() => p && onHover(m.id)}
            onMouseLeave={() => onHover(null)}
            onClick={async () => {
              if (p) onSelect(p);
              else if (map) {
                const zoom = await (
                  map.getSource("points") as GeoJSONSource
                ).getClusterExpansionZoom(-m.id);
                map.easeTo({ center: m.coords, zoom, duration: 400 });
              }
            }}
          >
            <motion.span initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
              {p && Icon ? (
                <>
                  {route.some((a) => a.id === p.id) ? (
                    <Check size={17} />
                  ) : (
                    <Icon size={17} />
                  )}
                  {displayPrice(p, en)}
                </>
              ) : (
                m.count
              )}
            </motion.span>
          </button>
        );
      })}
      <div className="mapTools">
        <button
          aria-label={en ? "Layers" : "Слои"}
          onClick={() => toggle(!open)}
        >
          <Layers size={19} />
        </button>
        <button
          aria-label={en ? "Fit route" : "Показать весь маршрут"}
          onClick={fit}
        >
          <Scan size={19} />
        </button>
        {open && (
          <div className="rounded-card bg-white p-3">
            {types(en).map((s, i) => (
              <label key={s} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={!hidden.includes(i)}
                  onChange={() =>
                    hide(
                      hidden.includes(i)
                        ? hidden.filter((x) => x !== i)
                        : [...hidden, i],
                    )
                  }
                />
                {s}
              </label>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
