// The session page shows a session's place, time, tracks and description, and lists its presentations.

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";

import { SaveButton } from "./my-schedule";
import { OurBox } from "./ours";
import { session as find, talksOf } from "./programme";
import { Breadcrumbs, DateBadge, Meta, Tags, useClock, useDay } from "./schedule";

export function SessionPage({ id }: { id: string }) {
  const t = useTranslations("session");
  const clock = useClock();
  const day = useDay();
  const session = find(id);
  if (!session) notFound();
  return (
    <div>
      <Breadcrumbs trail={[{ href: "/schedule", label: t("sessions") }, { label: session.title }]} />
      <Link href={`/schedule/${session.day}`} className="inline-flex items-center gap-2 rounded border-2 border-black px-4 py-2 font-bold uppercase">
        <ArrowLeft className="size-5" aria-hidden />
        {t("back", { day: day(session.day) })}
      </Link>
      <article className="mt-5 flex gap-4 rounded-lg bg-card px-4 py-6 sm:gap-8 sm:px-8">
        <DateBadge day={session.day} />
        <div className="min-w-0 flex-1">
          <p className="font-bold text-[#2e5a6b] uppercase">{session.type}</p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
            <h1 className="mt-1 text-2xl font-black break-words uppercase sm:text-3xl">
              {session.code} - {session.title}
            </h1>
            <SaveButton id={session.id} />
          </div>
          <Meta room={session.room} time={clock(session.start, session.end)} />
          <Tags session={session} />
          {session.description && (
            <>
              <h2 className="mt-6 font-bold text-[#2e5a6b] uppercase">{t("description")}</h2>
              <p className="mt-2">{session.description}</p>
            </>
          )}
        </div>
      </article>
      <OurBox kind="session" />
      <h2 className="mt-8 text-xl font-bold">{t("presentations")}</h2>
      <ul className="mt-3 divide-y divide-gray-200 border-y border-gray-200">
        {talksOf(session.id).map((talk) => (
          <li key={talk.id} className="flex flex-col gap-1 py-4 sm:flex-row sm:gap-6">
            <p className="shrink-0 text-sm font-semibold sm:w-44">{clock(talk.start.slice(11), talk.end.slice(11))}</p>
            <div>
              <Link href={`/talk/${talk.id}`} className="font-semibold text-link underline">
                {talk.title}
              </Link>
              {talk.presenter && <p className="mt-1 text-sm">{t("speaker", { name: talk.presenter })}</p>}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-gray-600">{t("sample")}</p>
    </div>
  );
}
