// A session's page shows when and where it is, its description and chairs, and lists its papers with their authors.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

import { StarButton } from "./my-schedule";
import { GoldBox } from "./ours";
import { dayDate, session as findSession, talksIn, track } from "./programme";

const TIME = { hour: "numeric", minute: "2-digit" } as const;

export async function SessionPage({ id }: { id: string }) {
  const session = findSession(id);
  if (!session) notFound();
  const t = await getTranslations("session");
  const format = await getFormatter();
  const talks = talksIn(id);
  return (
    <article className="space-y-4">
      <p className="text-sm">
        <Link href={`/program/${session.day}`}>{format.dateTime(dayDate(session.day), { weekday: "long", month: "long", day: "numeric" })}</Link>
      </p>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{t("number", { number: session.number, type: session.type })}</p>
      <h1>{session.title}</h1>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-muted">{t("when")}</dt>
        <dd>
          {t("time", {
            day: format.dateTime(dayDate(session.day), { weekday: "long", month: "long", day: "numeric" }),
            start: format.dateTime(new Date(session.start), TIME),
            end: format.dateTime(new Date(session.end), TIME),
          })}
        </dd>
        <dt className="text-muted">{t("where")}</dt>
        <dd>{session.room}</dd>
        <dt className="text-muted">{t("programs")}</dt>
        <dd className="space-x-2">
          {session.trackIds.map((tid) => (
            <Link key={tid} href={`/streams/${tid}`}>
              {track(tid)?.title}
            </Link>
          ))}
        </dd>
      </dl>
      <StarButton sessionId={session.id} />
      {session.description && <p className="text-sm">{session.description}</p>}
      <GoldBox change="session" />
      {talks.length > 0 && (
      <section className="space-y-2">
        <h2>{t("talks")}</h2>
        <ul className="divide-y divide-line">
          {talks.map((talk) => (
            <li key={talk.id} className="grid gap-1 py-3 sm:grid-cols-[6rem_1fr]">
              <span className="text-sm text-muted">{format.dateTime(new Date(talk.start), TIME)}</span>
              <div>
                <Link href={`/papers/${talk.id}`} className="font-semibold">
                  {talk.title}
                </Link>
                <p className="text-xs text-muted">{t("paper", { paper: talk.paper ?? "" })}</p>
                <p className="text-sm text-muted">{talk.byline}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted">{t("sample")}</p>
      </section>
      )}
    </article>
  );
}
