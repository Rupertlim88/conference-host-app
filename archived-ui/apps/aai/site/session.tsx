// Each session has its own page with its code, time, room, chairs and speakers.
import Link from "next/link";
import { notFound } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";

import { StarButton } from "./my-schedule";
import { Ours } from "./ours";
import { at, sessionById, talksIn } from "./programme";

export function SessionPage({ id }: { id: string }) {
  const t = useTranslations("session");
  const format = useFormatter();
  const session = sessionById(id);
  if (!session) notFound();
  const day = format.dateTime(at(session.day, "12:00"), "day");
  const talks = talksIn(session.id);
  return (
    <article className="space-y-5">
      <Link href={`/schedule/${session.day}`} className="text-sm">
        {t("back", { day })}
      </Link>
      <p className="text-sm font-bold uppercase text-neutral-500">
        {session.type}
        {session.code && ` · ${t("code", { code: session.code })}`}
      </p>
      <h1 className="text-3xl font-bold text-ink">{session.title}</h1>
      <div className="space-y-1 text-sm">
        <p className="font-bold">{t("when", { day, start: format.dateTime(at(session.day, session.start), "time"), end: format.dateTime(at(session.day, session.end), "time") })}</p>
        <p>{t("room", { room: session.room })}</p>
        {session.notes && <p className="text-neutral-600">{session.notes}</p>}
      </div>
      <StarButton id={session.id} />
      <Ours change="session" />
      <section>
        <h2 className="mb-3 border-b-3 border-coral pb-1 text-xl font-bold text-indigo-brand">{t("talks")}</h2>
        {talks.length === 0 ? (
          <p className="text-sm">{t("noTalks")}</p>
        ) : (
          <ul className="divide-y divide-line">
            {talks.map((talk) => (
              <li key={talk.id} className="py-3">
                <Link href={`/talks/${talk.id}`} className="font-bold">
                  {talk.title}
                </Link>
                <p className="text-sm">
                  {talk.authors.map((name, i) => (
                    <span key={name} className="mr-3 inline-block">
                      <span className="font-semibold">{name}</span>
                      {talk.affiliations?.[i] && <span className="text-neutral-600">, {talk.affiliations[i]}</span>}
                    </span>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
