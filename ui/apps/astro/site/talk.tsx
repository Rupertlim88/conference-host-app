// The talk page shows one presentation: its session, time, room, presenters, authors and abstract.

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";

import { OurBox } from "./ours";
import { session as findSession, talk as find } from "./programme";
import { Breadcrumbs, DateBadge, Meta, useClock } from "./schedule";

export function TalkPage({ id }: { id: string }) {
  const t = useTranslations("talk");
  const clock = useClock();
  const talk = find(id);
  const session = talk && findSession(talk.sessionId);
  if (!talk || !session) notFound();
  return (
    <div>
      <Breadcrumbs trail={[{ href: "/schedule", label: t("sessions") }, { href: `/session/${session.id}`, label: session.title }, { label: talk.title }]} />
      <Link href={`/session/${session.id}`} className="inline-flex items-center gap-2 rounded border-2 border-black px-4 py-2 font-bold uppercase">
        <ArrowLeft className="size-5" aria-hidden />
        {t("mainSession")}
      </Link>
      <article className="mt-5 flex gap-4 rounded-lg bg-card px-4 py-6 sm:gap-8 sm:px-8">
        <DateBadge day={session.day} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">
            {session.code} - {session.title}
          </p>
          <h1 className="mt-2 text-2xl font-black uppercase sm:text-3xl">
            {talk.number ? `${talk.number} - ${talk.title}` : talk.title}
          </h1>
          <Meta room={session.room} time={clock(talk.start.slice(11), talk.end.slice(11))} />
          {talk.presenter && (
            <>
              <h2 className="mt-6 font-bold text-[#2e5a6b] uppercase">{t("presenters")}</h2>
              <p className="mt-1">{talk.presenter}</p>
            </>
          )}
          {talk.authors.length > 0 && (
            <>
              <h2 className="mt-6 font-bold text-[#2e5a6b] uppercase">{t("authors")}</h2>
              <p className="mt-1">{talk.authors.join(", ")}</p>
              <p className="mt-2 text-sm text-gray-700 italic">{talk.affiliations.join("; ")}</p>
            </>
          )}
          <h2 className="mt-6 font-bold text-[#2e5a6b] uppercase">{talk.abstract || !session.description ? t("abstract") : t("sessionDescription")}</h2>
          <p className="mt-1 leading-relaxed">{talk.abstract ?? session.description ?? t("noAbstract")}</p>
          {talk.abstract?.endsWith("…") && <p className="mt-2 text-sm text-gray-600">{t("trimmed")}</p>}
        </div>
      </article>
      <OurBox kind="related" />
    </div>
  );
}
