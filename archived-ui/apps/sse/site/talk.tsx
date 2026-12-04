// Each talk page shows the presentation, its authors and its abstract.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

import { Ours } from "./ours";
import {
  dayDate,
  sessionById,
  talkById,
  talks,
  talksOf,
  type Talk,
} from "./programme";

export const generateStaticParams = () => talks.map((t) => ({ id: t.id }));

const names = (talk: Talk) =>
  talk.authors
    .map((a) => (a.affiliation ? `${a.name}, ${a.affiliation}` : a.name))
    .join("; ");

/** A presentation as one entry in a list: its start time, title and authors. */
export async function TalkLine({ talk }: { talk: Talk }) {
  const format = await getFormatter();
  return (
    <li className="border-b border-page py-3">
      {talk.start && (
        <p className="text-xs font-bold text-muted">
          {format.dateTime(new Date(talk.start), {
            hour: "numeric",
            minute: "2-digit",
          })}
        </p>
      )}
      <Link
        href={`/talk/${talk.id}`}
        className="font-bold text-steel-dark hover:underline"
      >
        {talk.title}
      </Link>
      <p className="mt-1 text-sm">{names(talk)}</p>
    </li>
  );
}

export default async function TalkPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const talk = talkById((await params).id);
  if (!talk) notFound();
  const session = sessionById(talk.sessionId)!;
  const t = await getTranslations("talk");
  const format = await getFormatter();
  const when = talk.start ? new Date(talk.start) : dayDate(session.day);
  const others = talksOf(session.id).filter((x) => x.id !== talk.id);
  return (
    <>
      <h1 className="text-2xl">{talk.title}</h1>
      <p className="mt-2 font-semibold">
        {format.dateTime(
          when,
          talk.start
            ? {
                weekday: "short",
                month: "long",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              }
            : { weekday: "short", month: "long", day: "numeric" },
        )}
        {session.room ? ` · ${session.room}` : ""}
      </p>
      <h2 className="mt-5 text-lg">{t("authors")}</h2>
      <ul className="mt-1 text-sm">
        {talk.authors.map((a, i) => (
          <li key={`${a.name}-${i}`}>
            <span className={i === 0 ? "font-bold" : ""}>{a.name}</span>
            {a.affiliation ? `, ${a.affiliation}` : ""}
          </li>
        ))}
      </ul>
      <h2 className="mt-5 text-lg">{t("session")}</h2>
      <Link
        href={`/session/${session.id}`}
        className="text-steel-dark underline"
      >
        {session.title}
      </Link>
      <h2 className="mt-5 text-lg">{t("abstract")}</h2>
      <p className="mt-1 leading-relaxed">{talk.abstract ?? t("noAbstract")}</p>
      <Ours kind="related" />
      {others.length > 0 && (
        <>
          <h2 className="mt-6 bg-steel px-3 py-1.5 text-lg text-black">
            {t("otherTalks")}
          </h2>
          <ul>
            {others.map((other) => (
              <TalkLine key={other.id} talk={other} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}
