import { useState } from "react";
import { Modal } from "../../components/Modal";
import { CheckCircle2 } from "lucide-react";
import { Trip, calculate, contacts } from "./model";
import { money } from "./catalog";
import { Receipt } from "../../components/Receipt";
export async function post(data: unknown) {
  const r = await fetch("/api/booking", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const res = await r.json();
  if (!r.ok)
    throw Error(res.error + (res.total ? " · " + money(res.total) : ""));
  return res;
}
export function Checkout({
  trip,
  en,
  close,
}: {
  trip: Trip;
  en: boolean;
  close: () => void;
}) {
  const t = (ru: string, eng: string) => (en ? eng : ru);
  const [step, go] = useState(0),
    [busy, set] = useState(false),
    [error, warn] = useState(""),
    [id] = useState(() => crypto.randomUUID()),
    [accepted, accept] = useState(false);
  const [data, save] = useState<{
    email: string;
    names: string[];
    consent: true;
  }>();
  const bill = calculate(trip, en);
  async function submit() {
    set(true);
    warn("");
    try {
      const r = await post(
        step === 1
          ? {
              action: "checkout",
              trip,
              contacts: data,
              id,
              accept: accepted,
              total: bill.total.amount,
            }
          : { action: "pay", id },
      );
      if (r.status === "cancelled")
        throw Error(t("Бронь отменена", "Cancelled"));
      go(r.status === "confirmed" ? 3 : 2);
    } catch (e) {
      warn(
        en
          ? "Could not confirm the demo booking. Check the trip and try again."
          : e instanceof Error
            ? e.message
            : "Ошибка",
      );
    } finally {
      set(false);
    }
  }
  return (
    <Modal
      en={en}
      close={() => {
        if (!busy) close();
      }}
    >
      <small>
        {t("ДЕМО · ШАГ", "DEMO · STEP")} {step + 1} / 4
      </small>
      <h2 className="my-4 text-2xl">
        {
          (en
            ? ["Travellers", "Review trip", "Test payment", "Booking confirmed"]
            : [
                "Путешественники",
                "Проверьте поездку",
                "Тестовая оплата",
                "Бронь подтверждена",
              ])[step]
        }
      </h2>
      {step === 0 && (
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget),
              r = contacts.safeParse({
                email: f.get("email"),
                names: f.getAll("name"),
                consent: f.has("consent"),
              });
            if (!r.success) {
              warn(t("Проверьте имена и адрес почты", "Check names and email"));
              return;
            }
            save(r.data);
            warn("");
            go(1);
          }}
        >
          <p>
            {t(
              "Для учебной брони используйте вымышленные данные.",
              "Use fictional details for this demo.",
            )}
          </p>
          {Array.from({ length: trip.guests }, (_, i) => (
            <label key={i}>
              {t("Имя и фамилия", "Full name")} · {i + 1}
              <input
                required
                name="name"
                minLength={3}
                maxLength={80}
                defaultValue={data?.names[i]}
                autoComplete="off"
              />
            </label>
          ))}
          <label>
            Email
            <input
              required
              type="email"
              name="email"
              defaultValue={data?.email}
              autoComplete="off"
            />
          </label>
          <label>
            <input
              required
              name="consent"
              type="checkbox"
              defaultChecked={data?.consent}
            />{" "}
            {t(
              "Согласен на обработку данных.",
              "I consent to data processing.",
            )}{" "}
            <a
              href={en ? "/privacy?lang=en" : "/privacy"}
              className="underline"
              target="_blank"
            >
              {t("Политика", "Privacy")}
            </a>
          </label>
          <button className="btn">{t("Продолжить", "Continue")}</button>
        </form>
      )}
      {step === 1 && (
        <>
          <Receipt trip={trip} en={en} />
          {bill.conflicts.length > 0 && (
            <label className="text-error mb-5 block">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => accept(e.target.checked)}
              />{" "}
              {t("Подтверждаю конфликты", "Accept conflicts")} ·{" "}
              {bill.conflicts.join(", ")}
            </label>
          )}
          <div className="flex flex-wrap gap-3">
            <button className="secondary" disabled={busy} onClick={() => go(0)}>
              {t("Назад", "Back")}
            </button>
            <button
              className="btn"
              disabled={busy || (!!bill.conflicts.length && !accepted)}
              onClick={submit}
            >
              {t("К оплате", "Continue to payment")}
            </button>
          </div>
        </>
      )}
      {step === 2 && (
        <>
          <p>
            {t(
              "После подтверждения изменится только статус пробной брони в разделе «Мои поездки». Деньги не спишутся, продавец не получит заказ.",
              "Only the demo status in My trips will change. No payment or order will be sent to a seller.",
            )}
          </p>
          <button className="btn mt-6" disabled={busy} onClick={submit}>
            {t("Оплатить", "Pay")} {money(bill.total.amount)}
          </button>
        </>
      )}
      {step === 3 && (
        <>
          <CheckCircle2 size={54} />
          <p className="my-5">
            {t("Демонстрационная бронь", "Demo booking")} № {id.slice(0, 8)}
          </p>
          <a
            className="btn"
            href={"/bookings" + (en ? "?lang=en" : "") + "#" + id}
          >
            {t("Мои поездки", "My trips")}
          </a>
        </>
      )}
      {error && (
        <p role="alert" className="text-error mt-4">
          {error}
        </p>
      )}
    </Modal>
  );
}
