"use client";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
export function Modal({
  close,
  children,
  en = false,
  title,
}: {
  close: () => void;
  children: React.ReactNode;
  en?: boolean;
  title?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      className="panel"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            close();
        }
      }}
    >
      <div className="dialogBody">
        <button
          className="float-right"
          aria-label={en ? "Close" : "Закрыть"}
          onClick={close}
        >
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
