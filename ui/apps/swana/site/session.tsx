// A session's page shows its time, room, tracks and talks.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

import { SaveButton } from "./my-schedule";
import { OurBox } from "./ours";
import { session, talksOf, track, type Talk } from "./programme";
import { noon, timeRange } from "./schedule";

/** A talk in a list: its title, linked to its page, its speakers and the start of its abstract. */
export function TalkItem({ talk }: { talk: Talk }) {
  return (
    <li className="py-4">
      <Link href={`/talk/${talk.id}`} className="font-semibold hover:underline">
        {talk.title}
      </Link>
      <p className="text-sm text-ink/75">{talk.authors.map((a) => (a.affiliation ? `${a.name} (${a.affiliation})` : a.name)).join("; ")}</p>
      {talk.abstract && <p className="mt-1 line-clamp-3 text-sm">{talk.abstract}</p>}
    </li>
  );
}

export async function SessionPage({ id }: { id: string }) {
  const t = await getTranslations("session");
  const format = await getFormatter();
  const found = session(id);
  if (!found) notFound();
  const talks = talksOf(found.id);
  return (
    <article>
      <p>
        <span className="rounded-full bg-pop/30 px-3 py-1 text-xs font-semibold">{found.type}</span>
      </p>
      <h2 className="mt-3 text-3xl font-bold">{found.title}</h2>
      <p className="mt-2 font-semibold">
        {format.dateTime(noon(found.day), { weekday: "long", month: "long", day: "numeric" })} · {timeRange(format, found.start, found.end)}
      </p>
      {found.room && <p>{found.room}</p>}
      <p className="mt-2 text-sm">
        {t("tracks")}{" "}
        {found.trackIds.map((tid, i) => (
          <span key={tid}>
            {i > 0 && ", "}
            <Link href={`/tracks/${tid}`} className="underline">
              {track(tid)?.name}
            </Link>
          </span>
        ))}
      </p>
      <div className="mt-4">
        <SaveButton id={found.id} />
      </div>
      {found.description && <p className="mt-6 leading-relaxed">{found.description}</p>}
      <OurBox change="session" />
      <h3 className="mt-8 text-xl font-bold">{t("talks")}</h3>
      {talks.length > 0 ? (
        <ul className="divide-y divide-ink/10">
          {talks.map((talk) => (
            <TalkItem key={talk.id} talk={talk} />
          ))}
        </ul>
      ) : (
        <p className="mt-2">{t("noTalks")}</p>
      )}
      <p className="mt-8">
        <Link href={`/schedule?day=${found.day}`} className="inline-block bg-strong px-5 py-2.5 font-bold uppercase text-white">
          {t("back")}
        </Link>
      </p>
    </article>
  );
}
