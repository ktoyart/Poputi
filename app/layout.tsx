import "@fontsource/oswald/700.css";
import "@fontsource/onest/400.css";
import "@fontsource/onest/500.css";
import "@fontsource/onest/700.css";
import "@fontsource/jetbrains-mono/700.css";
import "./globals.css";
export const metadata = {
  title: "Попути — планировщик поездок на карте",
  description: "Соберите отель, билеты и развлечения в один маршрут.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
