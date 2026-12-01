import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { Frame } from "@/site/frame";
import { conference } from "@/site/programme";
import "@/site/theme.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: t("title"), description: t("description") };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <NextIntlClientProvider>
          <Frame days={conference.days}>{children}</Frame>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
