// A session's page shows when and where it is, and lists its talks with their speakers.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

import { Band } from "./frame";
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
  const poster = session.type === "Poster Session";
  return (
    <>
      <Band title={session.title}>
        {t("time", {
          day: format.dateTime(dayDate(session.day), { weekday: "long", month: "long", day: "numeric" }),
          start: format.dateTime(new Date(session.start), TIME),
          end: format.dateTime(new Date(session.end), TIME),
          room: session.room,
        })}
      </Band>
      <article className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-plum p-5 text-white">
          <div className="space-y-1 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/80">{session.type}</p>
            <p>
              {session.trackIds.map((tid) => (
                <Link key={tid} href={`/tracks/${tid}`} className="font-semibold text-white underline">
                  {track(tid)?.title}
                </Link>
              ))}
            </p>
          </div>
          <StarButton sessionId={session.id} />
        </div>
        {session.description && <p className="text-sm leading-relaxed">{session.description}</p>}
        <GoldBox change="session" />
        {talks.length > 0 && (
          <section className="space-y-2">
            <h2 className="border-b-2 border-amber pb-2">{poster ? t("posters") : t("talks")}</h2>
            <ul className="divide-y divide-line">
              {talks.map((talk) => (
                <li key={talk.id} className="grid gap-1 py-3 sm:grid-cols-[6rem_1fr]">
                  <span className="text-sm text-muted">{poster ? `# ${talk.code ?? ""}` : format.dateTime(new Date(talk.start), TIME)}</span>
                  <div>
                    <Link href={`/abstracts/${talk.id}`} className="font-semibold">
                      {talk.title}
                    </Link>
                    <p className="text-sm text-muted">{talk.authors.map((a) => a.name).join("; ") || t("noSpeaker")}</p>
                  </div>
                </li>
              ))}
            </ul>
            {poster && <p className="text-xs text-muted">{t("posterSample")}</p>}
          </section>
        )}
      </article>
    </>
  );
}
