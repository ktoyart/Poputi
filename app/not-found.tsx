import { Button } from "../components/UI";
export default function Missing() {
  return (
    <main className="wrap py-24">
      <h2 className="mb-5 text-3xl">Страница недоступна</h2>
      <p className="mb-6">
        Проверьте ссылку. Возможно, владелец удалил маршрут.
      </p>
      <Button href="/plan">Открыть карту</Button>
    </main>
  );
}
