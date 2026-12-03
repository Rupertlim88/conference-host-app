// A presentation's page shows its title, authors and place in the programme, and points to ASN's own page for the abstract.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

import { GoldBox } from "./ours";
import { session as findSession, talk as findTalk } from "./programme";

export async function TalkPage({ id }: { id: string }) {
  const talk = findTalk(id);
  const session = talk && findSession(talk.sessionId);
  if (!talk || !session) notFound();
  const t = await getTranslations("talk");
  const format = await getFormatter();
  return (
    <article className="space-y-5 bg-white p-5 shadow-sm sm:p-8">
      {talk.code && <p className="text-xs uppercase tracking-[0.12em] text-muted">{t("code", { code: talk.code })}</p>}
      <h1 className="text-2xl">{talk.title}</h1>
      <section className="space-y-1">
        <h2 className="text-lg">{t("sessionInformation")}</h2>
        <p className="text-sm">
          <Link href={`/sessions/${session.id}`}>{session.title}</Link>
        </p>
        <p className="text-sm text-muted">
          {t("when", {
            day: format.dateTime(new Date(talk.start), { month: "long", day: "numeric", year: "numeric" }),
            time: format.dateTime(new Date(talk.start), { hour: "numeric", minute: "2-digit", timeZoneName: "short" }),
            room: session.room,
          })}
        </p>
      </section>
      {talk.authors.length > 0 && (
      <section className="space-y-1">
        <h2 className="text-lg">{talk.code ? t("authors") : t("speakers")}</h2>
        <ul className="ml-6 list-disc text-sm">
          {talk.authors.map((a, i) => (
            <li key={`${a.name}-${i}`}>
              {a.name}
              {a.affiliation && <span className="text-muted">, {a.affiliation}</span>}
            </li>
          ))}
        </ul>
      </section>
      )}
      <section className="space-y-1 border-l-4 border-teal bg-paper p-4 text-sm">
        <p>{talk.link ? t("abstractElsewhere") : t("noAbstract")}</p>
        {talk.link && (
          <a href={talk.link} target="_blank" rel="noreferrer">
            {t("abstractLink")}
          </a>
        )}
      </section>
      <GoldBox change="related" />
    </article>
  );
}
