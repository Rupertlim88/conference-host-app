// A session's page shows when and where it is, its description and pathways, and lists its presentations.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

import { StarButton } from "./my-schedule";
import { GoldBox } from "./ours";
import { session as findSession, talksIn, track } from "./programme";

const TIME = { hour: "numeric", minute: "2-digit", timeZoneName: "short" } as const;

export async function SessionPage({ id }: { id: string }) {
  const session = findSession(id);
  if (!session) notFound();
  const t = await getTranslations("session");
  const format = await getFormatter();
  const talks = talksIn(id);
  return (
    <article className="space-y-6 bg-white p-5 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1>{session.type}</h1>
        <StarButton sessionId={session.id} />
      </div>
      <h2 className="border-l-2 border-line pl-4 text-2xl">{session.title}</h2>
      <p className="text-sm uppercase">
        {format.dateTime(new Date(session.start), { month: "long", day: "numeric", year: "numeric" })} |{" "}
        {format.dateTime(new Date(session.start), TIME)} – {format.dateTime(new Date(session.end), TIME)}
      </p>
      <p className="text-sm text-muted">{t("location", { room: session.room })}</p>
      {session.description && (
        <section className="space-y-2">
          <h3 className="border-l-2 border-line pl-4 text-xl text-link">{t("description")}</h3>
          <p className="text-sm leading-relaxed text-muted">{session.description}</p>
        </section>
      )}
      {session.trackIds.length > 0 && (
        <section className="space-y-2">
          <h3 className="border-l-2 border-line pl-4 text-xl text-link">{t("pathways")}</h3>
          <ul className="ml-6 list-disc text-sm">
            {session.trackIds.map((tid) => (
              <li key={tid}>
                <Link href={`/pathways/${tid}`}>{track(tid)?.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <GoldBox change="session" />
      <section className="space-y-2">
        <h3 className="border-l-2 border-line pl-4 text-xl text-link">{t("presentations")}</h3>
        <ol className="ml-2 border-l-2 border-line">
          {talks.map((talk) => (
            <li key={talk.id} className="relative border-b border-dashed border-line py-4 pl-8">
              <span className="absolute top-6 -left-[7px] size-3 rounded-full bg-link" aria-hidden />
              <p className="text-sm text-link">{format.dateTime(new Date(talk.start), TIME)}</p>
              <Link href={`/abstracts/${talk.id}`} className="text-lg text-brand">
                → {talk.title}
              </Link>
              <p className="text-sm text-muted">{talk.authors.map((a) => a.name).join("; ")}</p>
            </li>
          ))}
        </ol>
        <p className="text-xs text-muted">{t("sample")}</p>
      </section>
    </article>
  );
}
