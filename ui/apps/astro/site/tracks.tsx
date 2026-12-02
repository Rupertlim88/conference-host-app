// The tracks pages list the meeting's tracks, and every session in each track.

import Link from "next/link";
import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";

import { OurBox } from "./ours";
import { sessionsIn, track as find, tracks } from "./programme";
import { Breadcrumbs, SessionList } from "./schedule";

export function Tracks() {
  const t = useTranslations("tracks");
  return (
    <div>
      <Breadcrumbs trail={[{ label: t("title") }]} />
      <h1 className="text-3xl font-black uppercase sm:text-4xl">{t("title")}</h1>
      <p className="mt-2 max-w-2xl">{t("intro")}</p>
      <OurBox kind="tracks" />
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {tracks.map((tr) => (
          <li key={tr.id}>
            <Link href={`/tracks/${tr.id}`} className="block h-full rounded-lg bg-card px-5 py-4 hover:bg-[#dfe4f3]">
              <span className="block text-lg font-bold text-link">{tr.name}</span>
              <span className="text-sm">{t("count", { count: sessionsIn(tr.id).length })}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Track({ id }: { id: string }) {
  const t = useTranslations("tracks");
  const track = find(id);
  if (!track) notFound();
  return (
    <div>
      <Breadcrumbs trail={[{ href: "/tracks", label: t("title") }, { label: track.name }]} />
      <h1 className="text-3xl font-black uppercase sm:text-4xl">{track.name}</h1>
      <p className="mt-2">{t("count", { count: sessionsIn(id).length })}</p>
      <div className="mt-6 overflow-hidden rounded-lg">
        <SessionList list={sessionsIn(id)} />
      </div>
    </div>
  );
}
