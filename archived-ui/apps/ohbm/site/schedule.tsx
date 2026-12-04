// The schedule shows each day as a table of sessions, as the society's schedule at a glance does.
import Link from "next/link";
import { notFound } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";

import { Ours } from "./ours";
import { at, conference, sessionsOn } from "./programme";

export function SchedulePage({ day = conference.days[0]! }: { day?: string }) {
  const t = useTranslations("schedule");
  const format = useFormatter();
  if (!conference.days.includes(day)) notFound();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-navy">{t("title")}</h1>
      <nav aria-label={t("days")}>
        <ul className="flex flex-wrap gap-1">
          {conference.days.map((d) => (
            <li key={d}>
              <Link
                href={`/schedule/${d}`}
                aria-current={d === day ? "page" : undefined}
                className={`block px-3 py-1.5 text-sm no-underline ${d === day ? "bg-band text-white" : "bg-panel text-neutral-700 hover:bg-line"}`}
              >
                {format.dateTime(at(d, "12:00"), "short")}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Ours change="day" />
      <table className="w-full table-fixed border-collapse text-sm">
        <caption className="bg-band px-3 py-1.5 text-left font-bold uppercase text-white">{format.dateTime(at(day, "12:00"), "day")}</caption>
        <thead>
          <tr className="border-b border-line text-left">
            <th className="py-2 pr-2">{t("session")}</th>
            <th className="w-14 py-2 pr-2">{t("start")}</th>
            <th className="hidden w-14 py-2 pr-2 sm:table-cell">{t("end")}</th>
            <th className="w-20 py-2 sm:w-28">{t("location")}</th>
          </tr>
        </thead>
        <tbody>
          {sessionsOn(day).map((s) => (
            <tr key={s.id} className="border-b border-line align-top">
              <td className="py-2 pr-2">
                <span className="block text-xs uppercase text-neutral-500">{s.type}</span>
                <Link href={`/sessions/${s.id}`}>{s.title}</Link>
              </td>
              <td className="py-2 pr-2">{format.dateTime(at(s.day, s.start), "time")}</td>
              <td className="hidden py-2 pr-2 sm:table-cell">{format.dateTime(at(s.day, s.end), "time")}</td>
              <td className="py-2 break-words">{s.room}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
