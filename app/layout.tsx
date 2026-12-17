import "@fontsource/oswald/700.css";
import "@fontsource/onest/400.css";
import "@fontsource/onest/500.css";
import "@fontsource/onest/700.css";
import "@fontsource/jetbrains-mono/700.css";
import "./globals.css";
import { isEnglish } from "./locale";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang={(await isEnglish()) ? "en" : "ru"}>
      <body>{children}</body>
    </html>
  );
}
