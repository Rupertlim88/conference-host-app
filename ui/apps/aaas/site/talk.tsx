// A presentation page shows the talk's title, presenters, session, time, room and abstract.
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";

import { GoldBox } from "./ours";
import { session as sessionOf, type Talk } from "./programme";
import { dayName, timeRange } from "./schedule";

export function TalkPage({ talk }: { talk: Talk }) {
  const t = useTranslations("talk");
  const format = useFormatter();
  const session = sessionOf(talk.sessionId)!;
  return (
    <article>
      <Link href={`/session/${session.id}`} className="text-sm">
        ← {t("back")}
      </Link>
      <h1 className="mt-2 text-2xl font-semibold">{talk.title}</h1>
      <p className="mt-2">
        {dayName(format, session.day)}, {timeRange(format, talk.start)}
      </p>
      <p className="text-muted">{session.room}</p>

      <section className="mt-4">
        <h2 className="text-sm font-semibold text-muted">{t("authors")}</h2>
        <ul className="mt-1 text-sm">
          {talk.authors.map((a) => (
            <li key={a.name}>
              <strong>{a.name}</strong>
              {a.affiliation && `, ${a.affiliation}`}
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-4 text-sm">
        {t("session")}{" "}
        <Link href={`/session/${session.id}`} className="font-semibold">
          {session.title}
        </Link>
      </p>

      <section className="mt-5">
        <h2 className="border-b border-line pb-1 text-lg font-semibold">{t("abstract")}</h2>
        <p className="mt-2 leading-relaxed">{talk.abstract ?? t("noAbstract")}</p>
      </section>

      <GoldBox kind="related" />
    </article>
  );
}
