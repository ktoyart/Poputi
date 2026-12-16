import { storageEnabled } from "../../../lib/auth";
import { signOffer } from "../../../lib/sign-offer";
import { items } from "../../plan/catalog";
import { z } from "zod";
import { identity, save, update, removePlan } from "../../storage";
import { contacts, schema, calculate, day } from "../../plan/model";
const input = z.discriminatedUnion("action", [
  z.object({ action: z.literal("draft"), trip: schema }),
  z.object({ action: z.literal("remove"), id: z.uuid() }),
  z.object({ action: z.literal("share"), trip: schema }),
  z.object({
    action: z.literal("checkout"),
    trip: schema,
    contacts,
    accept: z.boolean(),
    total: z.int(),
    id: z.uuid(),
  }),
  z.object({ action: z.literal("pay"), id: z.uuid() }),
  z.object({ action: z.literal("cancel"), id: z.uuid() }),
]);
export async function POST(req: Request) {
  const fail = (error: string, status = 400) =>
    Response.json({ error }, { status });
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return fail("Invalid origin", 403);
  if (!storageEnabled) return fail("Сохранение на сервере недоступно", 503);
  const data = input.safeParse(await req.json().catch(() => null));
  if (!data.success) return fail("Проверьте данные");
  const d = data.data,
    owner = await identity(true);
  if ("trip" in d) {
    const t = d.trip;
    if (t.stops.some((s) => s.offer)) {
      if (d.action === "checkout")
        return fail("Для бронирования перейдите на сайт поставщика");
      if (
        t.stops.some(
          (s) => !s.offer || s.offer.signature !== signOffer(s.offer.data),
        )
      )
        return fail("Не удалось проверить предложение");
    }
    if (!t.stops.length) return fail("Пустой маршрут");
    if (d.action === "share" || d.action === "draft") {
      const id = crypto.randomUUID();
      await save(owner, d.action, id, t);
      return Response.json({ id });
    }
    const catalog = items(t.city, false);
    const unavailable = t.stops
      .map((s) => catalog[s.id])
      .find((p) => p.capacity < t.guests);
    if (unavailable)
      return fail(unavailable.title + " · Недостаточно мест", 409);
    const bill = calculate(t);
    if (
      t.start < day() ||
      t.guests !== d.contacts.names.length ||
      (!d.accept && bill.conflicts.length)
    )
      return fail("Проверьте даты, гостей и конфликты");
    if (bill.total.amount !== d.total)
      return Response.json(
        { error: "Цена изменилась", total: bill.total.amount },
        { status: 409 },
      );
    const row = await save(owner, "booking", d.id, t);
    if (
      row?.owner !== owner ||
      row.kind !== "booking" ||
      row.trip !== JSON.stringify(t)
    )
      return fail("Повторите оформление", 409);
    return Response.json({ id: d.id, status: row.status });
  }
  if (d.action === "remove")
    return Response.json(await removePlan(d.id, owner));
  const row = await update(d.id, owner, d.action === "pay");
  if (!row || row.owner !== owner || row.kind !== "booking")
    return fail("Бронь не найдена", 404);
  return Response.json({ status: row.status });
}
