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

const digits = localFont({
  src: "../node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-standard-normal.woff2",
  variable: "--font-digits",
  weight: "200 900",
  adjustFontFallback: false,
  declarations: [
    { prop: "font-stretch", value: "75% 125%" },
    { prop: "unicode-range", value: "U+0030-0039" },
  ],
});

const title = "Clan Wars";
const description = "Pick a clan. Claim a square.";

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
      className={`${hubot.variable} ${digits.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: skipSeenSplash }} />
        {children}
      </body>
    </html>
  );
}
