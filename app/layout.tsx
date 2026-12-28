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

const title = "Clan Wars";
const description = "Six clans, one map, 24 hours. Pick a clan and claim your square.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, siteName: title, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

const skipSeenSplash =
  "try{if(sessionStorage.getItem('splash'))document.documentElement.dataset.splash='seen'}catch{}";

export const viewport: Viewport = {
  themeColor: "#12151e",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${hubot.variable} ${commissioner.variable} ${spline.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: skipSeenSplash }} />
        {children}
      </body>
    </html>
  );
}
