import { notFound } from "next/navigation";
import { get } from "../../storage";
import { Receipt } from "../../../components/Receipt";
import { Card, Header } from "../../../components/UI";
import { Print } from "../../bookings/Action";
export const dynamic = "force-dynamic";
export const metadata = {
  robots: { index: false, follow: false },
  title: "Маршрут поездки · Попути",
};
export default async function Shared({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const row = await get((await params).id);
  if (!row || row.kind !== "share") notFound();
  return (
    <>
      <Header en={false} />
      <main className="mx-auto max-w-2xl p-6">
        <p className="mb-5">
          Маршрут для просмотра
          {JSON.parse(row.trip).stops[0]?.offer ? "" : " · Демо"}
        </p>
        <Card>
          <Receipt trip={JSON.parse(row.trip)} en={false} />
          <Print en={false} />
        </Card>
      </main>
    </>
  );
}
