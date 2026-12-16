import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  title: "ТамакSave KG — спасаем еду в Бишкеке",
  description: "Боксы с едой со скидкой до 60% от кафе и пекарен Бишкека",
};

export const viewport: Viewport = { themeColor: "#064E3B", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${inter.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
