// The agenda shows each day's sessions, grouped into plenary and concurrent blocks.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

import { PageHeader } from "./frame";
import { Ours } from "./ours";
import { blocksOn, conference, dayDate } from "./programme";
import { SessionCard } from "./session";

export const generateStaticParams = () =>
  conference.days.map((day) => ({ day }));

export default async function AgendaPage({
  params,
}: {
  params: Promise<{ day: string }>;
}) {
  const { day } = await params;
  if (!conference.days.includes(day)) notFound();
  const t = await getTranslations("agenda");
  const format = await getFormatter();
  const label = (d: string, long: boolean) =>
    format.dateTime(
      dayDate(d),
      long
        ? { weekday: "long", month: "long", day: "numeric" }
        : { weekday: "short", month: "short", day: "numeric" },
    );
  return (
    <>
      <PageHeader
        crumb={t("crumb")}
        title={`${t("title")}: ${label(day, true)}`}
      />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <nav aria-label={t("days")} className="flex flex-wrap gap-2">
          {conference.days.map((d) => (
            <Link
              key={d}
              href={`/agenda/${d}`}
              aria-current={d === day ? "page" : undefined}
              className={`rounded px-4 py-2 text-sm font-bold uppercase ${d === day ? "bg-orange text-white" : "bg-cream text-teal hover:bg-cream/70"}`}
            >
              {label(d, false)}
            </Link>
          ))}
        </nav>
        <p className="mt-4 text-sm text-ink/80">
          {t("intro", { day: label(day, true) })}
        </p>
        <Ours kind="day" />
        {blocksOn(day).map(({ track, sessions }) => (
          <section key={track.id} className="mt-8">
            <h2 className="border-b-2 border-cream pb-1 text-2xl">
              {track.name}
            </h2>
            <Ours kind="block" />
            <ul className="mt-4 space-y-3">
              {sessions.map((session) => (
                <SessionCard key={session.id} session={session} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
