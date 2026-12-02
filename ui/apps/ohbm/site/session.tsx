// Each session has its own page with its time, room and talks.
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
    <article className="space-y-4">
      <Link href={`/schedule/${session.day}`} className="text-sm">
        {t("back", { day })}
      </Link>
      <p className="text-xs font-bold uppercase text-neutral-500">{t("type", { type: session.type })}</p>
      <h1 className="text-2xl font-bold text-navy">{session.title}</h1>
      <div className="space-y-0.5 border-l-4 border-band pl-3 text-sm">
        <p>{t("when", { day, start: format.dateTime(at(session.day, session.start), "time"), end: format.dateTime(at(session.day, session.end), "time") })}</p>
        <p>{t("room", { room: session.room })}</p>
      </div>
      <StarButton id={session.id} />
      <Ours change="session" />
      <section>
        <h2 className="mb-2 bg-band px-3 py-1.5 text-sm font-bold uppercase text-white">{t("talks")}</h2>
        {talks.length === 0 ? (
          <p className="text-sm">{t("noTalks")}</p>
        ) : (
          <ul className="divide-y divide-line">
            {talks.map((talk) => (
              <li key={talk.id} className="py-2.5">
                <span className="mr-2 text-sm text-neutral-500">{format.dateTime(at(session.day, talk.start), "time")}</span>
                <Link href={`/talks/${talk.id}`} className="font-semibold">
                  {talk.title}
                </Link>
                <p className="text-sm">{talk.authors.join(", ")}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
