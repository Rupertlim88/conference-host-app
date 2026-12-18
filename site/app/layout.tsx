import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";

import "@/look/site.css";

// Plus Jakarta Sans, kept with the site's look and served with the site.
const jakarta = localFont({
  src: [
    { path: "../look/plus-jakarta-sans-latin.woff2", weight: "200 800", style: "normal" },
    { path: "../look/plus-jakarta-sans-latin-italic.woff2", weight: "200 800", style: "italic" },
  ],
  display: "swap",
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: { default: "AMS 2027 · Programme", template: "%s · AMS 2027" },
  description: "AMS 2027's published programme, with the conference API's matches for your talk.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#f6f3ee" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body>{children}</body>
    </html>
  );
}
