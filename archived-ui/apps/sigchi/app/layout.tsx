import "@/site/theme.css";

import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { Frame } from "@/site/frame";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: t("title"), description: t("description") };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <NextIntlClientProvider>
          <Frame>{children}</Frame>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
