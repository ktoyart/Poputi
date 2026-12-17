import "@fontsource/onest/600.css";
import "@fontsource/onest/400.css";
import "@fontsource/onest/500.css";
import "@fontsource/onest/700.css";

import "./globals.css";
import "./home.css";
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
