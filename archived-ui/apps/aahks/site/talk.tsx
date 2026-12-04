// The talk page shows one paper or lecture: its session, time, presenter, authors and abstract.

import Link from "next/link";
import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";

import { OurBox } from "./ours";
import { session as findSession, talk as find } from "./programme";
import { Banner, Breadcrumbs, useClock, useDay } from "./schedule";

export function TalkPage({ id }: { id: string }) {
  const t = useTranslations("talk");
  const clock = useClock();
  const day = useDay();
  const talk = find(id);
  const session = talk && findSession(talk.sessionId);
  if (!talk || !session) notFound();
  const text = talk.abstract ?? session.description;
  return (
    <div>
      <Banner title={t("banner")} day={session.day} />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Breadcrumbs trail={[{ href: `/schedule/${session.day}`, label: day(session.day) }, { href: `/session/${session.id}`, label: session.code }, { label: talk.number ?? t("talk") }]} />
        {talk.number && <p className="text-sm font-semibold tracking-widest text-brand uppercase">{talk.number}</p>}
        <h1 className="mt-1 text-3xl text-navy sm:text-4xl">{talk.title}</h1>
        <p className="mt-3">
          <Link href={`/session/${session.id}`} className="font-semibold text-brand hover:underline">
            {session.code}: {session.title}
          </Link>
        </p>
        <p className="mt-1">{day(session.day)} · {clock(talk.start.slice(11), talk.end.slice(11))} · {session.room}</p>
        {talk.presenter && (
          <p className="mt-4">
            <span className="font-semibold">{t("presenter")}</span> {talk.presenter}
            {talk.place && <span className="text-gray-600"> · {talk.place}</span>}
          </p>
        )}
        {talk.authors.length > 0 && (
          <p className="mt-2">
            <span className="font-semibold">{t("authors")}</span> {talk.authors.join(", ")}
          </p>
        )}
        <h2 className="mt-6 text-2xl text-navy">{talk.abstract || !text ? t("abstract") : t("sessionDescription")}</h2>
        <p className="mt-2 max-w-3xl leading-relaxed">{text ?? t("noAbstract")}</p>
        {talk.abstract?.endsWith("…") && <p className="mt-2 text-sm text-gray-600">{t("trimmed")}</p>}
        <OurBox kind="related" />
      </div>
    </div>
  );
}
