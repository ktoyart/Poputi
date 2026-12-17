import { notFound } from "next/navigation";
import { get } from "../../storage";
import { Receipt } from "../../../components/Receipt";
import { Card, Header } from "../../../components/UI";
import { Print } from "../../bookings/Action";
export const dynamic = "force-dynamic";
import { isEnglish, pageMetadata } from "../../locale";
export async function generateMetadata() {
  return {
    ...(await pageMetadata("Маршрут поездки", "Shared itinerary")()),
    robots: { index: false, follow: false },
  };
}
export default async function Shared({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const en = await isEnglish();
  const row = await get((await params).id);
  if (!row || row.kind !== "share") notFound();
  return (
    <>
      <Header en={en} />
      <main className="mx-auto max-w-2xl p-6">
        <p className="mb-5">
          {en ? "Shared itinerary" : "Маршрут для просмотра"}
          {JSON.parse(row.trip).stops[0]?.offer
            ? ""
            : en
              ? " · Demo"
              : " · Демо"}
        </p>
        <Card>
          <Receipt trip={JSON.parse(row.trip)} en={en} />
          <Print en={en} />
        </Card>
      </main>
    </>
  );
}
