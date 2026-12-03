// Each session page shows the session and all its talks.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { PageHeader } from "./frame";
import { Ours } from "./ours";
import {
  dayDate,
  sessionById,
  sessions,
  talksOf,
  trackById,
  type Session,
} from "./programme";
import { TalkLine } from "./talk";

export const generateStaticParams = () => sessions.map((s) => ({ id: s.id }));

/** The session's day, and its time where the public pages gave one. */
async function when(session: Session) {
  const format = await getFormatter();
  const day = format.dateTime(dayDate(session.day), {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  if (!session.start || !session.end) return day;
  const time = format.dateTimeRange(
    new Date(session.start),
    new Date(session.end),
    { hour: "numeric", minute: "2-digit" },
  );
  return `${day}, ${time}`;
}

/** A session as one entry in a list: what kind it is, its title, chair and number of talks. */
export async function SessionCard({ session }: { session: Session }) {
  const t = await getTranslations("session");
  const count = talksOf(session.id).length;
  return (
    <li className="border-l-4 border-orange bg-white py-3 pr-2 pl-4 shadow-sm">
      <p className="text-xs font-bold tracking-wide text-rust uppercase">
        {session.type} · {await when(session)}
      </p>
      <Link
        href={`/session/${session.id}`}
        className="mt-1 block font-serif text-lg font-bold text-teal hover:underline"
      >
        {session.title}
      </Link>
      <p className="mt-1 text-sm text-ink/80">
        {session.chair ? `${t("chair")}: ${session.chair} · ` : ""}
        {count > 0 ? t("talkCount", { count }) : session.description}
      </p>
    </li>
  );
}

export default async function SessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = sessionById((await params).id);
  if (!session) notFound();
  const t = await getTranslations("session");
  const own = talksOf(session.id);
  const facts: [string, ReactNode][] = [
    [
      t("when"),
      session.start
        ? await when(session)
        : `${await when(session)} · ${t("timeUnknown")}`,
    ],
    [t("where"), session.room ?? t("roomUnknown")],
    [
      t("strand"),
      session.trackIds.map((id) => (
        <Link key={id} href={`/program/${id}`} className="text-teal underline">
          {trackById(id)?.name}
        </Link>
      )),
    ],
  ];
  if (session.chair) facts.push([t("chair"), session.chair]);
  return (
    <>
      <PageHeader crumb={t("crumb")} title={session.title} />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <p className="text-xs font-bold tracking-wide text-rust uppercase">
          {session.type}
        </p>
        <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-[10rem_1fr]">
          {facts.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="font-bold text-teal">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <Link
          href={`/agenda/${session.day}`}
          className="mt-4 inline-block font-semibold text-orange underline"
        >
          {t("dayLink")}
        </Link>
        <Ours kind="session" />
        <h2 className="mt-8 text-2xl">{t("talks")}</h2>
        {own.length > 0 ? (
          <ol className="mt-4 space-y-3">
            {own.map((talk) => (
              <TalkLine key={talk.id} talk={talk} />
            ))}
          </ol>
        ) : (
          <div className="mt-4 rounded border border-teal/20 bg-cream/40 p-4">
            <p className="font-semibold">{t("noTalks")}</p>
            <p className="mt-2">{session.description}</p>
          </div>
        )}
      </div>
    </>
  );
}
