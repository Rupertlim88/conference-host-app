// Each session page shows the session and all its presentations.
import { Folder, MapPin } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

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

/** A session as one entry in a list, as the online program shows it: its title, type and room. */
export function SessionItem({ session }: { session: Session }) {
  return (
    <li className="border-b border-page py-3 pl-3">
      <Link
        href={`/session/${session.id}`}
        className="text-base font-bold text-steel-dark hover:underline"
      >
        {session.title}
      </Link>
      <span className="mt-1 flex flex-wrap gap-x-4 text-xs text-black/80">
        <span className="flex items-center gap-1">
          <Folder aria-hidden className="size-3.5" />
          {session.type}
        </span>
        {session.room && (
          <span className="flex items-center gap-1">
            <MapPin aria-hidden className="size-3.5" />
            {session.room}
          </span>
        )}
      </span>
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
  const format = await getFormatter();
  const day = format.dateTime(dayDate(session.day), {
    weekday: "short",
    month: "long",
    day: "numeric",
  });
  const time = format.dateTimeRange(
    new Date(session.start),
    new Date(session.end),
    { hour: "numeric", minute: "2-digit" },
  );
  const own = talksOf(session.id);
  const kind = trackById(session.trackIds[0]!);
  return (
    <>
      <h1 className="text-2xl">{session.title}</h1>
      <p className="mt-2 font-semibold">
        {day} · {time}
      </p>
      <dl className="mt-2 grid grid-cols-[6rem_1fr] gap-y-1 text-sm">
        <dt className="text-muted">{t("room")}</dt>
        <dd>{session.room}</dd>
        <dt className="text-muted">{t("type")}</dt>
        <dd>
          <Link
            href={`/types/${kind?.id}`}
            className="text-steel-dark underline"
          >
            {session.type}
          </Link>
        </dd>
      </dl>
      <Link
        href={`/day/${session.day}`}
        className="mt-3 inline-block text-sm font-bold text-steel-dark underline"
      >
        {t("dayLink", { day })}
      </Link>
      <Ours kind="session" />
      <h2 className="mt-6 bg-steel px-3 py-1.5 text-lg text-black">
        {t("presentations")}
      </h2>
      {own.length > 0 ? (
        <ul>
          {own.map((talk) => (
            <TalkLine key={talk.id} talk={talk} />
          ))}
        </ul>
      ) : (
        <p className="mt-3">
          {t("noTalks", { type: session.type.toLowerCase() })}
        </p>
      )}
    </>
  );
}
