// The agenda lists each day's sessions by time, with each session's track and room.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

import { Band } from "./frame";
import { GoldBox } from "./ours";
import { dayDate, programme, sessionsOn, timeBlocks, track, type Session } from "./programme";

const TIME = { hour: "numeric", minute: "2-digit" } as const;

export async function DayTabs({ current }: { current?: string }) {
  const format = await getFormatter();
  return (
    <ul className="flex flex-wrap justify-center gap-2">
      {programme.conference.days.map((day) => (
        <li key={day}>
          <Link
            href={`/agenda/${day}`}
            className={`block rounded-md border-2 px-4 py-2 text-sm font-semibold hover:no-underline ${day === current ? "border-plum bg-plum text-white" : "border-plum text-plum"}`}
          >
            {format.dateTime(dayDate(day), { weekday: "long", month: "short", day: "numeric" })}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export async function SessionRow({ session }: { session: Session }) {
  const format = await getFormatter();
  return (
    <li className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr_10rem]">
      <span className="text-sm font-semibold">
        {format.dateTime(new Date(session.start), TIME)} – {format.dateTime(new Date(session.end), TIME)}
      </span>
      <span>
        <span className="block text-xs font-semibold uppercase tracking-wide text-mint">
          {session.trackIds.map((id) => track(id)?.title).join(" · ")}
        </span>
        <Link href={`/sessions/${session.id}`} className="font-semibold">
          {session.title}
        </Link>
        <span className="block text-xs text-muted">{session.type}</span>
      </span>
      <span className="text-sm text-muted sm:text-right">{session.room}</span>
    </li>
  );
}

export async function DaysPage() {
  const t = await getTranslations("agenda");
  return (
    <>
      <Band title={t("title")}>{t("intro")}</Band>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <DayTabs />
      </div>
    </>
  );
}

export async function DayPage({ day }: { day: string }) {
  if (!programme.conference.days.includes(day)) notFound();
  const t = await getTranslations("agenda");
  const format = await getFormatter();
  return (
    <>
      <Band title={t("title")}>{t("timeNote")}</Band>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <DayTabs current={day} />
        <h2 className="border-b-2 border-amber pb-2 text-center text-2xl">
          {format.dateTime(dayDate(day), { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        </h2>
        <GoldBox change="day" />
        {timeBlocks(sessionsOn(day)).map((block) => (
          <ul key={block.start} className="divide-y divide-line border-b border-line">
            {block.sessions.map((s) => (
              <SessionRow key={s.id} session={s} />
            ))}
          </ul>
        ))}
      </div>
    </>
  );
}
