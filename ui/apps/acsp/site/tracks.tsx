// Tracks list the conference's research tracks, and each track opens all of its sessions.

import { notFound } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";

import { TypesForYou } from "./ours";
import { conference, sessionsIn, track, tracks } from "./programme";
import { SessionRow } from "./schedule";

export const trackParams = () => tracks.map((t) => ({ id: t.id }));

export function Tracks() {
  const t = useTranslations("types");
  return (
    <>
      <h1 className="text-2xl font-bold text-band">{t("title")}</h1>
      <p className="mt-1 text-sm text-muted">{t("intro")}</p>
      <TypesForYou />
      <ul className="mt-4 divide-y divide-line rounded-lg bg-white shadow-sm">
        {tracks.map((tr) => (
          <li key={tr.id}>
            <Link href={`/tracks/${tr.id}`} className="flex justify-between gap-3 px-4 py-3 hover:bg-page">
              <span className="font-semibold text-band">{tr.name}</span>
              <span className="shrink-0 text-sm text-muted">{t("sessions", { count: sessionsIn(tr.id).length })}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export function TrackPage({ id }: { id: string }) {
  const t = useTranslations("types");
  const format = useFormatter();
  const tr = track(id);
  if (!tr) notFound();
  const sessions = sessionsIn(id);
  return (
    <>
      <Link href="/tracks" className="text-sm font-semibold text-accent hover:underline">
        {t("back")}
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-band">{tr.name}</h1>
      <p className="text-sm text-muted">{t("sessions", { count: sessions.length })}</p>
      {conference.days
        .filter((day) => sessions.some((s) => s.day === day))
        .map((day) => (
          <section key={day} className="mt-6">
            <h2 className="mb-2 font-bold text-band">
              {format.dateTime(new Date(`${day}T12:00:00Z`), { weekday: "long", month: "long", day: "numeric" })}
            </h2>
            <ul className="divide-y divide-line rounded-lg bg-white shadow-sm">
              {sessions
                .filter((s) => s.day === day)
                .map((s) => (
                  <li key={s.id}>
                    <SessionRow session={s} />
                  </li>
                ))}
            </ul>
          </section>
        ))}
    </>
  );
}
