// The tracks page lists the conference's tracks, and each track's page lists its sessions by day.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

import { Band } from "./frame";
import { GoldBox } from "./ours";
import { dayDate, programme, sessionsIn, track } from "./programme";
import { SessionRow } from "./schedule";

export async function TracksPage() {
  const t = await getTranslations("tracks");
  return (
    <>
      <Band title={t("title")}>{t("intro")}</Band>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <GoldBox change="tracks" />
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {programme.tracks.map((p) => (
            <li key={p.id}>
              <Link href={`/tracks/${p.id}`} className="block h-full rounded-lg border border-line p-5 hover:border-plum hover:no-underline">
                <span className="text-lg font-semibold text-plum">{p.title}</span>
                <span className="mt-1 block text-sm text-muted">{t("sessionCount", { count: sessionsIn(p.id).length })}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export async function TrackPage({ id }: { id: string }) {
  const found = track(id);
  if (!found) notFound();
  const t = await getTranslations("tracks");
  const format = await getFormatter();
  const sessions = sessionsIn(id);
  return (
    <>
      <Band title={found.title}>{t("sessionCount", { count: sessions.length })}</Band>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <p className="text-sm">
          <Link href="/tracks">{t("back")}</Link>
        </p>
        {programme.conference.days
          .filter((day) => sessions.some((s) => s.day === day))
          .map((day) => (
            <section key={day}>
              <h2 className="border-b-2 border-amber pb-2">{format.dateTime(dayDate(day), { weekday: "long", month: "long", day: "numeric" })}</h2>
              <ul className="divide-y divide-line">
                {sessions
                  .filter((s) => s.day === day)
                  .map((s) => (
                    <SessionRow key={s.id} session={s} />
                  ))}
              </ul>
            </section>
          ))}
      </div>
    </>
  );
}
