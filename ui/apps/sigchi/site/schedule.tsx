// The program shows each day's sessions by time, each session as a card.

import { notFound } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";

import { DayPicks } from "./ours";
import { conference, sessionsOn, talksIn, track, type Session } from "./programme";

export const programParams = () => conference.days.map((day) => ({ day }));

/** One session in a list: its type, title, time, room and how many items it holds. */
export function SessionCard({ session }: { session: Session }) {
  const t = useTranslations("program");
  const trackId = session.trackIds[0]!;
  return (
    <Link
      href={`/session/${session.id}`}
      className={`block rounded-lg border border-l-4 border-line bg-white p-3 hover:shadow-sm edge-${trackId}`}
    >
      <span className={`type-chip type-${trackId}`}>{track(trackId)?.name}</span>
      <p className="mt-1 font-medium">{session.title}</p>
      <p className="mt-1 text-xs text-muted">
        {session.start}–{session.end}
        {session.room ? ` · ${session.room}` : ""} · {t("items", { count: talksIn(session.id).length })}
      </p>
    </Link>
  );
}

export function Program({ day = conference.days[0]! }: { day?: string }) {
  const t = useTranslations("program");
  const format = useFormatter();
  if (!conference.days.includes(day)) notFound();
  const sessions = sessionsOn(day);
  const slots = [...new Set(sessions.map((s) => `${s.start}–${s.end}`))];
  return (
    <>
      <h1 className="text-2xl font-medium">{t("title")}</h1>
      <nav aria-label={t("days")} className="mt-4 flex gap-1 overflow-x-auto border-b border-line">
        {conference.days.map((d) => (
          <Link
            key={d}
            href={`/program/${d}`}
            aria-current={d === day ? "page" : undefined}
            className={`shrink-0 border-b-2 px-3 py-2 text-sm ${d === day ? "border-accent font-semibold text-accent" : "border-transparent text-muted hover:text-ink"}`}
          >
            {format.dateTime(new Date(`${d}T12:00:00Z`), { weekday: "short", day: "numeric", month: "short" })}
          </Link>
        ))}
      </nav>
      <DayPicks />
      {slots.map((slot) => {
        const inSlot = sessions.filter((s) => `${s.start}–${s.end}` === slot);
        return (
          <section key={slot} className="mt-6">
            <h2 className="mb-2 flex items-baseline gap-2 text-sm font-semibold">
              {slot}
              <span className="font-normal text-muted">{t("sessions", { count: inSlot.length })}</span>
            </h2>
            <ul className="grid gap-2 lg:grid-cols-2">
              {inSlot.map((s) => (
                <li key={s.id}>
                  <SessionCard session={s} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
