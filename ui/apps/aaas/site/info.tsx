// General Information gives a short note, in the demo's own words, on each topic the meeting's information menu covers.
import { useTranslations } from "next-intl";

const TOPICS = ["badge", "sections", "policies", "rooms", "resources", "emergency", "land", "development", "coi", "disclaimers"] as const;
const MEETING_SITE = "https://meetings.aaas.org/";

export function Info() {
  const t = useTranslations("info");
  return (
    <div>
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      <p className="mt-2 text-muted">{t("intro")}</p>
      <nav className="mt-4 flex flex-wrap gap-2 text-sm">
        {TOPICS.map((key) => (
          <a key={key} href={`#${key}`} className="rounded-full border border-line px-3 py-1 no-underline">
            {t(`topics.${key}.title`)}
          </a>
        ))}
      </nav>
      {TOPICS.map((key) => (
        <section key={key} id={key} className="mt-5 border-b border-line pb-4">
          <h2 className="text-lg font-semibold">{t(`topics.${key}.title`)}</h2>
          <p className="mt-1">{t(`topics.${key}.body`)}</p>
        </section>
      ))}
      <p className="mt-5">
        <a href={MEETING_SITE}>{t("more")} ↗</a>
      </p>
    </div>
  );
}
