import { getTranslations } from "next-intl/server";

export default async function Home() {
  const t = await getTranslations("demo");
  return <main>{t("building")}</main>;
}
