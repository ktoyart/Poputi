"use client";
import { useState } from "react";
export function Action({
  id,
  pay,
  en,
}: {
  id: string;
  pay?: boolean;
  en: boolean;
}) {
  const [busy, set] = useState(false);
  return (
    <button
      disabled={busy}
      className={pay ? "btn" : "secondary"}
      onClick={async () => {
        if (
          !confirm(
            pay
              ? en
                ? "Simulate payment?"
                : "Провести тестовую оплату?"
              : en
                ? "Cancel booking?"
                : "Отменить бронь?",
          )
        )
          return;
        set(true);
        try {
          const r = await fetch("/api/booking", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, action: pay ? "pay" : "cancel" }),
          });
          if (!r.ok) throw Error();
          location.reload();
        } catch {
          set(false);
          alert(en ? "Try again" : "Повторите попытку");
        }
      }}
    >
      {pay
        ? en
          ? "Test payment"
          : "Тестовая оплата"
        : en
          ? "Cancel"
          : "Отменить бронь"}
    </button>
  );
}
export function Print({ en }: { en: boolean }) {
  return (
    <button onClick={() => window.print()} className="secondary">
      {en ? "Print" : "Распечатать"}
    </button>
  );
}
export function Remove({ id, en }: { id: string; en: boolean }) {
  const [busy, set] = useState(false);
  return (
    <button
      className="secondary"
      disabled={busy}
      onClick={async () => {
        if (
          !confirm(
            en
              ? "Remove this copy and disable its link?"
              : "Удалить эту копию и отключить её ссылку?",
          )
        )
          return;
        set(true);
        try {
          const r = await fetch("/api/booking", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, action: "remove" }),
          });
          if (!r.ok) throw Error();
          location.reload();
        } catch {
          set(false);
          alert(en ? "Try again" : "Повторите попытку");
        }
      }}
    >
      {en ? "Delete copy" : "Удалить копию"}
    </button>
  );
}
