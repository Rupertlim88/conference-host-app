// The schedule shows one day at a time, session by session.
import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";

import { OurBox } from "./ours";
import { conference, sessionsOn, talksOf, tracks, type Session } from "./programme";

type Formatter = Awaited<ReturnType<typeof getFormatter>>;

export const noon = (day: string) => new Date(`${day}T12:00:00Z`);
export const timeRange = (format: Formatter, start: string, end: string) =>
  format.dateTimeRange(new Date(start), new Date(end), { hour: "numeric", minute: "2-digit" });

/** Sessions as rows: their time on the left, then the title, room and areas of focus. */
export async function SessionList({ sessions, showDay = false }: { sessions: Session[]; showDay?: boolean }) {
  const t = await getTranslations("schedule");
  const format = await getFormatter();
  return (
    <ul>
      {sessions.map((s) => (
        <li key={s.id} className="grid gap-x-6 gap-y-1 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
          <p className="text-lg sm:pt-1">
            {showDay && <span className="block text-sm">{format.dateTime(noon(s.day), { weekday: "short", month: "short", day: "numeric" })}</span>}
            {timeRange(format, s.start, s.end)}
          </p>
          <div className="border-l-2 border-ink/20 pl-4">
            <Link href={`/session/${s.id}`} className="text-lg font-semibold text-accent hover:underline">
              {s.title}
            </Link>
            {s.room && <p className="mt-1 text-sm text-ink/70">{t("room", { room: s.room })}</p>}
            <p className="mt-1 text-sm text-ink/70">
              {t("focus")} {s.trackIds.map((id) => tracks.find((tr) => tr.id === id)?.name).join(", ")}
            </p>
            <p className="text-sm text-ink/70">{t("talks", { count: talksOf(s.id).length })}</p>
          </div>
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
      <h2 className="text-4xl font-black text-strong">{t("title")}</h2>
      <p className="mt-3 font-semibold italic">{t("intro")}</p>
      <nav className="mt-6 flex flex-wrap justify-center gap-3">
        {conference.days.map((d) => (
          <Link
            key={d}
            href={`/schedule?day=${d}`}
            className={`px-5 py-2.5 font-bold uppercase tracking-wide text-white ${d === current ? "bg-strong" : "bg-plum hover:bg-strong"}`}
          >
            {format.dateTime(noon(d), { month: "short", day: "numeric" })}
          </Link>
        ))}
      </nav>
      <h3 className="mt-8 mb-2 text-xl font-bold">{format.dateTime(noon(current), { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</h3>
      <OurBox change="day" />
      <SessionList sessions={sessionsOn(current)} />
    </div>
  );
}
