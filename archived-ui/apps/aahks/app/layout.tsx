import "@/site/theme.css";

import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";

import { Frame } from "@/site/frame";

export { generateMetadata } from "@/site/frame";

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
