import { providerName, timestamp, unit, type Quote } from "./offer";
export function Seller({ q, en }: { q: Quote; en: boolean }) {
  const action =
    q.provider === "place"
      ? en
        ? "Details"
        : "Подробнее"
      : q.provider === "hotel"
        ? en
          ? "Book"
          : "Забронировать"
        : q.provider === "rail"
          ? en
            ? "Choose seats"
            : "Выбрать места"
          : en
            ? "Check dates"
            : "Проверить даты";
  return (
    <a
      className="seller"
      href={q.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      {action} · {providerName(q.provider, en)} ↗
    </a>
  );
}
export function OfferInfo({
  q,
  en,
  compact = false,
}: {
  q: Quote;
  en: boolean;
  compact?: boolean;
}) {
  return (
    <div className="offerInfo">
      {!compact && q.provider !== "rail" && <p>{q.address}</p>}
      {q.detail && <p>{q.detail}</p>}
      <p>
        {unit(q, en)}
        {q.seats ? (en ? " · Seats left " : " · Мест ") + q.seats : ""} ·{" "}
        {timestamp(q, en)} {en ? "MSK" : "мск"}
      </p>
      <Seller q={q} en={en} />
    </div>
  );
}
