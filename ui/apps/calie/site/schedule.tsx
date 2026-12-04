// The schedule shows one day at a time, session by session.
import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";

import { OurBox } from "./ours";
import { conference, sessionsOn, talksOf, tracks, type Session } from "./programme";

type Formatter = Awaited<ReturnType<typeof getFormatter>>;

export const noon = (day: string) => new Date(`${day}T12:00:00Z`);
export const timeRange = (format: Formatter, start: string, end: string) =>
  format.dateTimeRange(new Date(start), new Date(end), { hour: "numeric", minute: "2-digit" });

/** Sessions as rows: their time on the left, then title, type, room and tracks. */
export async function SessionList({ sessions, showDay = false }: { sessions: Session[]; showDay?: boolean }) {
  const t = await getTranslations("schedule");
  const format = await getFormatter();
  return (
    <ul className="divide-y divide-brand/10 border-y border-brand/10">
      {sessions.map((s) => (
        <li key={s.id} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[9rem_1fr_auto]">
          <p className="text-sm font-bold">
            {showDay && <span className="block font-normal">{format.dateTime(noon(s.day), { weekday: "short", month: "short", day: "numeric" })}</span>}
            {timeRange(format, s.start, s.end)}
          </p>
          <div>
            <Link href={`/session/${s.id}`} className="font-semibold hover:underline">
              {s.title}
            </Link>
            <p className="text-sm text-brand/75">
              {s.room} · {s.trackIds.map((id) => tracks.find((tr) => tr.id === id)?.name).join(", ")}
            </p>
            <p className="text-sm text-brand/75">{t("talks", { count: talksOf(s.id).length })}</p>
          </div>
          <p>
            <span className="rounded-full bg-leaf/20 px-3 py-1 text-xs font-semibold">{s.type}</span>
          </p>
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
      <h2 className="text-center text-3xl font-bold">{t("title")}</h2>
      <p className="mt-2 text-center text-sm">{t("intro")}</p>
      <nav className="mx-auto mt-6 flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-brand-soft p-1.5">
        {conference.days.map((d) => (
          <Link
            key={d}
            href={`/schedule?day=${d}`}
            className={`rounded-full px-4 py-2 text-center text-sm font-bold ${d === current ? "bg-brand text-white" : "hover:bg-white"}`}
          >
            <span className="block text-[0.65rem] uppercase">{format.dateTime(noon(d), { weekday: "short" })}</span>
            {format.dateTime(noon(d), { month: "short", day: "numeric" })}
          </Link>
        ))}
      </nav>
      <h3 className="mt-8 mb-3 text-xl font-bold">{format.dateTime(noon(current), { weekday: "long", month: "long", day: "numeric" })}</h3>
      <OurBox change="day" />
      <SessionList sessions={sessionsOn(current)} />
    </div>
  );
}
