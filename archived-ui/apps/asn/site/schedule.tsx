// The schedule lists each day's sessions by time block and session type.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

import { GoldBox } from "./ours";
import { dayDate, programme, sessionsOn, timeBlocks, type Session } from "./programme";

const LONG_DAY = { weekday: "long", month: "long", day: "numeric", year: "numeric" } as const;
const TIME = { hour: "numeric", minute: "2-digit", timeZoneName: "short" } as const;

export async function DayTabs({ current }: { current?: string }) {
  const format = await getFormatter();
  return (
    <ul className="grid grid-cols-2 bg-white shadow-sm sm:grid-cols-4">
      {programme.conference.days.map((day) => (
        <li key={day}>
          <Link
            href={`/days/${day}`}
            className={`block px-3 py-4 text-center text-[11px] uppercase tracking-[0.12em] hover:no-underline ${day === current ? "bg-teal text-white" : "text-ink"}`}
          >
            {format.dateTime(dayDate(day), { weekday: "long", month: "long", day: "numeric" })}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export async function SessionCard({ session }: { session: Session }) {
  const format = await getFormatter();
  return (
    <li className="bg-white p-4 shadow-sm">
      <Link href={`/sessions/${session.id}`} className="text-lg text-brand">
        {session.title}
      </Link>
      <p className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
        <span>
          {format.dateTime(new Date(session.start), TIME)} – {format.dateTime(new Date(session.end), TIME)}
        </span>
        <span>{session.room}</span>
        <span>{session.type}</span>
      </p>
    </li>
  );
}

export async function DaysPage() {
  const t = await getTranslations("schedule");
  return (
    <div className="space-y-6">
      <h1>{t("title")}</h1>
      <p className="text-sm text-muted">{t("intro")}</p>
      <DayTabs />
    </div>
  );
}

export async function DayPage({ day }: { day: string }) {
  if (!programme.conference.days.includes(day)) notFound();
  const format = await getFormatter();
  return (
    <div className="space-y-6">
      <DayTabs current={day} />
      <h1>{format.dateTime(dayDate(day), LONG_DAY)}</h1>
      <GoldBox change="day" />
      {timeBlocks(sessionsOn(day)).map((block) => {
        const types = [...new Set(block.sessions.map((s) => s.type))];
        return (
          <section key={block.start} className="space-y-4">
            <h2 className="border-t border-line pt-4 text-right text-2xl text-brand">
              {format.dateTime(new Date(block.start), TIME)}
            </h2>
            {types.map((type) => (
              <div key={type} className="space-y-3">
                <h3 className="text-xl text-link after:mt-3 after:block after:h-0.5 after:w-9 after:bg-link">{type}</h3>
                <ul className="space-y-3">
                  {block.sessions
                    .filter((s) => s.type === type)
                    .map((s) => (
                      <SessionCard key={s.id} session={s} />
                    ))}
                </ul>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
