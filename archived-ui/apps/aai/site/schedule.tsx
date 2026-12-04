// The full program shows each day as a list of session cards, as the meeting site does.
import Link from "next/link";
import { notFound } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";

import { Ours } from "./ours";
import { at, conference, sessionsOn, type Session } from "./programme";

/** One session as the meeting site lists it: a deep indigo tile with its code, then its title, room and time. */
export function SessionCard({ session, showDay = false }: { session: Session; showDay?: boolean }) {
  const format = useFormatter();
  return (
    <li className="flex gap-4 border border-line p-3 sm:p-4">
      <span className="flex size-16 shrink-0 items-center justify-center bg-ink px-1 text-center text-xs font-bold break-all text-white sm:size-20 sm:text-sm">
        {session.code ?? session.type.slice(0, 6)}
      </span>
      <div className="min-w-0 space-y-1">
        <p className="text-xs font-bold uppercase text-neutral-500">{session.type}</p>
        <Link href={`/sessions/${session.id}`} className="block text-lg font-bold leading-snug">
          {session.title}
        </Link>
        <p className="text-sm text-neutral-600">
          {showDay && `${format.dateTime(at(session.day, "12:00"), "short")} · `}
          {format.dateTime(at(session.day, session.start), "time")}–{format.dateTime(at(session.day, session.end), "time")} · {session.room}
        </p>
      </div>
    </li>
  );
}

export function SchedulePage({ day = conference.days[0]! }: { day?: string }) {
  const t = useTranslations("schedule");
  const format = useFormatter();
  if (!conference.days.includes(day)) notFound();
  const theme = conference.dayThemes[day];
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold text-indigo-brand sm:text-4xl">{t("title")}</h1>
      <p>{t("note")}</p>
      <nav aria-label={t("days")}>
        <ul className="flex flex-wrap justify-center gap-2">
          {conference.days.map((d) => (
            <li key={d}>
              <Link
                href={`/schedule/${d}`}
                aria-current={d === day ? "page" : undefined}
                className={`block border px-4 py-3 text-xs uppercase no-underline ${d === day ? "border-coral bg-coral text-white" : "border-line text-neutral-700 hover:bg-panel"}`}
              >
                {format.dateTime(at(d, "12:00"), "short")}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <h2 className="text-xl font-bold text-ink">{format.dateTime(at(day, "12:00"), "day")}</h2>
      {theme && <p className="border-l-4 border-coral pl-3 font-semibold">{t("theme", { theme })}</p>}
      <Ours change="day" />
      <ul className="space-y-3">
        {sessionsOn(day).map((s) => (
          <SessionCard key={s.id} session={s} />
        ))}
      </ul>
    </div>
  );
}
