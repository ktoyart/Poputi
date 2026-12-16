import { Seller } from "../app/plan/OfferInfo";
import { timestamp } from "../app/plan/offer";
import { calculate, Trip } from "../app/plan/model";
import { money } from "../app/plan/catalog";
export function Receipt({ trip, en }: { trip: Trip; en: boolean }) {
  const r = calculate(trip, en);
  const live = !!trip.stops[0]?.offer;
  return (
    <>
      <h2 className="text-2xl">{r.title}</h2>
      <p className="my-4">
        {trip.start} — {trip.end} · {en ? "Guests" : "Гостей"} {trip.guests}
      </p>
      {live && (
        <p className="mb-3 text-sm">
          {en
            ? "Saved prices. Unpriced venues excluded. Confirm availability with each seller."
            : "Сохранённые цены без мест с неизвестной стоимостью. Наличие уточняйте у продавца."}
        </p>
      )}
      {r.items.map((p, i) => (
        <div
          className="border-hairline flex flex-wrap justify-between gap-2 border-t py-4"
          key={p.id}
        >
          <div>
            {p.title}
            {trip.stops[i].offer && (
              <div className="text-sm">
                <Seller q={trip.stops[i].offer!.data} en={en} /> ·{" "}
                {timestamp(trip.stops[i].offer!.data, en)} {en ? "MSK" : "мск"}
              </div>
            )}
            <p className="text-ink-gray text-sm">
              {trip.stops[i].date} · {trip.stops[i].time}
            </p>
          </div>
          <b className="font-mono">
            {p.unpriced ? "—" : money(p.price.amount)}
          </b>
        </div>
      ))}
      <p className="my-5 font-mono text-3xl">
        {live
          ? r.total.amount
            ? (en ? "from " : "от ") + money(r.total.amount)
            : "—"
          : money(r.total.amount)}
      </p>
    </>
  );
}
