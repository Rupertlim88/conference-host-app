// A presentation's page shows its title, speakers, place in the programme and description.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

import { GoldBox } from "./ours";
import { dayDate, session as findSession, talk as findTalk } from "./programme";

export async function TalkPage({ id }: { id: string }) {
  const talk = findTalk(id);
  const session = talk && findSession(talk.sessionId);
  if (!talk || !session) notFound();
  const t = await getTranslations("talk");
  const format = await getFormatter();
  return (
    <article className="space-y-4">
      <p className="text-sm">
        <Link href={`/sessions/${session.id}`}>{t("back", { session: session.title })}</Link>
      </p>
      <h1>{talk.title}</h1>
      <p className="text-sm">
        {t("when", {
          day: format.dateTime(dayDate(session.day), { weekday: "long", month: "long", day: "numeric" }),
          time: format.dateTime(new Date(talk.start), { hour: "numeric", minute: "2-digit" }),
          room: session.room,
        })}
      </p>
      <ul className="space-y-1 text-sm">
        {talk.authors.map((a, i) => (
          <li key={`${a.name}-${i}`}>
            <span className={i === 0 ? "font-bold" : "font-semibold"}>{a.name}</span>
            {a.affiliation && <span className="text-muted">, {a.affiliation}</span>}
          </li>
        ))}
      </ul>
      <section className="space-y-2">
        <h2>{t("abstract")}</h2>
        <p className="text-sm leading-relaxed">{talk.abstract ?? t("noAbstract")}</p>
      </section>
      <GoldBox change="related" />
    </article>
  );
}
