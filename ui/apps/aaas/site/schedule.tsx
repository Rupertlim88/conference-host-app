// Browse by Day lists each day's sessions by start time, one row per session, as every list of sessions does.
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";

import { MyScheduleStar } from "./my-schedule";
import { GoldBox } from "./ours";
import { conference, noonOf, sessionsOn, typeName, type Session } from "./programme";

type Format = ReturnType<typeof useFormatter>;
const CLOCK = { hour: "numeric", minute: "2-digit" } as const;

export const timeRange = (format: Format, start: string, end?: string) =>
  end ? `${format.dateTime(new Date(start), CLOCK)} – ${format.dateTime(new Date(end), CLOCK)}` : format.dateTime(new Date(start), CLOCK);
export const dayName = (format: Format, day: string) =>
  format.dateTime(noonOf(day), { weekday: "long", month: "long", day: "numeric", year: "numeric" });

/** One session in a list: its time, type, title, room and star. */
export function SessionRow({ session, showDay = false }: { session: Session; showDay?: boolean }) {
  const format = useFormatter();
  return (
    <li className="flex gap-3 border-b border-line py-3">
      <div className="w-28 shrink-0 text-sm text-muted">
        {showDay && <p>{format.dateTime(noonOf(session.day), { weekday: "short", month: "short", day: "numeric" })}</p>}
        <p>{timeRange(format, session.start, session.end)}</p>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">{typeName(session.type)}</p>
        <Link href={`/session/${session.id}`} className="font-semibold">
          {session.title}
        </Link>
        <p className="text-sm text-muted">{session.room}</p>
        <MyScheduleStar sessionId={session.id} />
      </div>
    </li>
  );
}

/** One day of the meeting, its sessions grouped under their start times. */
export function DaySchedule({ day }: { day: string }) {
  const t = useTranslations("day");
  const format = useFormatter();
  const list = sessionsOn(day);
  const starts = [...new Set(list.map((s) => s.start))];
  return (
    <div>
      <h1 className="text-2xl font-semibold">{t("title", { day: dayName(format, day) })}</h1>
      <nav aria-label={t("others")} className="mt-3 flex flex-wrap gap-2 text-sm">
        {conference.days.map((d) => (
          <Link
            key={d}
            href={`/day/${d}`}
            className={`rounded-full border px-3 py-1 no-underline ${d === day ? "border-band bg-band text-white" : "border-line text-ink"}`}
          >
            {format.dateTime(noonOf(d), { weekday: "short", month: "short", day: "numeric" })}
          </Link>
        ))}
      </nav>
      <GoldBox kind="day" />
      {starts.map((start) => (
        <section key={start} className="mt-5">
          <h2 className="bg-wash px-2 py-1 text-sm font-semibold">{timeRange(format, start)}</h2>
          <ul>
            {list
              .filter((s) => s.start === start)
              .map((s) => (
                <SessionRow key={s.id} session={s} />
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
