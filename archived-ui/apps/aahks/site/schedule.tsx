// The daily schedule lists each day's sessions, talks and other events in one table, with a button for each day.

import Link from "next/link";
import { notFound } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { SaveButton } from "./my-schedule";
import { OurBox } from "./ours";
import { agendaOn, conference, talksOf, type AgendaItem, type Session } from "./programme";

const noon = (day: string) => new Date(`${day}T12:00:00Z`);

/** Formats the meeting's wall-clock times ("13:05") the way the site does: "1:05 p.m. - 2 p.m.". */
export function useClock() {
  const format = useFormatter();
  const t = useTranslations("schedule");
  const at = (time: string) => format.dateTime(new Date(`2000-01-01T${time}:00Z`), { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
  return (start: string, end: string) => (start === end ? at(start) : t("range", { start: at(start), end: at(end) }));
}

/** The long label of a meeting day: "Friday, Nov 6, 2026". */
export function useDay() {
  const format = useFormatter();
  return (day: string) => format.dateTime(noon(day), { weekday: "long", month: "short", day: "numeric", year: "numeric" });
}

/** The pale band at the top of each page, with its title and a gold button for each day. */
export function Banner({ title, day }: { title: string; day?: string }) {
  const format = useFormatter();
  return (
    <div className="bg-mist">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <p className="text-right text-2xl text-navy sm:text-3xl">{title}</p>
        <ul className="mt-6 flex flex-wrap justify-center gap-3 sm:gap-6">
          {conference.days.map((d) => (
            <li key={d}>
              <Link
                href={`/schedule/${d}`}
                className={`block rounded-full px-5 py-2 text-lg sm:text-xl ${d === day ? "border border-black bg-sun" : "bg-sun shadow-[0_0_12px_rgba(237,201,107,0.9)] hover:bg-sun-dark"}`}
              >
                {format.dateTime(noon(d), { weekday: "long" })}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Breadcrumbs({ trail }: { trail: { href?: string; label: string }[] }) {
  const t = useTranslations("schedule");
  return (
    <nav aria-label={t("breadcrumbs")} className="mb-4 text-sm text-gray-600">
      <ol className="flex flex-wrap gap-x-2">
        <li><Link href="/" className="text-brand">{t("home")}</Link></li>
        {trail.map((step) => (
          <li key={step.label} className="before:mr-2 before:content-['›']">
            {step.href ? <Link href={step.href} className="text-brand">{step.label}</Link> : step.label}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The site's three-column table: time, session or topic, and location or presenter; on a phone each row stacks. */
export function Table({ children }: { children: ReactNode }) {
  const t = useTranslations("schedule");
  return (
    <table className="block w-full border border-gray-200 text-left text-[15px] sm:table">
      <thead className="hidden bg-sky sm:table-header-group">
        <tr>
          <th className="w-44 px-4 py-3 font-semibold">{t("time")}</th>
          <th className="px-4 py-3 font-semibold">{t("topic")}</th>
          <th className="w-64 px-4 py-3 font-semibold">{t("where")}</th>
        </tr>
      </thead>
      <tbody className="block divide-y divide-gray-200 sm:table-row-group">{children}</tbody>
    </table>
  );
}

/** A row and its cells, stacked on a phone and in columns on a computer. */
export const ROW = "block py-2 align-top sm:table-row sm:py-0";
export const CELL = "block px-4 py-0.5 sm:table-cell sm:py-3";

/** A session as one row of the table, linked to its page, with the bookmark. */
export function SessionRow({ session, withDay = false }: { session: Session; withDay?: boolean }) {
  const clock = useClock();
  const day = useDay();
  return (
    <tr className={ROW}>
      <td className={CELL}>
        {withDay && <span className="block text-sm text-gray-600">{day(session.day)}</span>}
        {clock(session.start, session.end)}
      </td>
      <td className={CELL}>
        <Link href={`/session/${session.id}`} className="font-bold text-brand hover:underline">
          {session.code}: {session.title}
        </Link>
        <div className="mt-1">
          <SaveButton id={session.id} />
        </div>
      </td>
      <td className={CELL}>
        {session.room}
        {session.chairs && <span className="block text-sm text-gray-600">{session.chairs}</span>}
      </td>
    </tr>
  );
}

/** An event that is not a session: registration, a meal, a course, a reception or an industry symposium. */
function EventRow({ item }: { item: AgendaItem }) {
  const clock = useClock();
  return (
    <tr className={ROW}>
      <td className={CELL}>{clock(item.start, item.end)}</td>
      <td className={CELL}>{item.title}</td>
      <td className={CELL}>
        {item.room}
        {item.note && <span className="block text-sm text-gray-600">{item.note}</span>}
      </td>
    </tr>
  );
}

/** One day's agenda, or every day's: sessions with their talks beneath them, and every other event. */
export function Schedule({ day }: { day?: string }) {
  const t = useTranslations("schedule");
  const label = useDay();
  const clock = useClock();
  if (day && !conference.days.includes(day)) notFound();
  const days = day ? [day] : conference.days;
  return (
    <div>
      <Banner title={t("title")} day={day} />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Breadcrumbs trail={day ? [{ href: "/schedule", label: t("title") }, { label: label(day) }] : [{ label: t("title") }]} />
        <p className="text-sm italic">{t("note")}</p>
        {day && <OurBox kind="day" />}
        {days.map((d) => (
          <section key={d} className="mt-8">
            <h1 className="mb-4 text-3xl text-navy sm:text-4xl">{label(d)}</h1>
            <Table>
              {agendaOn(d).filter((item) => !item.industry).map((item) =>
                item.session ? (
                  [
                    <SessionRow key={item.session.id} session={item.session} />,
                    ...talksOf(item.session.id).map((talk) => (
                      <tr key={talk.id} className={`${ROW} bg-mist/60 text-sm sm:bg-transparent`}>
                        <td className={`${CELL} sm:pl-8`}>{clock(talk.start.slice(11), talk.end.slice(11))}</td>
                        <td className={CELL}>
                          <Link href={`/talk/${talk.id}`} className="text-brand hover:underline">
                            {talk.number ? `${talk.number} | ${talk.title}` : talk.title}
                          </Link>
                        </td>
                        <td className={CELL}>
                          {talk.presenter}
                          {talk.place && <span className="block text-gray-600">{talk.place}</span>}
                        </td>
                      </tr>
                    )),
                  ]
                ) : (
                  <EventRow key={`${item.start}-${item.title}`} item={item} />
                ),
              )}
            </Table>
            {agendaOn(d).some((item) => item.industry) && (
              <>
                <h2 className="mt-8 text-2xl text-navy">{t("industry")}</h2>
                <p className="mb-3 text-sm italic">{t("industryNote")}</p>
                <Table>
                  {agendaOn(d).filter((item) => item.industry).map((item) => (
                    <EventRow key={`${item.start}-${item.title}`} item={item} />
                  ))}
                </Table>
              </>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
