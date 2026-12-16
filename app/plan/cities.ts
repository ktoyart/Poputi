import rows from "./cities.json";

// Indexes are persisted in saved trips. Append new destinations, never re-sort.
const transliteration: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "yo",
  ж: "zh",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "kh",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "shch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
};
export function latin(name: string) {
  return name.replace(/[а-яё]/gi, (c) => {
    const value = transliteration[c.toLowerCase()];
    return c === c.toUpperCase()
      ? value.charAt(0).toUpperCase() + value.slice(1)
      : value;
  });
}
const english: Record<string, string> = {
  "Санкт-Петербург": "Saint Petersburg",
  Москва: "Moscow",
  Екатеринбург: "Yekaterinburg",
  "Нижний Новгород": "Nizhny Novgorod",
  Орёл: "Oryol",
  Якутск: "Yakutsk",
  "Великий Новгород": "Veliky Novgorod",
  "Ростов Великий": "Rostov Veliky",
};
export const cities = rows.map(([name]) => [
  String(name),
  english[name] ?? latin(String(name)),
]);
export const regions = rows.map(([, region]) => String(region));
export const centers = rows.map(([, , lat, lng]): [number, number] => [
  Number(lng),
  Number(lat),
]);
export const lastCity = cities.length - 1;
export const demoCount = 3;
