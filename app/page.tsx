import Image from "next/image";
import { covers } from "./plan/photos";
import { cities } from "./plan/catalog";
import {
  ArrowUpRight,
  Route,
  MapPinned,
  CalendarDays,
  Tickets,
  Info,
} from "lucide-react";
import { Header, Button, Footer } from "../components/UI";
import { Destination, PlannerCode } from "../components/Controls";
import { isEnglish, pageMetadata } from "./locale";

export const generateMetadata = pageMetadata(
  "Планировщик поездок на карте",
  "Trip planner",
);

export default async function Home() {
  const en = await isEnglish();
  const t = (ru: string, english: string) => (en ? english : ru);
  const plan = en ? "/plan?lang=en" : "/plan";
  const steps = [
    {
      icon: CalendarDays,
      title: t("Выберите даты", "Pick your dates"),
      text: t(
        "Укажите город, даты поездки и число гостей. Для билетов выберите и город отправления.",
        "Set your destination, travel dates and guests. For tickets, choose a departure city too.",
      ),
    },
    {
      icon: MapPinned,
      title: t("Добавьте места", "Add stops"),
      text: t(
        "Перетащите карточку на карту или нажмите «В маршрут». В режиме «Подбор» смахните вправо.",
        "Drag a card to the map or select Add. In Pick mode, swipe right.",
      ),
    },
    {
      icon: Tickets,
      title: t("Проверьте маршрут", "Review your trip"),
      text: t(
        "Сверьте время в пути и бюджет. Для бронирования и оплаты перейдите на сайт продавца.",
        "Check travel times and your budget. Book and pay on the seller’s website.",
      ),
    },
  ];
  return (
    <>
      <Header en={en} />
      <main className="home wrap">
        <section className="hero">
          <Image
            className="panorama"
            src="/railway.webp"
            alt=""
            fill
            preload
            unoptimized
          />
          <div className="intro">
            <h1>
              {t("Вся поездка", "Your whole trip")}
              <br />
              {t("на одной карте", "on one map")}
            </h1>
            <p>
              {t(
                "Соберите билеты, отели и развлечения в один маршрут. Сразу увидите стоимость поездки и время в пути.",
                "Put tickets, hotels and activities on one itinerary. See travel times and your estimated budget as you plan.",
              )}
            </p>
            <div className="hero-actions">
              <Button href={plan}>{t("Собрать поездку", "Plan a trip")}</Button>
              <a
                className="secondary"
                href={
                  en ? "/plan?sample=0&lang=en#route" : "/plan?sample=0#route"
                }
              >
                <Route size={19} />
                {t("Пример маршрута", "Try a sample trip")}
              </a>
            </div>
          </div>
        </section>

        <section id="ideas">
          <div className="sectionHeading">
            <h2>{t("Куда поехать на выходные?", "Weekend destinations")}</h2>
            <Destination en={en} />
          </div>
          <div className="destinations">
            {covers.map((src, i) => (
              <a
                key={src}
                className="idea"
                href={"/plan?city=" + i + (en ? "&lang=en" : "")}
              >
                <Image
                  fill
                  loading="eager"
                  sizes="(max-width: 700px) 94vw, 32vw"
                  src={src}
                  alt=""
                />
                <div>
                  <h3>{cities[i][+en]}</h3>
                  <p>
                    {
                      [
                        t(
                          "Эрмитаж и прогулки по каналам",
                          "The Hermitage and canal cruises",
                        ),
                        t(
                          "Арбат и Третьяковская галерея",
                          "Arbat and the Tretyakov Gallery",
                        ),
                        t(
                          "Кремль и набережная Казанки",
                          "The Kremlin and Kazanka riverfront",
                        ),
                      ][i]
                    }
                  </p>
                </div>
                <span>
                  <ArrowUpRight size={22} />
                </span>
              </a>
            ))}
          </div>
        </section>

        <section id="how">
          <h2>{t("Как собрать поездку?", "How it works")}</h2>
          <ol className="steps">
            {steps.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <span>
                  <Icon size={25} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <p className="demoNote">
            <Info size={20} />
            {t(
              "В примере маршрута используйте вымышленные контакты. После подтверждения пробная бронь появится в разделе «Мои поездки». Продавец не получит заказ, деньги не спишутся.",
              "Use fictional contact details in the sample trip. Confirming a demo booking only saves a record in My trips. Nothing is booked with a seller and you won’t be charged.",
            )}
          </p>
        </section>
        <section id="faq">
          <h2>{t("Вопросы и ответы", "Frequently asked questions")}</h2>
          <div>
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
          </div>
        </section>
        <section className="start">
          <div>
            <h2>{t("Готовы в путь?", "Ready to go?")}</h2>
            <Button href={plan}>
              {t("Открыть планировщик", "Open planner")}
            </Button>
          </div>
          <div className="qr hidden items-center gap-5 md:flex">
            <p className="max-w-40">
              {t(
                "Откройте карту на телефоне по QR-коду",
                "Scan to open the map on your phone",
              )}
            </p>
            <PlannerCode en={en} />
          </div>
        </section>
      </main>
      <Footer en={en} />
    </>
  );
}
