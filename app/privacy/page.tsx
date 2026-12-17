import { Header, Footer } from "../../components/UI";
import { isEnglish, pageMetadata } from "../locale";

export const generateMetadata = pageMetadata("Конфиденциальность", "Privacy");
const email = "kometkak7@gmail.com";

export default async function Policy() {
  const en = await isEnglish();
  const t = (ru: string, english: string) => (en ? english : ru);
  return (
    <>
      <Header en={en} />
      <main className="mx-auto grid max-w-2xl gap-6 p-6 leading-relaxed">
        <h2 className="text-3xl">{t("Конфиденциальность", "Privacy")}</h2>
        <p>
          {t(
            "Реальные заказы вы оформляете у продавцов. Для пробной брони используйте вымышленные контакты. Сервер проверяет их без записи в базу. Попути не запрашивает реквизиты карты, не списывает деньги и не отправляет письма.",
            "Real bookings are made on sellers’ websites. Use fictional contact details for demo bookings. The server validates them without storing them in the database. Poputi does not request card details, take payments or send emails.",
          )}
        </p>
        <h3 className="font-bold">
          {t("Аккаунт и cookie", "Account and cookies")}
        </h3>
        <p>
          {t(
            "При регистрации сохраняются email и хеш пароля. Для входа нужны служебные cookie. С опцией «Запомнить меня» сессия действует до 30 дней и может продлеваться при использовании сервиса. Без неё браузер получает сеансовую cookie. Выйти можно через значок аккаунта в шапке.",
            "We store your email and a password hash when you sign up. Sign-in requires essential cookies. With Remember me, a session lasts up to 30 days and may renew as you use the site. Otherwise we set a session cookie. Use the account icon to sign out.",
          )}
        </p>
        <p>
          {t(
            "Для защиты входа сервер хранит данные сессии, в том числе сведения о браузере и IP-адрес, и ограничивает частоту запросов.",
            "To protect sign-in, the server stores session data including browser information and your IP address, and limits request frequency.",
          )}
        </p>
        <h3 className="font-bold">{t("Ваши поездки", "Your trips")}</h3>
        <p>
          {t(
            "Гостевой черновик остаётся в браузере до очистки данных сайта. После входа черновик хранится в текущей вкладке. Сохраните нужные маршруты перед выходом. При входе сохранённые поездки гостя из этого браузера переходят в аккаунт.",
            "Guest drafts stay in the browser until you clear site data. When signed in, drafts are kept in the current tab. Save important trips before signing out. Signing in transfers saved guest trips from this browser to your account.",
          )}
        </p>
        <p>
          {t(
            "На сервере сохраняются маршрут, даты, число гостей, сумма, статус и идентификатор владельца. После нажатия «Поделиться» любой, у кого есть ссылка, может посмотреть копию маршрута. Не включайте в неё личные сведения.",
            "The server stores the itinerary, dates, guest count, total, status and owner ID. When you select Share, anyone with the link can view a copy. Keep personal information out of your itinerary.",
          )}
        </p>
        <h3 className="font-bold">
          {t("Сроки хранения и удаление", "Retention and deletion")}
        </h3>
        <p>
          {t(
            "Гостевая cookie действует 90 дней. Если она истечёт или вы удалите её до входа, доступ к истории будет потерян. Сами записи останутся на сервере. Аккаунт, сохранённые маршруты и пробные брони хранятся бессрочно, пока их не удалят.",
            "The guest cookie lasts 90 days. If it expires or you clear it before signing in, you lose access to your history. This does not erase server records. Accounts, saved trips and demo bookings are kept indefinitely until deleted.",
          )}
        </p>
        <p>
          {t(
            "Чтобы удалить копию и отключить её ссылку, откройте раздел ",
            "To remove a copy and disable its link, open ",
          )}
          <a
            className="underline"
            href={en ? "/bookings?lang=en" : "/bookings"}
          >
            {t("«Мои поездки»", "My trips")}
          </a>
          {t(
            " и нажмите «Удалить копию». Для удаления аккаунта или других записей напишите на ",
            " and select Delete copy. To request deletion of your account or other records, email ",
          )}
          <a className="underline" href={"mailto:" + email}>
            {email}
          </a>
          {t(
            ". Укажите, что нужно удалить, и email аккаунта или номер пробной брони. Не отправляйте пароль.",
            ". Specify what to remove and include your account email or demo booking number. Never send your password.",
          )}
        </p>
        <h3 className="font-bold">{t("Поиск и карты", "Search and maps")}</h3>
        <p>
          {t(
            "Для поиска сервер передаёт поставщикам город, направление, даты и число гостей. Фотографии загружаются с сайтов поставщиков. При переходе к бронированию действуют правила выбранного продавца.",
            "Search providers receive the city, route, dates and guest count. Photos load from providers’ websites. Each seller’s terms apply when you book with them.",
          )}
        </p>
        <p>
          {t(
            "Яндекс Карты получают IP-адрес, область карты и координаты мест. Виджет может показывать рекламу и использовать собственные cookie. В режиме «Цены» браузер передаёт IP-адрес и область карты OpenStreetMap. Геолокация включается только по вашему запросу.",
            "Yandex Maps receives your IP address, map area and place coordinates. Its widget may show ads and use cookies. In Prices mode the browser sends your IP address and map area to OpenStreetMap. Geolocation only starts at your request.",
          )}
        </p>
      </main>
      <Footer en={en} />
    </>
  );
}
