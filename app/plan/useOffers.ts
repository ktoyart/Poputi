"use client";
import { useEffect, useMemo, useState } from "react";
import { fromOffer } from "./catalog";
import { sources, type Offer, type Source } from "./offer";
import type { Trip } from "./model";

type Group = {
  key: string;
  items: Offer[];
  status: "done" | "error" | "empty" | "loading";
};
function useSource(source: Source, key: string, enabled: boolean) {
  const [group, update] = useState<Group>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const ctrl = new AbortController();
    const load = async () => {
      requested = Date.now();
      try {
        const res = await fetch("/api/offers?source=" + source + "&" + key, {
          signal: ctrl.signal,
        });
        if (!res.ok) throw Error();
        const { items }: { items: Offer[] } = await res.json();
        if (!ctrl.signal.aborted)
          update({ items, key, status: items.length ? "done" : "empty" });
      } catch {
        if (!ctrl.signal.aborted) update({ items: [], key, status: "error" });
      }
    };
    const timer = setTimeout(load, 350);
    const interval = setInterval(() => {
      if (!document.hidden) void load();
    }, 305000);
    const refresh = () => {
      if (!document.hidden && Date.now() - requested > 300000) {
        void load();
      }
    };
    let requested = Date.now();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      ctrl.abort();
      clearTimeout(timer);
      clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [enabled, key, source, attempt]);
  return {
    source,
    group: enabled && group?.key === key ? group : undefined,
    retry: () => {
      update(undefined);
      retry((v) => v + 1);
    },
  };
}
export function useOffers(t: Trip, enabled: boolean, en: boolean) {
  const { city, start, end, guests } = t,
    origin = t.origin ?? (city === 1 ? 0 : 1);
  const key = new URLSearchParams({
    city: String(city),
    origin: String(origin),
    start,
    end,
    guests: String(guests),
  }).toString();
  const hotel = useSource(sources[0], key, enabled),
    rail = useSource(sources[1], key, enabled),
    air = useSource(sources[2], key, enabled),
    place = useSource(sources[3], key, enabled);
  const places = useMemo(
    () =>
      [hotel.group, rail.group, air.group, place.group].flatMap(
        (g) => g?.items.map((o) => fromOffer(o, en)) ?? [],
      ),
    [hotel.group, rail.group, air.group, place.group, en],
  );
  return { places, groups: [hotel, rail, air, place], origin };
}
