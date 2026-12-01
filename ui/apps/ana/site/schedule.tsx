// The schedule lists each day's sessions by time block.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

import { GoldBox } from "./ours";
import { dayDate, programme, sessionsOn, timeBlocks, track, type Session } from "./programme";

const LONG_DAY = { weekday: "long", month: "long", day: "numeric", year: "numeric" } as const;
const TIME = { hour: "numeric", minute: "2-digit" } as const;

export async function DayTabs({ current }: { current?: string }) {
  const format = await getFormatter();
  return (
    <ul className="flex flex-wrap gap-2">
      {programme.conference.days.map((day) => (
        <li key={day}>
          <Link
            href={`/schedule/${day}`}
            className={`block rounded border px-3 py-1.5 text-sm ${day === current ? "border-coral bg-coral text-white" : "border-blush bg-blush text-white"}`}
          >
            {format.dateTime(dayDate(day), { weekday: "short", month: "short", day: "numeric" })}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export async function SessionRow({ session }: { session: Session }) {
  const t = await getTranslations("schedule");
  const format = await getFormatter();
  return (
    <li className="py-3">
      <Link href={`/sessions/${session.id}`} className="font-semibold">
        {session.title}
      </Link>
      <p className="mt-1 text-xs text-muted">
        {t("row", {
          start: format.dateTime(new Date(session.start), TIME),
          end: format.dateTime(new Date(session.end), TIME),
          type: session.type,
          room: session.room,
        })}
      </p>
      <p className="text-xs text-muted">{session.trackIds.map((id) => track(id)?.title).join(" · ")}</p>
    </li>
  );
}

export async function DaysPage() {
  const t = await getTranslations("schedule");
  const format = await getFormatter();
  return (
    <div className="space-y-4">
      <h1>{t("title")}</h1>
      <p className="text-sm text-muted">{t("intro")}</p>
      <ul className="divide-y divide-line rounded-md border border-line">
        {programme.conference.days.map((day) => (
          <li key={day}>
            <Link href={`/schedule/${day}`} className="flex justify-between px-4 py-3 text-sm">
              <span className="font-semibold">{format.dateTime(dayDate(day), LONG_DAY)}</span>
              <span className="text-muted">{t("sessionCount", { count: sessionsOn(day).length })}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function DayPage({ day }: { day: string }) {
  if (!programme.conference.days.includes(day)) notFound();
  const t = await getTranslations("schedule");
  const format = await getFormatter();
  return (
    <div className="space-y-4">
      <h1>{format.dateTime(dayDate(day), LONG_DAY)}</h1>
      <DayTabs current={day} />
      <GoldBox change="day" />
      {timeBlocks(sessionsOn(day)).map((block) => (
        <section key={block.start}>
          <h2 className="border-b-2 border-coral pb-1 text-base">{t("startsAt", { time: format.dateTime(new Date(block.start), TIME) })}</h2>
          <ul className="divide-y divide-line">
            {block.sessions.map((s) => (
              <SessionRow key={s.id} session={s} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
