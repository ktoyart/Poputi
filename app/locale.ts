import { headers } from "next/headers";

export async function isEnglish() {
  return (await headers()).get("x-poputi-lang") === "en";
}

export function pageMetadata(ru: string, en: string) {
  return async () => {
    const english = await isEnglish();
    return {
      title: english ? en + " — Poputi" : ru + " — Попути",
      description: english
        ? "Plan your trip on a map. Combine hotels, tickets and activities in one itinerary and estimate costs and travel time."
        : "Соберите отель, билеты и развлечения в один маршрут на карте. Узнайте стоимость поездки и время в пути.",
    };
  };
}
