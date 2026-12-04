// The speakers page lists every speaker with their talks.
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { PageHeader } from "./frame";
import { speakers } from "./programme";

export default async function SpeakersPage() {
  const t = await getTranslations("speakers");
  return (
    <>
      <PageHeader crumb={t("crumb")} title={t("title")} />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <p>{t("intro")}</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {speakers().map((speaker) => (
            <li
              key={speaker.name}
              className="rounded border border-teal/15 p-4"
            >
              <p className="font-serif text-lg font-bold text-teal">
                {speaker.name}
              </p>
              {speaker.affiliation && (
                <p className="text-sm text-ink/70">{speaker.affiliation}</p>
              )}
              <ul className="mt-2 space-y-1 text-sm">
                {speaker.talks.map((talk) => (
                  <li key={talk.id}>
                    <Link
                      href={`/talk/${talk.id}`}
                      className="text-orange hover:underline"
                    >
                      {talk.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
