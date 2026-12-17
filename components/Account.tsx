"use client";
import { useRef, useEffect, useState, type FormEvent } from "react";
import {
  Eye,
  EyeOff,
  LoaderCircle,
  LogOut,
  UserRound,
  Tickets,
} from "lucide-react";
import { authClient } from "../lib/auth-client";
import { Modal } from "./Modal";

type Member = { id: string; email: string };

function transferDraft(id: string) {
  try {
    const live = localStorage.getItem("poputi2:live");
    if (live) {
      sessionStorage.setItem("poputi:" + id + ":live", live);
      localStorage.removeItem("poputi2:live");
    }
    const draft = localStorage.getItem("poputi2");
    if (draft) {
      sessionStorage.setItem("poputi:" + id, draft);
      localStorage.removeItem("poputi2");
      localStorage.removeItem("poputi1");
    }
  } catch {
    /* Storage can be disabled. Server copies remain available. */
  }
}

export function Account({ en, user }: { en: boolean; user: Member | null }) {
  const t = (ru: string, eng: string) => (en ? eng : ru);
  const [open, setOpen] = useState(false),
    [register, setRegister] = useState(false),
    [visible, show] = useState(false),
    [busy, setBusy] = useState(false),
    [error, warn] = useState(""),
    [retry, setRetry] = useState<Member | null>(null);
  const title = user
    ? t("Мой аккаунт", "My account")
    : register
      ? t("Регистрация", "Sign up")
      : t("Вход в Попути", "Sign in to Poputi");
  const signIn = t("Войти", "Sign in"),
    signUp = t("Создать аккаунт", "Create account");
  const authChanges = useRef<BroadcastChannel | null>(null);
  useEffect(() => {
    // Keep other tabs from saving trips under a different account.
    const channel =
      typeof BroadcastChannel === "undefined"
        ? null
        : new BroadcastChannel("poputi:auth");
    authChanges.current = channel;
    if (channel) channel.onmessage = () => location.reload();
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) location.reload();
    };
    window.addEventListener("pageshow", restore);
    return () => {
      channel?.close();
      window.removeEventListener("pageshow", restore);
    };
  }, []);
  function refresh() {
    authChanges.current?.postMessage("refresh");
    location.reload();
  }
  function close() {
    if (busy) return;
    if (retry) return refresh();
    setOpen(false);
    warn("");
    show(false);
    setRegister(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    setBusy(true);
    warn("");
    let member = retry;
    try {
      if (user) {
        const result = await authClient.signOut();
        if (result.error) throw new Error();
        try {
          sessionStorage.removeItem("poputi:" + user.id);
          sessionStorage.removeItem("poputi:" + user.id + ":live");
        } catch {}
        refresh();
        return;
      }
      if (!member) {
        const email = String(data.get("email")).trim().toLowerCase(),
          password = String(data.get("password"));
        const result = register
          ? await authClient.signUp.email({
              email,
              password,
              name: email.split("@")[0],
            })
          : await authClient.signIn.email({
              email,
              password,
              rememberMe: data.has("remember"),
            });
        if (result.error) {
          const { status, code } = result.error;
          if (status === 429)
            warn(
              t(
                "Слишком много попыток. Попробуйте через минуту.",
                "Too many attempts. Try again in a minute.",
              ),
            );
          else if (code?.startsWith("USER_ALREADY_EXISTS"))
            warn(
              t(
                "Этот email уже зарегистрирован. Войдите в аккаунт.",
                "This email is already registered. Sign in instead.",
              ),
            );
          else if (status >= 500) throw new Error();
          else
            warn(
              register
                ? t(
                    "Проверьте email и пароль.",
                    "Check your email and password.",
                  )
                : t(
                    "Неверный email или пароль.",
                    "Incorrect email or password.",
                  ),
            );
          return;
        }
        member = result.data.user;
        transferDraft(member.id);
      }
      const claim = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      if (!claim.ok) throw new Error();
      refresh();
    } catch {
      setRetry(member);
      warn(
        member
          ? t(
              "Вы вошли, но перенести поездки не удалось. Повторите перенос.",
              "Signed in. Retry importing your trips.",
            )
          : t(
              "Не удалось подключиться к сервису. Повторите попытку.",
              "Unable to connect. Try again.",
            ),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        className="accountTrigger"
        aria-label={user ? title : signIn}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {user ? (
          <b>{user.email[0].toUpperCase()}</b>
        ) : (
          <>
            <UserRound size={18} />
            <span>{signIn}</span>
          </>
        )}
      </button>
      {open && (
        <Modal en={en} title={title} close={close}>
          <form className="accountForm" onSubmit={submit}>
            <Tickets size={34} aria-hidden />
            <h2>{title}</h2>
            {user ? (
              <>
                <p className="break-all">{user.email}</p>
                <a
                  className="btn"
                  href={en ? "/bookings?lang=en" : "/bookings"}
                >
                  {t("Мои поездки", "My trips")}
                </a>
                <button disabled={busy} className="secondary">
                  <LogOut size={18} />
                  {t("Выйти", "Sign out")}
                </button>
              </>
            ) : retry ? (
              <button className="btn" disabled={busy}>
                {t("Перенести поездки", "Import trips")}
              </button>
            ) : (
              <>
                <p>
                  {t(
                    "После входа сохранённые поездки из этого браузера появятся в аккаунте.",
                    "After sign-in, trips saved in this browser will appear in your account.",
                  )}
                </p>
                <label>
                  Email
                  <input
                    type="email"
                    name="email"
                    required
                    autoComplete="email"
                    placeholder="name@example.com"
                    maxLength={254}
                  />
                </label>
                <label>
                  {t("Пароль", "Password")}
                  <span className="passwordField">
                    <input
                      key={String(register)}
                      type={visible ? "text" : "password"}
                      name="password"
                      autoComplete={
                        register ? "new-password" : "current-password"
                      }
                      required
                      minLength={8}
                      maxLength={128}
                      placeholder={t("От 8 символов", "At least 8 characters")}
                    />
                    <button
                      type="button"
                      aria-label={
                        visible
                          ? t("Скрыть пароль", "Hide password")
                          : t("Показать пароль", "Show password")
                      }
                      onClick={() => show(!visible)}
                    >
                      {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </span>
                </label>
                {!register && (
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="remember" defaultChecked />
                    {t("Запомнить меня", "Remember me")}
                  </label>
                )}
                <button className="btn" disabled={busy}>
                  {busy && <LoaderCircle className="animate-spin" size={18} />}
                  {register ? signUp : signIn}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className="switchAuth"
                  onClick={() => {
                    setRegister(!register);
                    warn("");
                    show(false);
                  }}
                >
                  {register
                    ? t(
                        "Уже есть аккаунт? Войти",
                        "Already registered? Sign in",
                      )
                    : t("Зарегистрироваться", "Sign up")}
                </button>
                <small>
                  {t(
                    "Для входа и сохранения поездок нужны ",
                    "Sign-in and saved trips require ",
                  )}
                  <a
                    className="underline"
                    href={en ? "/privacy?lang=en" : "/privacy"}
                    target="_blank"
                  >
                    cookie
                  </a>
                  .
                </small>
              </>
            )}
            {error && (
              <p role="alert" className="text-error">
                {error}
              </p>
            )}
          </form>
        </Modal>
      )}
    </>
  );
}
