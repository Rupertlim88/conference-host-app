import Link from "next/link";
import { getTranslations } from "next-intl/server";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <div>
      <h2 className="text-3xl font-bold">{t("title")}</h2>
      <Link href="/" className="mt-4 inline-block underline">
        {t("home")}
      </Link>
    </div>
  );
}
