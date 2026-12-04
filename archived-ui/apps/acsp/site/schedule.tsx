// The schedule shows each day's sessions by time block, each session as a row.

import { notFound } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";

import { DayPicks } from "./ours";
import { conference, sessionsOn, talksIn, track, type Session } from "./programme";

export const scheduleParams = () => conference.days.map((day) => ({ day }));

/** The colour class of a session's kind: paper session, pre-organized session or roundtable. */
export const typeClass = (session: Session) => `type-chip type-${session.type.toLowerCase().replace(/[^a-z]/g, "")}`;

/** One session in a list: its kind, title, track, time and number of presentations. */
export function SessionRow({ session }: { session: Session }) {
  const t = useTranslations("program");
  return (
    <Link href={`/session/${session.id}`} className="block px-4 py-3 hover:bg-page">
      <span className={typeClass(session)}>{session.type}</span>
      <p className="mt-1 font-semibold text-band">{session.title}</p>
      <p className="mt-0.5 text-xs text-muted">
        {track(session.trackIds[0]!)?.name} · {session.start}–{session.end} · {t("items", { count: talksIn(session.id).length })}
      </p>
    </Link>
  );
}

export function Schedule({ day = conference.days[0]! }: { day?: string }) {
  const t = useTranslations("program");
  const format = useFormatter();
  if (!conference.days.includes(day)) notFound();
  const sessions = sessionsOn(day);
  const blocks = [...new Set(sessions.map((s) => `${s.start}–${s.end}`))];
  return (
    <>
      <h1 className="text-2xl font-bold text-band">{t("title")}</h1>
      <nav aria-label={t("days")} className="mt-4 grid grid-cols-3 gap-1 rounded-lg bg-white p-1 shadow-sm">
        {conference.days.map((d) => (
          <Link
            key={d}
            href={`/schedule/${d}`}
            aria-current={d === day ? "page" : undefined}
            className={`rounded-md px-2 py-2 text-center text-sm font-semibold ${d === day ? "bg-band text-white" : "text-muted hover:bg-page"}`}
          >
            {format.dateTime(new Date(`${d}T12:00:00Z`), { weekday: "short", month: "short", day: "numeric" })}
          </Link>
        ))}
      </nav>
      <DayPicks />
      {blocks.map((block) => {
        const inBlock = sessions.filter((s) => `${s.start}–${s.end}` === block);
        return (
          <section key={block} className="mt-6">
            <h2 className="mb-2 flex items-baseline gap-2 font-bold text-band">
              {block}
              <span className="text-sm font-normal text-muted">{t("sessions", { count: inBlock.length })}</span>
            </h2>
            <ul className="divide-y divide-line rounded-lg bg-white shadow-sm">
              {inBlock.map((s) => (
                <li key={s.id}>
                  <SessionRow session={s} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
