import { Button } from "../components/UI";
import { isEnglish, pageMetadata } from "./locale";
export const generateMetadata = pageMetadata(
  "Страница недоступна",
  "Page unavailable",
);
export default async function Missing() {
  const en = await isEnglish();
  return (
    <main className="wrap py-24">
      <h2 className="mb-5 text-3xl">
        {en ? "Page unavailable" : "Страница недоступна"}
      </h2>
      <p className="mb-6">
        {en
          ? "Check the link. The owner may have deleted the trip."
          : "Проверьте ссылку. Возможно, владелец удалил маршрут."}
      </p>
      <Button href={en ? "/plan?lang=en" : "/plan"}>
        {en ? "Open map" : "Открыть карту"}
      </Button>
    </main>
  );
}
