import { Account } from "./Account";
import { currentUser, storageEnabled } from "../lib/auth";
import { ArrowRight, Map, Route, Luggage } from "lucide-react";

import { Dropdown, Language } from "./Controls";
export function Button({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a className="btn" href={href}>
      {children}
      <ArrowRight size={19} />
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
  const actionHref = plan ? "#route" : "/plan" + (en ? "?lang=en" : "");
  const actionLabel = plan
    ? en
      ? "My trip"
      : "Маршрут"
    : en
      ? "Open map"
      : "Открыть карту";
  const nav = (
    <>
      <a href={home + "#ideas"}>{en ? "Trip ideas" : "Идеи поездок"}</a>
      <a href={home + "#how"}>{en ? "How it works" : "Как это работает"}</a>
      <a href={home + "#faq"}>{en ? "FAQ" : "Вопросы"}</a>
      <a href={en ? "/bookings?lang=en" : "/bookings"}>
        <Luggage size={17} />
        {en ? "My trips" : "Мои поездки"}
      </a>
    </>
  );
  return (
    <header>
      <div className="wrap flex items-center justify-between">
        <a className="brand" href={home}>
          <svg viewBox="0 0 52 46" width="48" aria-hidden="true">
            <path
              fill="#117654"
              d="M0 42L10 9 25 3 15 36ZM18 36L28 3 38 10 28 43ZM31 43L41 10 52 4 42 36Z"
            />
          </svg>
          {en ? "Poputi" : "Попути"}
        </a>
        <nav>{nav}</nav>
        <div className="flex items-center gap-3 lg:gap-7">
          <Language en={en} />
          {storageEnabled && (
            <Account
              en={en}
              user={user ? { id: user.id, email: user.email } : null}
            />
          )}
          <a className="btn" href={actionHref}>
            {plan ? <Route size={18} /> : <Map size={18} />}
            {actionLabel}
          </a>
          <Dropdown kind="burger" label={en ? "Menu" : "Меню"}>
            {nav}
            <a className="menuPlan" href={actionHref}>
              {actionLabel}
            </a>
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
export function Footer({ en }: { en: boolean }) {
  return (
    <footer className="bg-footer py-12 text-xs text-white">
      <div className="wrap">
        <p>
          © {en ? "Poputi" : "Попути"} 2026.{" "}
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
      <div className="wrap mt-5 flex flex-wrap gap-6">
        <a href={en ? "/privacy?lang=en" : "/privacy"}>
          {en ? "Privacy" : "Конфиденциальность"}
        </a>
        <a href={en ? "/?lang=en#faq" : "/#faq"}>
          {en ? "FAQ" : "Вопросы и ответы"}
        </a>
      </div>
    </footer>
  );
}
