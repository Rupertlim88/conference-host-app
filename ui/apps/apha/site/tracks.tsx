// The programs page lists APHA's sections and caucuses, and each program's page lists its sessions by day.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

import { GoldBox } from "./ours";
import { dayDate, programme, sessionsIn, track } from "./programme";
import { SessionRow } from "./schedule";

export async function TracksPage() {
  const t = await getTranslations("programs");
  return (
    <div className="space-y-4">
      <h1>{t("title")}</h1>
      <p className="text-sm text-muted">{t("intro")}</p>
      <GoldBox change="programs" />
      <ul className="divide-y divide-line rounded-md border border-line">
        {programme.tracks.map((p) => (
          <li key={p.id}>
            <Link href={`/programs/${p.id}`} className="flex justify-between gap-4 px-4 py-3 text-sm">
              <span className="font-semibold">{p.title}</span>
              <span className="shrink-0 text-muted">{t("sessionCount", { count: sessionsIn(p.id).length })}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function TrackPage({ id }: { id: string }) {
  const program = track(id);
  if (!program) notFound();
  const t = await getTranslations("programs");
  const format = await getFormatter();
  const sessions = sessionsIn(id);
  return (
    <div className="space-y-4">
      <p className="text-sm">
        <Link href="/programs">{t("back")}</Link>
      </p>
      <h1>{program.title}</h1>
      <p className="text-sm text-muted">{t("sessionCount", { count: sessions.length })}</p>
      {programme.conference.days
        .filter((day) => sessions.some((s) => s.day === day))
        .map((day) => (
          <section key={day}>
            <h2 className="border-b-2 border-sun pb-1 text-base">
              {format.dateTime(dayDate(day), { weekday: "long", month: "long", day: "numeric" })}
            </h2>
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
  );
}
