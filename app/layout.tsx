import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";

const hubot = localFont({
  src: "../node_modules/@fontsource-variable/hubot-sans/files/hubot-sans-latin-standard-normal.woff2",
  variable: "--font-hubot",
  weight: "200 900",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
});

const commissioner = localFont({
  src: "../node_modules/@fontsource-variable/commissioner/files/commissioner-latin-wght-normal.woff2",
  variable: "--font-commissioner",
  weight: "100 900",
});

const spline = localFont({
  src: "../node_modules/@fontsource-variable/spline-sans-mono/files/spline-sans-mono-latin-wght-normal.woff2",
  variable: "--font-spline",
  weight: "300 700",
});

export const metadata: Metadata = {
  title: "Clan Wars",
  description: "Six clans, one map, 24 hours. Pick a clan and claim your square.",
};

export const viewport: Viewport = {
  themeColor: "#12151e",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${hubot.variable} ${commissioner.variable} ${spline.variable}`}>
      <body>{children}</body>
    </html>
  );
}
