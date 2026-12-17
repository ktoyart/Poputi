import { currentUser, storageEnabled } from "../../lib/auth";
import { Header, Button, Card } from "../../components/UI";
import { Receipt } from "../../components/Receipt";
import { identity, list } from "../storage";
import { Action, Print, Remove } from "./Action";
import { isEnglish, pageMetadata } from "../locale";
export const generateMetadata = pageMetadata("Мои поездки", "My trips");
export default async function Bookings() {
  const en = await isEnglish(),
    user = await currentUser(),
    owner = await identity(),
    records = storageEnabled && owner ? await list(owner) : [],
    rows = records.filter((r) => r.kind === "booking"),
    copies = records.filter((r) => r.kind !== "booking");
  return (
    <>
      <Header en={en} />
      <main className="mx-auto max-w-3xl p-5">
        <h2 className="my-6 text-4xl">{en ? "My trips" : "Мои поездки"}</h2>
        <p className="mb-6">
          {!storageEnabled
            ? en
              ? "Trips are kept in this browser. Sign-in and cloud saves are unavailable."
              : "Маршрут хранится в этом браузере. Вход и сохранение на сервере недоступны."
            : user
              ? en
                ? "Trips saved to your account."
                : "Поездки из вашего аккаунта."
              : en
                ? "Sign in to access these trips on other devices."
                : "Войдите, чтобы открыть эти поездки на других устройствах."}{" "}
          {en
            ? "Bookings made with sellers are managed on their websites."
            : "Управлять бронями, оформленными у продавцов, можно на их сайтах."}
        </p>
        {!records.length && (
          <div className="grid justify-items-start gap-6">
            {storageEnabled && (
              <p>{en ? "No trips yet." : "Здесь пока нет поездок."}</p>
            )}
            <Button href={en ? "/plan?lang=en" : "/plan"}>
              {en ? "Plan a trip" : "Собрать поездку"}
            </Button>
          </div>
        )}
        {rows.map((r) => (
          <section className="mb-6" id={r.id} key={r.id}>
            <Card>
              <div className="mb-5 flex flex-wrap justify-between gap-2">
                <b>
                  {r.status === "confirmed"
                    ? en
                      ? "Confirmed"
                      : "Подтверждена"
                    : r.status === "cancelled"
                      ? en
                        ? "Cancelled"
                        : "Отменена"
                      : en
                        ? "Payment pending"
                        : "Ожидает оплаты"}
                </b>
                <code>
                  {en ? "Demo" : "Демо"} · № {r.id.slice(0, 8)}
                </code>
              </div>
              <Receipt trip={JSON.parse(r.trip)} en={en} />
              <div className="flex flex-wrap gap-3">
                {r.status === "pending_payment" && (
                  <Action pay id={r.id} en={en} />
                )}
                {r.status !== "cancelled" && <Action id={r.id} en={en} />}
                <a
                  className="secondary"
                  href={"/plan?restore=" + r.id + (en ? "&lang=en" : "")}
                >
                  {en ? "Repeat trip" : "Повторить поездку"}
                </a>
                <Print en={en} />
              </div>
            </Card>
          </section>
        ))}
        {copies.length > 0 && (
          <h2 className="my-6 text-3xl">
            {en ? "Saved trips" : "Сохранённые маршруты"}
          </h2>
        )}
        {copies.map((r) => (
          <div key={r.id} id={r.id} className="mb-6">
            <Card>
              <p className="mb-5 text-sm">
                {r.kind === "share"
                  ? en
                    ? "Shared by link"
                    : "Доступ по ссылке"
                  : en
                    ? "Private copy"
                    : "Личная копия"}
              </p>
              <Receipt trip={JSON.parse(r.trip)} en={en} />
              <div className="flex flex-wrap gap-3">
                <a
                  className="btn"
                  href={"/plan?restore=" + r.id + (en ? "&lang=en" : "")}
                >
                  {en ? "Open trip" : "Открыть в планировщике"}
                </a>
                {r.kind === "share" && (
                  <a
                    className="secondary"
                    href={"/trip/" + r.id + (en ? "?lang=en" : "")}
                  >
                    {en ? "Public link" : "Ссылка"}
                  </a>
                )}
                <Remove id={r.id} en={en} />
              </div>
            </Card>
          </div>
        ))}
      </main>
    </>
  );
}
