"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="wrap py-12">
      <h2 className="mb-6 text-2xl">Не удалось открыть страницу.</h2>
      <button className="btn" onClick={() => reset()}>
        Повторить
      </button>{" "}
      <a href="/">На главную</a>
    </main>
  );
}
