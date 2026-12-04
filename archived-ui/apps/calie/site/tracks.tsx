// The tracks page lists every track, and each track's page lists its sessions.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { OurBox } from "./ours";
import { sessionsOf, track, tracks } from "./programme";
import { SessionList } from "./schedule";

export async function TracksPage() {
  const t = await getTranslations("tracks");
  return (
    <div>
      <h2 className="text-3xl font-bold">{t("title")}</h2>
      <p className="mt-2">{t("intro")}</p>
      <OurBox change="tracks" />
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {tracks.map((tr) => (
          <li key={tr.id}>
            <Link href={`/tracks/${tr.id}`} className="block h-full rounded-xl border border-brand/15 p-5 hover:border-accent-strong">
              <span className="text-lg font-bold">{tr.name}</span>
              <span className="mt-1 block text-sm">{tr.description}</span>
              <span className="mt-3 block text-sm font-semibold text-accent-strong">{t("sessions", { count: sessionsOf(tr.id).length })}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function TrackPage({ id }: { id: string }) {
  const t = await getTranslations("tracks");
  const found = track(id);
  if (!found) notFound();
  return (
    <div>
      <p className="text-sm">
        <Link href="/tracks" className="underline">
          {t("back")}
        </Link>
      </p>
      <h2 className="mt-2 text-3xl font-bold">{found.name}</h2>
      <p className="mt-2 mb-6">{found.description}</p>
      <SessionList sessions={sessionsOf(found.id)} showDay />
    </div>
  );
}
