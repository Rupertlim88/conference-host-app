// A session page shows when and where the session is, who leads it, what it is about, and each presentation in it.
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";

import { MyScheduleStar } from "./my-schedule";
import { GoldBox } from "./ours";
import { talksOf, tracks, typeName, type Session } from "./programme";
import { dayName, timeRange } from "./schedule";

export function SessionPage({ session }: { session: Session }) {
  const t = useTranslations("session");
  const format = useFormatter();
  const talks = talksOf(session.id);
  const sections = tracks.filter((x) => session.trackIds.includes(x.id));
  return (
    <article>
      <Link href={`/types/${session.type}`} className="text-xs font-semibold tracking-wide uppercase">
        {typeName(session.type)}
      </Link>
      <h1 className="mt-1 text-2xl font-semibold">{session.title}</h1>
      <p className="mt-2">
        <Link href={`/day/${session.day}`}>
          {t("when", { day: dayName(format, session.day), time: timeRange(format, session.start, session.end) })}
        </Link>
      </p>
      <p className="text-muted">{session.room}</p>
      <MyScheduleStar sessionId={session.id} />

      {session.people.length > 0 && (
        <section className="mt-5">
          <h2 className="text-sm font-semibold text-muted">{t("people")}</h2>
          <ul className="mt-1 space-y-0.5 text-sm">
            {session.people.map((p) => (
              <li key={p.name}>
                <strong>{p.name}</strong>
                {p.affiliation && `, ${p.affiliation}`}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-5">
        <h2 className="text-sm font-semibold text-muted">{t("description")}</h2>
        <p className="mt-1 leading-relaxed">{session.description ?? t("noDescription")}</p>
      </section>

      <GoldBox kind="session" />

      <section className="mt-6">
        <h2 className="border-b border-line pb-1 text-lg font-semibold">{t("talks")}</h2>
        {talks.length === 0 && <p className="mt-3 text-muted">{t("noTalks")}</p>}
        <ul>
          {talks.map((talk) => (
            <li key={talk.id} className="flex gap-3 border-b border-line py-3">
              <p className="w-20 shrink-0 text-sm text-muted">{timeRange(format, talk.start)}</p>
              <div className="min-w-0">
                <Link href={`/talk/${talk.id}`} className="font-semibold">
                  {talk.title}
                </Link>
                <p className="text-sm">
                  {talk.authors.map((a) => (
                    <span key={a.name}>
                      <strong>{a.name}</strong>
                      {a.affiliation && `, ${a.affiliation}`}
                    </span>
                  ))}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {sections.length > 0 && (
        <section className="mt-6">
          <h2 className="text-sm font-semibold text-muted">{t("sections")}</h2>
          <ul className="mt-2 flex flex-wrap gap-2 text-sm">
            {sections.map((x) => (
              <li key={x.id}>
                <Link href={`/sections/${x.id}`} className="rounded-full border border-line px-3 py-1 no-underline">
                  {x.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
