// A talk's page shows its title, topic, number, authors, place in the programme and abstract.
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
    <article className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <p className="text-sm">
        <Link href={`/sessions/${session.id}`}>{t("back", { session: session.title })}</Link>
      </p>
      <h1 className="border-b-2 border-amber pb-4 text-3xl sm:text-4xl">{talk.title}</h1>
      <div className="grid gap-6 rounded bg-plum p-6 text-white sm:grid-cols-2 sm:p-8">
        <div className="space-y-4">
          {talk.topic && (
            <div>
              <h2 className="text-2xl font-semibold text-white">{t("topic")}</h2>
              <p className="text-sm">{talk.topic}</p>
            </div>
          )}
          <div>
            <h2 className="text-2xl font-semibold text-white">{talk.byline ? t("authors") : t("speakers")}</h2>
            <p className="text-sm">{talk.byline ?? talk.authors.map((a) => a.name).join("; ")}</p>
          </div>
        </div>
        <div className="space-y-2">
          {talk.code && <h2 className="text-2xl font-semibold text-white">{t("number", { code: talk.code })}</h2>}
          <p className="text-sm">
            {t("when", {
              day: format.dateTime(dayDate(session.day), { weekday: "long", month: "long", day: "numeric" }),
              time: format.dateTime(new Date(talk.start), { hour: "numeric", minute: "2-digit" }),
              room: session.room,
            })}
          </p>
        </div>
      </div>
      <p className="leading-relaxed">{talk.abstract ?? t("noAbstract")}</p>
      {talk.link && (
        <a href={talk.link} target="_blank" rel="noreferrer" className="text-sm">
          {t("source")}
        </a>
      )}
      <GoldBox change="related" />
    </article>
  );
}
