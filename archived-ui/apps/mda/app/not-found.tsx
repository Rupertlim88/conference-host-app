import Link from "next/link";
import { getTranslations } from "next-intl/server";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <div className="mx-auto max-w-6xl space-y-2 px-4 py-10">
      <h1>{t("title")}</h1>
      <p className="text-sm">{t("body")}</p>
      <Link href="/">{t("home")}</Link>
    </div>
  );
}
