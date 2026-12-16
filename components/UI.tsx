import { Account } from "./Account";
import { currentUser, storageEnabled } from "../lib/auth";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Art } from "./Art";
import { Dropdown, Language } from "./Controls";
export const names = (en: boolean) =>
  en
    ? ["Hotels", "Tickets", "Activities", "Itinerary"]
    : ["Отели", "Билеты", "Развлечения", "Маршрут"];
export function Button({
  href,
  children,
  external = false,
}: {
  href: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  return (
    <a className="btn" href={href}>
      {children}
      {external ? <ArrowUpRight size={20} /> : <ArrowRight size={22} />}
    </a>
  );
}
export async function Header({
  en,
  plan = false,
}: {
  en: boolean;
  plan?: boolean;
}) {
  const user = await currentUser();
  const home = "/" + (en ? "?lang=en" : "");
  const nav = (
    <>
      <a href={home + "#how"}>{en ? "How it works" : "Как это работает"}</a>
      <a href={home + "#ideas"}>{en ? "Trip ideas" : "Идеи поездок"}</a>
      <a href={en ? "/bookings?lang=en" : "/bookings"}>
        {en ? "Bookings" : "Мои брони"}
      </a>
    </>
  );
  const options = names(en).map((n, i) => (
    <a key={i} href={"/plan?type=" + i + (en ? "&lang=en" : "")}>
      {n}
      <ArrowUpRight size={17} />
    </a>
  ));
  return (
    <header>
      <div className="wrap flex items-center justify-between">
        <a className="brand" href={home}>
          <svg viewBox="0 0 52 46" width="48" aria-hidden="true">
            <path
              fill="#ff5800"
              d="M0 42L10 9 25 3 15 36ZM18 36L28 3 38 10 28 43ZM31 43L41 10 52 4 42 36Z"
            />
          </svg>
          Попути
        </a>
        <nav>
          <Dropdown label={en ? "Features" : "Возможности"}>{options}</Dropdown>
          {nav}
        </nav>
        <div className="flex items-center gap-3 lg:gap-7">
          <Language en={en} />
          {storageEnabled && (
            <Account
              en={en}
              user={user ? { id: user.id, email: user.email } : null}
            />
          )}
          <Button
            external
            href={plan ? "#route" : "/plan" + (en ? "?lang=en" : "")}
          >
            {plan
              ? en
                ? "My trip"
                : "Маршрут"
              : en
                ? "Open map"
                : "Открыть карту"}
          </Button>
          <Dropdown kind="burger" label={en ? "Menu" : "Меню"}>
            {options}
            {nav}
          </Dropdown>
        </div>
      </div>
    </header>
  );
}
export function Card({ children }: { children: React.ReactNode }) {
  return (
    <article className="rounded-card border-hairline bg-canvas border p-4">
      {children}
    </article>
  );
}
export function Tile({ i, en }: { i: number; en: boolean }) {
  return (
    <a
      id={"tile" + i}
      className={"tile reveal tone" + i}
      href={"/plan?type=" + i + (en ? "&lang=en" : "")}
    >
      <div>
        <h2>{names(en)[i]}</h2>
        <p>
          {
            (en
              ? [
                  "Find a stay near your favourite places.",
                  "Choose a flight or a train.",
                  "Find tours, museums and walks.",
                  "Bring every stop together.",
                ]
              : [
                  "Выберите, где остановиться рядом с любимыми местами.",
                  "Найдите удобный рейс или поезд.",
                  "Добавьте экскурсии, музеи и прогулки.",
                  "Соберите все планы в одну поездку.",
                ])[i]
          }
        </p>
        <strong className="flex items-center gap-2">
          {en ? "Explore" : "Изучить"} <ArrowRight size={20} />
        </strong>
      </div>
      <Art index={i} />
    </a>
  );
}
export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <b className="font-display text-5xl md:text-7xl">{value}</b>
      <p className="mt-4">{label}</p>
    </div>
  );
}
export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="wrap reveal py-16 md:py-24" id={id}>
      <h2 className="mb-9 text-3xl">{title}</h2>
      {children}
    </section>
  );
}
export function Footer({ en }: { en: boolean }) {
  return (
    <footer className="bg-footer py-12 text-xs text-white">
      <div className="wrap">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-6">
          {[
            ...names(en),
            en ? "Guide" : "Справка",
            en ? "Planning" : "Планирование",
          ].map((n, i) => (
            <div key={n}>
              <b>{n}</b>
              <a
                className="mt-3 block hover:underline"
                href={
                  i < 4
                    ? "/plan?type=" + i + (en ? "&lang=en" : "")
                    : "/" + (en ? "?lang=en" : "") + (i === 4 ? "#faq" : "#how")
                }
              >
                {
                  (en
                    ? [
                        "Find a hotel",
                        "Find tickets",
                        "Find activities",
                        "View trip",
                        "FAQ",
                        "How it works",
                      ]
                    : [
                        "Найти отель",
                        "Выбрать билет",
                        "Найти занятие",
                        "Моя поездка",
                        "Частые вопросы",
                        "Как это работает",
                      ])[i]
                }
              </a>
            </div>
          ))}
        </div>
        <p className="mt-12">
          © Попути 2026.{" "}
          {en
            ? "Prices can change. Confirm availability and book directly with sellers."
            : "Цены могут измениться. Проверка наличия, бронирование и оплата проходят на сайтах продавцов."}
        </p>
        <p className="mt-2">
          {en
            ? "Photos from Unsplash. Yandex Maps and © OpenStreetMap contributors."
            : "Фотографии — Unsplash. Яндекс Карты и © участники OpenStreetMap."}
        </p>
      </div>
      <div className="wrap mt-5 flex gap-6">
        <a href="/privacy">{en ? "Privacy" : "Конфиденциальность"}</a>
        <a href={en ? "/?lang=en#faq" : "/#faq"}>
          {en ? "FAQ" : "Вопросы и ответы"}
        </a>
      </div>
    </footer>
  );
}
