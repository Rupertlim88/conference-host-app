// Session types list the meeting's kinds of session, and each opens its sessions.
import Link from "next/link";
import { notFound } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";

import { Ours } from "./ours";
import { at, sessionsInTrack, trackById, tracks } from "./programme";

export function TracksPage() {
  const t = useTranslations("tracks");
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-navy">{t("title")}</h1>
      <p>{t("intro")}</p>
      <Ours change="tracks" />
      <ul className="divide-y divide-line border-y border-line">
        {tracks.map((track) => (
          <li key={track.id} className="flex items-baseline justify-between gap-3 py-2.5">
            <Link href={`/tracks/${track.id}`} className="font-semibold">
              {track.name}
            </Link>
            <span className="shrink-0 text-sm text-neutral-500">{t("count", { count: sessionsInTrack(track.id).length })}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TrackPage({ id }: { id: string }) {
  const t = useTranslations("tracks");
  const format = useFormatter();
  const track = trackById(id);
  if (!track) notFound();
  return (
    <div className="space-y-4">
      <Link href="/tracks" className="text-sm">
        {t("all")}
      </Link>
      <h1 className="text-2xl font-bold text-navy">{track.name}</h1>
      <p className="text-sm text-neutral-500">{t("count", { count: sessionsInTrack(track.id).length })}</p>
      <ul className="divide-y divide-line border-y border-line">
        {sessionsInTrack(track.id).map((s) => (
          <li key={s.id} className="py-2.5">
            <Link href={`/sessions/${s.id}`} className="font-semibold">
              {s.title}
            </Link>
            <p className="text-sm text-neutral-500">
              {format.dateTime(at(s.day, s.start), "short")} · {format.dateTime(at(s.day, s.start), "time")}–{format.dateTime(at(s.day, s.end), "time")} · {s.room}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
