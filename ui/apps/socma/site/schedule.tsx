// The schedule shows every day in turn, time slot by time slot.
import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";

import { OurBox } from "./ours";
import { conference, talksOf, timeBlocks, tracks, type Session } from "./programme";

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

/** One session in a time slot, as a card: its track, title, room and speakers. */
function SessionCard({ session, t }: { session: Session; t: (key: string) => string }) {
  const speakers = talksOf(session.id).flatMap((k) => k.authors.map((a) => a.name));
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-accent">{tracks.find((tr) => tr.id === session.trackIds[0])?.name}</p>
      <Link href={`/session/${session.id}`} className="font-semibold text-strong hover:underline">
        {session.title}
      </Link>
      {session.room && <p className="text-sm text-ink/70">{`${t("room")} ${session.room}`}</p>}
      {speakers.length > 0 && <p className="text-sm">{speakers.join(", ")}</p>}
    </div>
  );
}

export async function SchedulePage() {
  const t = await getTranslations("schedule");
  const format = await getFormatter();
  const longDay = (d: string) => format.dateTime(noon(d), { weekday: "long", month: "long", day: "numeric" });
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_15rem]">
      <div>
        <h2 className="text-4xl font-light text-accent">{t("title")}</h2>
        <p className="mt-4">{t("intro")}</p>
        <p className="mt-3 text-sm">
          {t("jump")}{" "}
          {conference.days.map((d, i) => (
            <span key={d}>
              {i > 0 && " • "}
              <a href={`#${d}`} className="text-accent underline">
                {format.dateTime(noon(d), { weekday: "short", month: "short", day: "numeric" })}
              </a>
            </span>
          ))}
        </p>
        {conference.days.map((d) => (
          <section key={d} id={d} className="mt-10 scroll-mt-4">
            <h3 className="border-b-2 border-strong pb-1 text-2xl font-semibold text-strong">{longDay(d)}</h3>
            <OurBox change="day" />
            {timeBlocks(d).map((block) => (
              <div key={block.start} className="grid gap-3 border-b border-ink/10 py-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
                <p className="font-semibold">{timeRange(format, block.start, block.end)}</p>
                <div className={block.sessions.length > 1 ? "grid gap-4 md:grid-cols-3" : ""}>
                  {block.sessions.map((s) => (
                    <SessionCard key={s.id} session={s} t={t} />
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}
      </div>
      <aside className="h-fit border-l border-ink/20 pl-6">
        <p className="text-xl text-strong">{t("where")}</p>
        <p className="mt-1">{conference.venue}</p>
        <p className="text-sm">{conference.city}</p>
        <p className="mt-6 text-xl text-strong">{t("plan")}</p>
        <Link href="/my-schedule" className="mt-1 inline-block text-accent underline">
          {t("mySchedule")}
        </Link>
      </aside>
    </div>
  );
}
