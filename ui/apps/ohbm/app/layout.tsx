import "@/site/theme.css";

import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { Frame } from "@/site/frame";
import { tracks } from "@/site/programme";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("site");
  return { title: t("name"), description: t("tagline") };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <NextIntlClientProvider>
          <Frame tracks={tracks}>{children}</Frame>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
