// The programme overview lists the programme's strands and each strand's sessions.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { PageHeader } from "./frame";
import { Ours } from "./ours";
import { sessionsIn, trackById, tracks } from "./programme";
import { SessionCard } from "./session";

export const generateStaticParams = () => tracks.map((t) => ({ strand: t.id }));

export async function ProgramPage() {
  const t = await getTranslations("program");
  return (
    <>
      <PageHeader crumb={t("crumb")} title={t("title")} />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <p>{t("intro")}</p>
        <Ours kind="tracks" />
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {tracks.map((track) => (
            <li
              key={track.id}
              className="rounded-lg border-t-4 border-orange bg-cream/40 p-5"
            >
              <Link
                href={`/program/${track.id}`}
                className="font-serif text-xl font-bold text-teal hover:underline"
              >
                {track.name}
              </Link>
              <p className="mt-2 text-sm">{track.description}</p>
              <p className="mt-2 text-xs font-bold text-rust uppercase">
                {t("sessions", { count: sessionsIn(track.id).length })}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export async function StrandPage({
  params,
}: {
  params: Promise<{ strand: string }>;
}) {
  const track = trackById((await params).strand);
  if (!track) notFound();
  const t = await getTranslations("program");
  return (
    <>
      <PageHeader crumb={t("crumb")} title={track.name} />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <p>{track.description}</p>
        <ul className="mt-6 space-y-3">
          {sessionsIn(track.id).map((session) => (
            <SessionCard key={session.id} session={session} />
          ))}
        </ul>
        <Link
          href="/program"
          className="mt-6 inline-block font-semibold text-orange underline"
        >
          {t("back")}
        </Link>
      </div>
    </>
  );
}
