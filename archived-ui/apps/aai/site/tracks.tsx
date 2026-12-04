// Session types list the meeting's kinds of session, and each opens its sessions.
import Link from "next/link";
import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";

import { Ours } from "./ours";
import { sessionsInTrack, trackById, tracks } from "./programme";
import { SessionCard } from "./schedule";

export function TracksPage() {
  const t = useTranslations("tracks");
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold text-indigo-brand sm:text-4xl">{t("title")}</h1>
      <p>{t("intro")}</p>
      <Ours change="tracks" />
      <ul className="grid gap-3 sm:grid-cols-2">
        {tracks.map((track) => (
          <li key={track.id}>
            <Link href={`/tracks/${track.id}`} className="flex h-full items-center justify-between gap-3 border border-line p-4 font-bold no-underline hover:bg-panel">
              <span>{track.name}</span>
              <span className="shrink-0 text-sm font-normal text-neutral-500">{t("count", { count: sessionsInTrack(track.id).length })}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TrackPage({ id }: { id: string }) {
  const t = useTranslations("tracks");
  const track = trackById(id);
  if (!track) notFound();
  return (
    <div className="space-y-5">
      <Link href="/tracks" className="text-sm">
        {t("all")}
      </Link>
      <h1 className="text-3xl font-bold text-indigo-brand sm:text-4xl">{track.name}</h1>
      <p className="text-sm text-neutral-500">{t("count", { count: sessionsInTrack(track.id).length })}</p>
      <ul className="space-y-3">
        {sessionsInTrack(track.id).map((s) => (
          <SessionCard key={s.id} session={s} showDay />
        ))}
      </ul>
    </div>
  );
}
