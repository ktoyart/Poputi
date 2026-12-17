"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { fromOffer } from "./catalog";
import { pageCount, type Offer, type Source } from "./offer";
import type { Trip } from "./model";

type Page = {
  items: Offer[];
  status: "done" | "error" | "empty" | "loading";
  due: number;
};
const refreshDelay = 305_000;

function useSource(source: Source, key: string, enabled: boolean) {
  const [result, update] = useState<{ key: string; pages: Page[] }>();
  const controls = useRef<{ more: () => void; retry: () => void } | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const pages: Page[] = [];
    const ctrl = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    let running = false;
    const publish = () => update({ key, pages: pages.slice() });

    // One request at a time per provider, including retries and pagination.
    async function run() {
      if (running || document.hidden || ctrl.signal.aborted) return;
      clearTimeout(timer);
      const index = pages.findIndex((p) => p.due <= Date.now());
      if (index < 0) {
        timer = setTimeout(
          run,
          Math.max(0, Math.min(...pages.map((p) => p.due)) - Date.now()),
        );
        return;
      }
      running = true;
      const previous = pages[index];
      pages[index] = { ...previous, status: "loading" };
      publish();
      try {
        const res = await fetch(
          `/api/offers?source=${source}&page=${index + 1}&${key}`,
          {
            signal: AbortSignal.any([ctrl.signal, AbortSignal.timeout(26_000)]),
          },
        );
        if (!res.ok) throw Error();
        const { items }: { items: Offer[] } = await res.json();
        if (!Array.isArray(items)) throw Error();
        pages[index] = {
          items,
          status: items.length ? "done" : "empty",
          due: Date.now() + (items.length || index > 0 ? refreshDelay : 60_000),
        };
      } catch {
        if (ctrl.signal.aborted) return;
        pages[index] = {
          items: previous.items,
          status: "error",
          due: Date.now() + 32_000,
        };
      }
      if (ctrl.signal.aborted) return;
      running = false;
      if (
        source === "hotel" &&
        pages.length < pageCount[source] &&
        !pages.some((p) => p.items.length) &&
        navigator.onLine
      ) {
        more();
        return;
      }
      publish();
      void run();
    }
    function more() {
      if (
        pages.length >= pageCount[source] ||
        pages.some((p) => p.status === "loading")
      )
        return;
      pages.push({
        items: [],
        status: "loading",
        due: pages.length ? 0 : Date.now() + 300,
      });
      publish();
      void run();
    }
    controls.current = {
      more,
      retry() {
        const incomplete = pages.filter(
          (p) => p.status === "error" || p.status === "empty",
        );
        for (const p of incomplete.length ? incomplete : pages) p.due = 0;
        void run();
      },
    };
    const reconnect = () => {
      for (const p of pages) if (p.status === "error") p.due = 0;
      void run();
    };
    more();
    document.addEventListener("visibilitychange", run);
    window.addEventListener("online", reconnect);
    return () => {
      controls.current = null;
      ctrl.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("online", reconnect);
    };
  }, [enabled, key, source]);

  const pages = enabled && result?.key === key ? result.pages : undefined;
  const items = useMemo(() => {
    const unique = new Map<number, Offer>();
    for (const page of pages ?? [])
      for (const item of page.items)
        if (!unique.has(item.data.id)) unique.set(item.data.id, item);
    return Array.from(unique.values());
  }, [pages]);
  return {
    source,
    items,
    loading: !pages || pages.some((p) => p.status === "loading"),
    failed: pages?.some((p) => p.status === "error"),
    canLoadMore: !!pages && pages.length < pageCount[source],
    more: () => controls.current?.more(),
    retry: () => controls.current?.retry(),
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
  const hotel = useSource("hotel", key, enabled),
    rail = useSource("rail", key, enabled),
    air = useSource("air", key, enabled),
    place = useSource("place", key, enabled);
  const places = useMemo(
    () =>
      [hotel, rail, air, place].flatMap((g) =>
        g.items.map((o) => fromOffer(o, en)),
      ),
    [hotel.items, rail.items, air.items, place.items, en],
  );
  return { places, groups: [hotel, rail, air, place], origin, key };
}
