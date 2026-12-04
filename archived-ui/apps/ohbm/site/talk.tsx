// Each talk has its own page with its speakers, session, time and abstract.
import Link from "next/link";
import { notFound } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";

import { Ours } from "./ours";
import { at, sessionById, talkById } from "./programme";

export function TalkPage({ id }: { id: string }) {
  const t = useTranslations("talk");
  const format = useFormatter();
  const talk = talkById(id);
  const session = talk && sessionById(talk.sessionId);
  if (!talk || !session) notFound();
  return (
    <article className="space-y-4">
      <h1 className="text-2xl font-bold text-navy">{talk.title}</h1>
      <p>
        <span className="font-semibold">{t("authors")}: </span>
        {talk.authors.join(", ")}
      </p>
      <div className="space-y-0.5 border-l-4 border-band pl-3 text-sm">
        <p>
          {t("session")}: <Link href={`/sessions/${session.id}`}>{session.title}</Link>
        </p>
        <p>{t("when", { day: format.dateTime(at(session.day, "12:00"), "day"), start: format.dateTime(at(session.day, talk.start), "time") })}</p>
        <p>{t("room", { room: session.room })}</p>
      </div>
      <section>
        <h2 className="mb-2 bg-band px-3 py-1.5 text-sm font-bold uppercase text-white">{t("abstract")}</h2>
        <p className="whitespace-pre-line text-sm leading-relaxed">{talk.abstract ?? t("noAbstract")}</p>
      </section>
      <Ours change="related" />
    </article>
  );
}
