// Each talk has its own page with its speakers, session, time and place, but never the abstract text.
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
    <article className="space-y-5">
      <h1 className="text-3xl font-bold text-ink">{talk.title}</h1>
      <section>
        <h2 className="text-sm font-bold uppercase text-neutral-500">{t("authors")}</h2>
        <ul>
          {talk.authors.map((name, i) => (
            <li key={name}>
              <span className="font-semibold">{name}</span>
              {talk.affiliations?.[i] && <span className="text-neutral-600">, {talk.affiliations[i]}</span>}
            </li>
          ))}
        </ul>
      </section>
      <div className="space-y-1 border-l-4 border-coral pl-3 text-sm">
        <p>
          {t("session")}: <Link href={`/sessions/${session.id}`}>{session.code ? `${session.code} ${session.title}` : session.title}</Link>
        </p>
        <p>{t("when", { day: format.dateTime(at(session.day, "12:00"), "day"), start: format.dateTime(at(session.day, talk.start), "time") })}</p>
        <p>{t("room", { room: session.room })}</p>
      </div>
      <section>
        <h2 className="mb-2 border-b-3 border-coral pb-1 text-xl font-bold text-indigo-brand">{t("abstract")}</h2>
        <p className="text-sm leading-relaxed">{t("noAbstract")}</p>
      </section>
      <Ours change="related" />
    </article>
  );
}
