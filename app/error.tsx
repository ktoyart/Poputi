"use client";
import { useSearchParams } from "next/navigation";
export default function ErrorPage({ reset }: { reset: () => void }) {
  const en = useSearchParams().get("lang") === "en";
  return (
    <main className="wrap py-12">
      <h2 className="mb-6 text-2xl">
        {en ? "Could not open this page." : "Не удалось открыть страницу."}
      </h2>
      <button className="btn" onClick={() => reset()}>
        {en ? "Retry" : "Повторить"}
      </button>{" "}
      <a href={en ? "/?lang=en" : "/"}>{en ? "Home" : "На главную"}</a>
    </main>
  );
}
