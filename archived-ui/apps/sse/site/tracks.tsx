// The sessions-by-type pages list every type of session and each type's sessions.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { Ours } from "./ours";
import { sessionsIn, trackById, tracks } from "./programme";
import { SessionItem } from "./session";

export const generateStaticParams = () => tracks.map((t) => ({ type: t.id }));

export async function TypesPage() {
  const t = await getTranslations("types");
  return (
    <>
      <h1 className="text-2xl">{t("title")}</h1>
      <p className="mt-2">{t("intro")}</p>
      <Ours kind="tracks" />
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {tracks.map((track) => (
          <li key={track.id} className="border-l-4 border-steel bg-page/40 p-4">
            <Link
              href={`/types/${track.id}`}
              className="text-lg font-bold text-steel-dark hover:underline"
            >
              {track.name}
            </Link>
            <p className="mt-1 text-sm">{track.description}</p>
            <p className="mt-1 text-xs font-bold text-muted">
              {t("sessions", { count: sessionsIn(track.id).length })}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}

export async function TypePage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const track = trackById((await params).type);
  if (!track) notFound();
  const t = await getTranslations("types");
  return (
    <>
      <h1 className="text-2xl">{track.name}</h1>
      <p className="mt-2">{track.description}</p>
      <ul className="mt-4">
        {sessionsIn(track.id).map((session) => (
          <SessionItem key={session.id} session={session} />
        ))}
      </ul>
      <Link
        href="/types"
        className="mt-4 inline-block font-bold text-steel-dark underline"
      >
        {t("back")}
      </Link>
    </>
  );
}
