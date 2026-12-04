// A session page shows the session's type, time and every item in it, with abstracts.

import { notFound } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";

import { SessionPick } from "./ours";
import { session, sessions, talksIn, track } from "./programme";
import { ContentCard } from "./talk";

export const sessionParams = () => sessions.map((s) => ({ id: s.id }));

export function SessionPage({ id }: { id: string }) {
  const t = useTranslations("session");
  const format = useFormatter();
  const s = session(id);
  if (!s) notFound();
  const trackId = s.trackIds[0]!;
  const items = talksIn(s.id);
  const day = format.dateTime(new Date(`${s.day}T12:00:00Z`), { weekday: "long", day: "numeric", month: "long" });
  return (
    <>
      <Link href={`/program/${s.day}`} className="text-sm text-accent hover:underline">
        {day}
      </Link>
      <div className={`mt-2 rounded-xl border border-l-4 border-line bg-white p-5 edge-${trackId}`}>
        <span className={`type-chip type-${trackId}`}>{track(trackId)?.name}</span>
        <h1 className="mt-2 text-2xl font-medium">{s.title}</h1>
        <p className="mt-2 text-sm text-muted">
          {day} · {s.start}–{s.end} · {s.room ? t("room", { room: s.room }) : t("noRoom")}
        </p>
      </div>
      <SessionPick />
      <h2 className="mt-6 mb-2 flex items-baseline gap-2 text-sm font-semibold">
        {t("contents")}
        <span className="font-normal text-muted">{t("items", { count: items.length })}</span>
      </h2>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.id}>
            <ContentCard item={item} withAbstract />
          </li>
        ))}
      </ul>
    </>
  );
}
