// Session types list the kinds of session, and each type opens all of its sessions.

import { notFound } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";

import { TypesForYou } from "./ours";
import { conference, sessionsIn, track, tracks } from "./programme";
import { SessionCard } from "./schedule";

export const typeParams = () => tracks.map((t) => ({ id: t.id }));

export function SessionTypes() {
  const t = useTranslations("types");
  return (
    <>
      <h1 className="text-2xl font-medium">{t("title")}</h1>
      <p className="mt-1 text-sm text-muted">{t("intro")}</p>
      <TypesForYou />
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {tracks.map((tr) => (
          <li key={tr.id}>
            <Link href={`/types/${tr.id}`} className={`block rounded-lg border border-l-4 border-line bg-white p-4 hover:shadow-sm edge-${tr.id}`}>
              <span className={`type-chip type-${tr.id}`}>{tr.name}</span>
              <p className="mt-2 text-sm text-muted">{t("sessions", { count: sessionsIn(tr.id).length })}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export function SessionType({ id }: { id: string }) {
  const t = useTranslations("types");
  const format = useFormatter();
  const type = track(id);
  if (!type) notFound();
  const sessions = sessionsIn(id);
  return (
    <>
      <Link href="/types" className="text-sm text-accent hover:underline">
        {t("back")}
      </Link>
      <h1 className="mt-2 flex items-center gap-3 text-2xl font-medium">
        <span className={`type-chip type-${id}`}>{type.name}</span>
        <span className="text-base text-muted">{t("sessions", { count: sessions.length })}</span>
      </h1>
      {conference.days
        .filter((day) => sessions.some((s) => s.day === day))
        .map((day) => (
          <section key={day} className="mt-6">
            <h2 className="mb-2 text-sm font-semibold">
              {format.dateTime(new Date(`${day}T12:00:00Z`), { weekday: "long", day: "numeric", month: "long" })}
            </h2>
            <ul className="grid gap-2 lg:grid-cols-2">
              {sessions
                .filter((s) => s.day === day)
                .map((s) => (
                  <li key={s.id}>
                    <SessionCard session={s} />
                  </li>
                ))}
            </ul>
          </section>
        ))}
    </>
  );
}
