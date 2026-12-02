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
    <ul className="divide-y divide-ink/10 border-y border-ink/10">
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
            <p className="text-sm text-ink/75">
              {[s.room, s.trackIds.map((id) => tracks.find((tr) => tr.id === id)?.name).join(", ")].filter(Boolean).join(" · ")}
            </p>
            <p className="text-sm text-ink/75">{t("talks", { count: talksOf(s.id).length })}</p>
          </div>
          <p>
            <span className="rounded-full bg-pop/30 px-3 py-1 text-xs font-semibold whitespace-nowrap">{s.type}</span>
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
      <div className="-mx-4 -mt-8 mb-8 bg-soft px-4 py-8 text-center sm:-mx-10">
        <h2 className="text-3xl font-bold sm:text-4xl">{t("title")}</h2>
        <p className="mx-auto mt-3 max-w-3xl font-semibold">{t("intro")}</p>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="hidden h-fit bg-strong p-5 text-white lg:block">
          <p className="font-bold">{t("filter")}</p>
          <ul className="mt-3 space-y-2 text-sm">
            {tracks.map((tr) => (
              <li key={tr.id}>
                <Link href={`/tracks/${tr.id}`} className="font-semibold hover:text-pop hover:underline">
                  {tr.name}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
        <div>
          <nav className="flex overflow-x-auto border-b border-ink/20">
            {conference.days.map((d) => (
              <Link key={d} href={`/schedule?day=${d}`} className={`px-5 py-3 font-bold whitespace-nowrap ${d === current ? "bg-strong text-white" : "bg-soft/60 hover:bg-soft"}`}>
                {format.dateTime(noon(d), { month: "short", day: "numeric" })}
              </Link>
            ))}
          </nav>
          <h3 className="mt-6 mb-3 text-xl font-bold">{format.dateTime(noon(current), { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</h3>
          <OurBox change="day" />
          <SessionList sessions={sessionsOn(current)} />
        </div>
      </div>
    </div>
  );
}
