import { names, unit, type Offer } from "./offer";
import { photos } from "./photos";
export const cities = [
  ["Санкт-Петербург", "Saint Petersburg"],
  ["Москва", "Moscow"],
  ["Казань", "Kazan"],
];
export const types = (en: boolean) =>
  en ? ["Hotels", "Tickets", "Activities"] : ["Отели", "Билеты", "Развлечения"];
export function items(city: number, en: boolean) {
  const names = [
    [
      ["Дом на Неве", "Neva House"],
      ["Вилла Мойка", "Villa Moika"],
      ["Рейс в Пулково", "Flight to Pulkovo"],
      ["Московский вокзал", "Moskovsky station"],
      ["Прогулка по каналам", "Canal cruise"],
      ["Эрмитаж", "Hermitage"],
    ],
    [
      ["Отель Арбат", "Arbat Hotel"],
      ["Дом на Тверской", "Tverskaya House"],
      ["Рейс во Внуково", "Flight to Vnukovo"],
      ["Ленинградский вокзал", "Leningradsky station"],
      ["Прогулка по Москве-реке", "River cruise"],
      ["Третьяковская галерея", "Tretyakov Gallery"],
    ],
    [
      ["Отель Казанка", "Kazanka Hotel"],
      ["Дом на Баумана", "Bauman House"],
      ["Рейс в Казань", "Flight to Kazan"],
      ["Вокзал Казань-1", "Kazan station"],
      ["Прогулка по Волге", "Volga cruise"],
      ["Казанский кремль", "Kazan Kremlin"],
    ],
  ][city];
  names.push(
    ["Отель Панорама", "Panorama Hotel"],
    ["Вечерний рейс", "Evening flight"],
    ["Кулинарная студия", "Cooking class"],
    ["Вечер джаза", "Jazz night"],
  );
  const coords = [
    [
      [30.33, 59.952],
      [30.312, 59.935],
      [30.263, 59.8],
      [30.362, 59.93],
      [30.339, 59.933],
      [30.314, 59.94],
      [30.353, 59.943],
      [30.263, 59.8],
      [30.32, 59.925],
      [30.345, 59.923],
    ],
    [
      [37.59, 55.75],
      [37.607, 55.764],
      [37.27, 55.605],
      [37.655, 55.776],
      [37.606, 55.74],
      [37.62, 55.741],
      [37.642, 55.75],
      [37.414, 55.972],
      [37.624, 55.76],
      [37.635, 55.73],
    ],
    [
      [49.13, 55.802],
      [49.113, 55.788],
      [49.278, 55.606],
      [49.1, 55.789],
      [49.094, 55.778],
      [49.106, 55.798],
      [49.139, 55.785],
      [49.278, 55.606],
      [49.12, 55.782],
      [49.128, 55.79],
    ],
  ][city];
  const areas = [
    [
      "Петроградская сторона",
      "Мойка",
      "Пулково",
      "Площадь Восстания",
      "Фонтанка",
      "Дворцовая площадь",
      "Литейный проспект",
      "Пулково",
      "Садовая улица",
      "Загородный проспект",
    ],
    [
      "Арбат",
      "Тверская",
      "Внуково",
      "Комсомольская площадь",
      "Якиманка",
      "Лаврушинский переулок",
      "Китай-город",
      "Шереметьево",
      "Петровка",
      "Замоскворечье",
    ],
    [
      "Казанка",
      "Баумана",
      "Аэропорт Казань",
      "Привокзальная площадь",
      "Речной порт",
      "Кремль",
      "Вишневского",
      "Аэропорт Казань",
      "Озеро Кабан",
      "Пушкина",
    ],
  ][city];
  return names.map((name, id) => {
    const type = [0, 0, 1, 1, 2, 2, 0, 1, 2, 2][id];
    const time = [
      "14:00",
      "13:00",
      "09:00",
      "11:30",
      "16:00",
      "17:00",
      "14:00",
      "23:30",
      "12:00",
      "20:00",
    ][id];
    const detail = (
      en
        ? [
            "Breakfast and river views",
            "Quiet rooms and late checkout",
            "Arrival · hand luggage",
            "Arrival · reserved seat",
            "Boat tour · open deck",
            "Exhibition and guided tour",
            "Breakfast and spa",
            "Arrival · luggage included",
            "Make pizza with a chef",
            "Live jazz · seated concert",
          ]
        : [
            "Завтрак и вид на реку",
            "Тихий двор и поздний выезд",
            "Прилёт · ручная кладь",
            "Прибытие · сидячее место",
            "Катер с открытой палубой",
            "Входной билет и экскурсия",
            "Завтрак и спа",
            "Прилёт · багаж включён",
            "Готовим пиццу с шефом",
            "Живой звук · место в зале",
          ]
    )[id];
    return {
      id,
      type,
      title: name[+en],
      category: types(en)[type],
      price:
        [4900, 6300, 8500, 3200, 1200, 900, 7400, 5900, 2200, 1800][id] +
        city * 200,
      lng: coords[id][0],
      lat: coords[id][1],
      photo:
        id === 4
          ? [
              "/photos/1556610961-2fecc5927173.jpg",
              photos[10],
              "/photos/1631775866694-fe340840cc52.jpg",
            ][city]
          : photos[id],
      area: areas[id],
      time,
      minutes: [30, 30, 30, 15, 120, 120, 30, 30, 90, 90][id],
      capacity: [4, 2, 4, 4, 4, 4, 4, 3, 3, 4][id],
      rating: [4.9, 4.7, 4.8, 4.6, 4.9, 5, 4.8, 4.5, 4.9, 4.8][id],
      detail,
      info: detail + " · " + time,
    };
  });
}
export type Place = ReturnType<typeof items>[number] & { offer?: Offer };
export function fromOffer(offer: Offer, en: boolean): Place {
  const q = offer.data;
  const type = q.provider === "hotel" ? 0 : q.provider === "place" ? 2 : 1;
  return {
    offer,
    id: q.id,
    type,
    title: q.title,
    price: q.price ?? 0,
    lat: q.lat,
    lng: q.lng,
    category: names[q.provider],
    area: q.address,
    detail: q.detail,
    rating: q.rating ?? 0,
    capacity: q.seats ?? 4,
    minutes: type === 2 ? 90 : 30,
    time: q.time ?? ["14:00", "10:00", "16:00"][type],
    photo:
      q.image ||
      photos[type === 0 ? 0 : type === 2 ? 5 : q.provider === "air" ? 2 : 3],
    info: [q.detail, unit(q, en)].filter(Boolean).join(" · "),
  };
}
export function displayPrice(p: Place, en: boolean) {
  if (!p.offer) return money(p.price);
  if (p.offer.data.price === null) return en ? "See website" : "На сайте";
  return (en ? "from " : "от ") + money(p.price);
}

export const money = (v: number) => v.toLocaleString("ru-RU") + " ₽";
export const km = (a: Place, b: Place) =>
  Math.hypot(
    (a.lat - b.lat) * 111,
    (a.lng - b.lng) * 111 * Math.cos((a.lat * Math.PI) / 180),
  );
