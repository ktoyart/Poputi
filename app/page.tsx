import Image from "next/image";
import { covers } from "./plan/photos";
import { cities } from "./plan/catalog";

import { ArrowUpRight, CirclePlay } from "lucide-react";
import { Header, Button, Tile, Section, Stat, Footer } from "../components/UI";
import { Effects } from "../components/Controls";
import { MapArt } from "../components/MapArt";
import { isEnglish, pageMetadata } from "./locale";
export const generateMetadata = pageMetadata(
  "Планировщик поездок на карте",
  "Trip planner",
);
export default async function Home() {
  const en = await isEnglish();
  const cta = (
    <Button href={en ? "/plan?lang=en" : "/plan"}>
      {en ? "Start planning" : "Начать планирование"}
    </Button>
  );
  return (
    <>
      <Header en={en} />
      <main>
        <section className="hero wrap">
          <div className="intro">
            <h1>
              {en ? "PLAN YOUR" : "ПЛАНИРУЙТЕ"}
              <br />
              {en ? "TRIP." : "НА КАРТЕ."}
            </h1>
            <p>
              {en ? (
                "Hotels, tickets and activities in one itinerary. Build your trip with drag and drop."
              ) : (
                <>
                  Объедините отель, билеты и развлечения в одном маршруте. Сразу
                  увидите время в пути и стоимость поездки.
                </>
              )}
            </p>
            <div className="hero-actions">
              {cta}
              <a
                href={
                  en ? "/plan?sample=0&lang=en#route" : "/plan?sample=0#route"
                }
              >
                <CirclePlay size={21} />
                {en ? "Try a sample trip" : "Пример маршрута"}
              </a>
            </div>
          </div>
          <MapArt en={en} />
        </section>
        <div className="bg-canvas">
          <div className="wrap tiles">
            {[0, 1, 2, 3].map((i) => (
              <Tile key={i} en={en} i={i} />
            ))}
          </div>
        </div>
        <Section
          id="ideas"
          title={en ? "A weekend away" : "Куда поехать на выходные?"}
        >
          <p className="mb-8 max-w-xl">
            {en
              ? "Choose a destination to check prices and explore places on the map."
              : "Выберите город, чтобы проверить цены на ваши даты и найти места на карте."}
          </p>
          <div className="grid gap-6 md:grid-cols-3">
            {covers.map((src, i) => {
              const title = cities[i][+en];
              return (
                <a
                  key={src}
                  className="idea"
                  href={"/plan?city=" + i + (en ? "&lang=en" : "")}
                >
                  <div>
                    <Image
                      width={900}
                      height={600}
                      sizes="(max-width:767px) 90vw, 31vw"
                      src={src}
                      alt=""
                    />
                    <span>{en ? "Check prices" : "Узнать цены"}</span>
                  </div>
                  <section>
                    <h3>
                      {title}
                      <ArrowUpRight />
                    </h3>
                    <p>
                      {
                        (en
                          ? [
                              "Hermitage · Nevsky Avenue",
                              "Arbat · Tretyakov Gallery",
                              "Kremlin · Lake Kaban",
                            ]
                          : [
                              "Эрмитаж · Невский проспект",
                              "Арбат · Третьяковская галерея",
                              "Кремль · Озеро Кабан",
                            ])[i]
                      }
                    </p>
                  </section>
                </a>
              );
            })}
          </div>
        </Section>
        <div className="bg-white">
          <Section
            id="how"
            title={en ? "How it works" : "Как собрать поездку?"}
          >
            <div className="steps">
              {(en
                ? [
                    "Choose your city, dates and guests.",
                    "Drag places onto the map or swipe right.",
                    "Check travel time and book on the seller’s website.",
                  ]
                : [
                    "Выберите город, даты и количество гостей.",
                    "Перетащите места на карту или смахните карточку вправо.",
                    "Проверьте время в пути и оформите бронь у продавца.",
                  ]
              ).map((s, i) => (
                <Stat key={i} value={"0" + (i + 1)} label={s} />
              ))}
            </div>
            <p className="mb-6 max-w-2xl">
              {en
                ? "Use made-up contact details for the sample trip. Confirming a demo booking only saves a record in My trips. Nothing is booked with a seller and you won’t be charged."
                : "В примере маршрута используйте вымышленные контакты. После подтверждения пробная бронь появится в разделе «Мои поездки». Продавец не получит заказ, деньги не спишутся."}
            </p>
            {cta}
          </Section>
        </div>
        <Section
          id="faq"
          title={en ? "Frequently asked questions" : "Вопросы и ответы"}
        >
          {(en
            ? [
                [
                  "How do I add a stop?",
                  "Drag it to the map or press Add. On mobile, swipe right in Pick mode.",
                ],
                [
                  "How do I share a trip?",
                  "Open your itinerary and select Share. Anyone with the link can view a copy without your contact details.",
                ],
                [
                  "How is the total calculated?",
                  "We include the hotel for the entire stay and multiply ticket prices by the number of guests. Places without a price are excluded.",
                ],
                [
                  "Is my trip saved?",
                  "A draft stays in your browser. Sign in and select Save trip to open a copy on another device.",
                ],
                [
                  "Can I pay for a hotel?",
                  "Open the hotel link to confirm the price and pay on the booking site.",
                ],
              ]
            : [
                [
                  "Как добавить место в маршрут?",
                  "Перетащите карточку на карту или нажмите «В маршрут». В режиме «Подбор» смахните карточку вправо.",
                ],
                [
                  "Как поделиться поездкой?",
                  "Откройте маршрут и нажмите «Поделиться». По ссылке видна копия плана без контактов.",
                ],
                [
                  "Как рассчитывается цена?",
                  "Стоимость отеля берём за весь срок, цену билета умножаем на число гостей. Места без цены в сумму не входят.",
                ],
                [
                  "Где хранится моя поездка?",
                  "Черновик остаётся в браузере. Войдите и нажмите «Сохранить маршрут», чтобы открыть копию на другом устройстве в разделе «Мои поездки».",
                ],
                [
                  "Можно ли оплатить отель?",
                  "Откройте ссылку отеля, проверьте итоговую цену и оформите бронь на сайте продавца.",
                ],
              ]
          ).map(([q, a]) => (
            <details key={q} className="faq">
              <summary>{q}</summary>
              <p className="max-w-2xl pb-6">{a}</p>
            </details>
          ))}
        </Section>
        <div className="bg-white">
          <section className="wrap reveal flex flex-wrap items-center justify-between gap-8 py-16">
            <div>
              <h2 className="font-display text-ink-plum mb-8 text-5xl uppercase md:text-7xl">
                {en ? "Ready to go?" : "Готовы в путь?"}
              </h2>
              {cta}
            </div>
            <div className="hidden items-center gap-4 md:flex">
              <p className="max-w-40">
                {en
                  ? "Scan to open the map."
                  : "Отсканируйте, чтобы открыть карту."}
              </p>
              <Effects en={en} />
            </div>
          </section>
        </div>
      </main>
      <Footer en={en} />
    </>
  );
}
