// The program shows each day's sessions in time blocks, with a tab for every day.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

import { Ours } from "./ours";
import { blocksOn, conference, dayDate, trackById } from "./programme";
import { SessionItem } from "./session";

export const generateStaticParams = () =>
  conference.days.map((day) => ({ day }));

/** The row of day tabs, as the online program shows them: the weekday over the date. */
export async function DayTabs({ current }: { current?: string }) {
  const t = await getTranslations("day");
  const format = await getFormatter();
  return (
    <nav
      aria-label={t("days")}
      className="grid min-w-0 grid-cols-5 gap-1 bg-steel p-1"
    >
      {conference.days.map((d) => (
        <Link
          key={d}
          href={`/day/${d}`}
          aria-current={d === current ? "page" : undefined}
          className={`px-2 py-2 text-center ${d === current ? "bg-white text-steel-dark" : "text-white hover:bg-steel-dark"}`}
        >
          <span className="block font-semibold sm:hidden">
            {format.dateTime(dayDate(d), { weekday: "short" })}
          </span>
          <span className="hidden font-semibold sm:block">
            {format.dateTime(dayDate(d), { weekday: "long" })}
          </span>
          <span className="hidden text-xs underline sm:block">
            {format.dateTime(dayDate(d), {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </Link>
      ))}
    </nav>
  );
}

export default async function DayPage({
  params,
}: {
  params: Promise<{ day: string }>;
}) {
  const { day } = await params;
  if (!conference.days.includes(day)) notFound();
  const t = await getTranslations("day");
  const format = await getFormatter();
  return (
    <>
      <h1 className="sr-only">
        {format.dateTime(dayDate(day), {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        })}
      </h1>
      <DayTabs current={day} />
      <p className="mt-3 text-sm font-bold">
        {t("timeZone", { zone: conference.timeZone })}
      </p>
      <Ours kind="day" />
      {blocksOn(day).map((block) => (
        <section key={block.start + block.end} className="mt-4">
          <h2 className="bg-steel px-3 py-1 text-lg text-black">
            {format.dateTimeRange(new Date(block.start), new Date(block.end), {
              hour: "numeric",
              minute: "2-digit",
            })}
          </h2>
          {block.sessions.some((s) =>
            s.trackIds.some((id) => trackById(id)?.hasTalks),
          ) && <Ours kind="block" />}
          <ul>
            {block.sessions.map((session) => (
              <SessionItem key={session.id} session={session} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
