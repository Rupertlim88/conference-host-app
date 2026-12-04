// A paper's page shows its title, number, authors and place in the programme, and points to OnePetro for its abstract.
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
      {talk.paper && <p className="text-sm font-semibold text-navy">{t("paper", { paper: talk.paper })}</p>}
      <p className="text-sm">{talk.byline}</p>
      <section className="space-y-2 border-l-4 border-amber bg-wash p-4 text-sm">
        <p>{t("abstractElsewhere")}</p>
        <a href="https://onepetro.org" target="_blank" rel="noreferrer">
          {t("onepetro")}
        </a>
      </section>
      {session.description && (
        <section className="space-y-2">
          <h2>{t("aboutSession")}</h2>
          <p className="text-sm leading-relaxed text-muted">{session.description}</p>
        </section>
      )}
      <GoldBox change="related" />
    </article>
  );
}
