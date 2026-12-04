// The learning pathways page lists Kidney Week's areas of interest, and each pathway's page lists its sessions by day.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

import { GoldBox } from "./ours";
import { dayDate, programme, sessionsIn, track } from "./programme";
import { SessionCard } from "./schedule";

export async function TracksPage() {
  const t = await getTranslations("pathways");
  return (
    <div className="space-y-6">
      <h1>{t("title")}</h1>
      <p className="text-sm text-muted">{t("intro")}</p>
      <GoldBox change="pathways" />
      <ul className="divide-y divide-line bg-white shadow-sm">
        {programme.tracks.map((p) => (
          <li key={p.id}>
            <Link href={`/pathways/${p.id}`} className="flex justify-between gap-4 px-5 py-4">
              <span>{p.title}</span>
              <span className="shrink-0 text-sm text-muted">{t("sessionCount", { count: sessionsIn(p.id).length })}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function TrackPage({ id }: { id: string }) {
  const pathway = track(id);
  if (!pathway) notFound();
  const t = await getTranslations("pathways");
  const format = await getFormatter();
  const sessions = sessionsIn(id);
  return (
    <div className="space-y-6">
      <p className="text-sm">
        <Link href="/pathways">{t("back")}</Link>
      </p>
      <h1>{pathway.title}</h1>
      <p className="text-sm text-muted">{t("sessionCount", { count: sessions.length })}</p>
      {programme.conference.days
        .filter((day) => sessions.some((s) => s.day === day))
        .map((day) => (
          <section key={day} className="space-y-3">
            <h2>{format.dateTime(dayDate(day), { weekday: "long", month: "long", day: "numeric" })}</h2>
            <ul className="space-y-3">
              {sessions
                .filter((s) => s.day === day)
                .map((s) => (
                  <SessionCard key={s.id} session={s} />
                ))}
            </ul>
          </section>
        ))}
    </div>
  );
}
