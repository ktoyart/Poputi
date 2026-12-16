import { Oswald, Onest, JetBrains_Mono } from "next/font/google";
import "./globals.css";
const display = Oswald({
  weight: "700",
  subsets: ["latin", "cyrillic"],
  variable: "--oswald",
});
const body = Onest({
  weight: ["400", "500", "700"],
  subsets: ["latin", "cyrillic"],
  variable: "--onest",
});
const mono = JetBrains_Mono({
  weight: "700",
  subsets: ["latin", "cyrillic"],
  variable: "--jetbrains",
});
export const metadata = {
  title: "Попути — планировщик поездок на карте",
  description: "Соберите отель, билеты и развлечения в один маршрут.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ru"
      className={display.variable + " " + body.variable + " " + mono.variable}
    >
      <body>{children}</body>
    </html>
  );
}
