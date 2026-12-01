// The full schedule lists every session by day, as cards with room, time and track tags, with a tab for each day.

import { Clock, MapPin } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";

import { SaveButton } from "./my-schedule";
import { OurBox } from "./ours";
import { conference, sessions, sessionsOn, track, tracks, type Session } from "./programme";

const noon = (day: string) => new Date(`${day}T12:00:00Z`);

/** Formats the meeting's wall-clock times ("13:05") the way the portal shows them. */
export function useClock() {
  const format = useFormatter();
  const t = useTranslations("schedule");
  const at = (time: string) => format.dateTime(new Date(`2000-01-01T${time}:00Z`), { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
  return (start: string, end: string) => t("time", { start: at(start), end: at(end) });
}

/** The day label of a meeting day: "Saturday, September 26". */
export function useDay() {
  const format = useFormatter();
  return (day: string) => format.dateTime(noon(day), { weekday: "long", month: "long", day: "numeric" });
}

/** The round date badge the portal puts beside each session. */
export function DateBadge({ day }: { day: string }) {
  const format = useFormatter();
  return (
    <div className="grid size-16 shrink-0 place-items-center rounded-full bg-white text-center leading-none font-bold sm:size-20">
      <span>
        <span className="block text-xs uppercase">{format.dateTime(noon(day), { month: "short" })}</span>
        <span className="block text-2xl sm:text-3xl">{format.dateTime(noon(day), { day: "numeric" })}</span>
      </span>
    </div>
  );
}

export function Meta({ room, time }: { room: string; time: string }) {
  return (
    <div className="mt-3 space-y-1.5 text-sm font-semibold">
      <p className="flex items-center gap-2"><MapPin className="size-5 rounded-full bg-[#cfd8ee] p-0.5 text-dayhead" aria-hidden />{room}</p>
      <p className="flex items-center gap-2"><Clock className="size-5 rounded-full bg-[#cfd8ee] p-0.5 text-dayhead" aria-hidden />{time}</p>
    </div>
  );
}

export function Tags({ session }: { session: Session }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {session.trackIds.map((id) => (
        <li key={id}>
          <Link href={`/tracks/${id}`} className="block rounded border border-link px-2.5 py-1 text-sm text-link hover:bg-white">
            {track(id)?.name}
          </Link>
        </li>
      ))}
      <li className="rounded border border-gray-400 px-2.5 py-1 text-sm text-gray-700">{session.type}</li>
    </ul>
  );
}

/** One session as the portal lists it: date badge, linked title, room, time and tags, with the bookmark. */
export function SessionCard({ session }: { session: Session }) {
  const clock = useClock();
  return (
    <li className="flex gap-4 bg-card px-4 py-5 sm:gap-6 sm:px-7">
      <DateBadge day={session.day} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
          <Link href={`/session/${session.id}`} className="text-lg font-semibold break-words text-link underline">
            {session.code} - {session.title}
          </Link>
          <SaveButton id={session.id} />
        </div>
        <Meta room={session.room} time={clock(session.start, session.end)} />
        <Tags session={session} />
      </div>
    </li>
  );
}

export function SessionList({ list }: { list: Session[] }) {
  return <ul className="divide-y-8 divide-white">{list.map((s) => <SessionCard key={s.id} session={s} />)}</ul>;
}

export function Breadcrumbs({ trail }: { trail: { href?: string; label: string }[] }) {
  const t = useTranslations("schedule");
  return (
    <nav aria-label={t("breadcrumbs")} className="mb-5 text-sm">
      <ol className="flex flex-wrap gap-x-2">
        <li><Link href="/" className="text-link">{t("home")}</Link></li>
        {trail.map((step) => (
          <li key={step.label} className="before:mr-2 before:content-['/']">
            {step.href ? <Link href={step.href} className="text-link">{step.label}</Link> : step.label}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The full schedule, or one day of it: the day tabs, the track filters, and the day's sessions. */
export function Schedule({ day }: { day?: string }) {
  const t = useTranslations("schedule");
  const label = useDay();
  const format = useFormatter();
  if (day && !conference.days.includes(day)) notFound();
  const days = day ? [day] : conference.days;
  const tab = "rounded px-3 py-1.5 text-sm";
  return (
    <div>
      <Breadcrumbs trail={day ? [{ href: "/schedule", label: t("sessions") }, { label: label(day) }] : [{ label: t("sessions") }]} />
      <h1 className="text-3xl font-black uppercase sm:text-4xl">{t("title")}</h1>
      <div className="mt-6 lg:flex lg:gap-8">
        <aside className="mb-6 lg:w-56 lg:shrink-0">
          <h2 className="text-sm font-bold uppercase">{t("filters")}</h2>
          <h3 className="mt-3 border-t border-gray-300 pt-3 font-bold">{t("track")}</h3>
          <ul className="mt-2 flex flex-wrap gap-2 text-sm lg:block lg:space-y-1.5">
            {tracks.map((tr) => (
              <li key={tr.id}>
                <Link href={`/tracks/${tr.id}`} className="text-link hover:underline">
                  {tr.name} ({sessions.filter((s) => s.trackIds.includes(tr.id)).length})
                </Link>
              </li>
            ))}
          </ul>
        </aside>
        <div className="min-w-0 flex-1">
          <ul className="flex flex-wrap gap-2">
            <li><Link href="/schedule" className={`${tab} ${day ? "bg-gray-200 text-link" : "bg-rail text-white"}`}>{t("allDays")}</Link></li>
            {conference.days.map((d) => (
              <li key={d}>
                <Link href={`/schedule/${d}`} className={`${tab} ${d === day ? "bg-rail text-white" : "bg-gray-200 text-link"}`}>
                  {format.dateTime(noon(d), { weekday: "short", month: "short", day: "numeric" })}
                </Link>
              </li>
            ))}
          </ul>
          {day && <OurBox kind="day" />}
          {days.map((d) => (
            <section key={d} className="mt-6 overflow-hidden rounded-lg">
              <h2 className="bg-dayhead px-4 py-2 text-center font-bold text-white">{label(d)}</h2>
              <SessionList list={sessionsOn(d)} />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
