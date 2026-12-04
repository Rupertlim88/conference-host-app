// The schedule shows one day at a time, session by session.
import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";

import { OurBox } from "./ours";
import { conference, sessionsOn, tracks, type Session } from "./programme";

type Formatter = Awaited<ReturnType<typeof getFormatter>>;

export const noon = (day: string) => new Date(`${day}T12:00:00Z`);
export const timeRange = (format: Formatter, start: string, end: string) =>
  format.dateTimeRange(new Date(start), new Date(end), { hour: "numeric", minute: "2-digit" });

/** Sessions as table rows: time, then the title with its topic tags, then the type. */
export async function SessionList({ sessions, showDay = false }: { sessions: Session[]; showDay?: boolean }) {
  const format = await getFormatter();
  return (
    <ul className="divide-y divide-white">
      {sessions.map((s) => (
        <li key={s.id} className="grid gap-x-4 gap-y-1 py-2 sm:grid-cols-[11rem_minmax(0,1fr)_12rem] sm:items-center">
          <p>
            {showDay && <span className="mr-1">{format.dateTime(noon(s.day), { weekday: "short", month: "numeric", day: "numeric" })}</span>}
            {timeRange(format, s.start, s.end)}
          </p>
          <div>
            <Link href={`/session/${s.id}`} className="text-accent hover:underline">
              {s.title}
            </Link>
            <p className="mt-1 flex flex-wrap gap-1">
              {s.trackIds.map((id) => (
                <span key={id} className="rounded bg-soft px-1.5 py-0.5 text-sm">
                  {tracks.find((tr) => tr.id === id)?.name}
                </span>
              ))}
            </p>
          </div>
          <p className="text-sm sm:text-base">{s.type}</p>
        </li>
      ))}
    </ul>
  );
}

export async function SchedulePage({ day }: { day?: string }) {
  const t = await getTranslations("schedule");
  const format = await getFormatter();
  const current = day && conference.days.includes(day) ? day : (conference.days[0] ?? "");
  return (
    <div>
      <h2 className="text-3xl font-light text-strong">{t("title")}</h2>
      <p className="mt-3">{t("intro")}</p>
      <p className="mt-4 text-center font-bold">{t("count", { count: sessionsOn(current).length })}</p>
      <nav className="mt-2 flex flex-wrap gap-2">
        {conference.days.map((d) => (
          <Link
            key={d}
            href={`/schedule?day=${d}`}
            className={`border border-ink/40 px-2 py-0.5 text-sm ${d === current ? "bg-strong text-white" : "bg-soft hover:bg-white"}`}
          >
            {format.dateTime(noon(d), { weekday: "short", month: "numeric", day: "numeric" })}
          </Link>
        ))}
      </nav>
      <p className="mt-3 bg-accent py-1 text-center text-2xl font-semibold text-white">
        {format.dateTime(noon(current), { weekday: "short", month: "numeric", day: "numeric" })}
      </p>
      <div className="hidden grid-cols-[11rem_minmax(0,1fr)_12rem] gap-x-4 bg-soft py-1 text-center text-xl font-bold text-strong sm:grid">
        <span>{t("time")}</span>
        <span>{t("titleColumn")}</span>
        <span>{t("type")}</span>
      </div>
      <OurBox change="day" />
      <SessionList sessions={sessionsOn(current)} />
    </div>
  );
}
