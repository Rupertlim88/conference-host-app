// A session page shows the session's kind, track, time and every presentation in it, with abstracts.

import { notFound } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";

import { SessionPick } from "./ours";
import { session, sessions, talksIn, track } from "./programme";
import { typeClass } from "./schedule";
import { PresentationCard } from "./talk";

export const sessionParams = () => sessions.map((s) => ({ id: s.id }));

export function SessionPage({ id }: { id: string }) {
  const t = useTranslations("session");
  const format = useFormatter();
  const s = session(id);
  if (!s) notFound();
  const tr = track(s.trackIds[0]!)!;
  const items = talksIn(s.id);
  const day = format.dateTime(new Date(`${s.day}T12:00:00Z`), { weekday: "long", month: "long", day: "numeric" });
  return (
    <>
      <Link href={`/schedule/${s.day}`} className="text-sm font-semibold text-accent hover:underline">
        {day}
      </Link>
      <section className="mt-2 rounded-lg bg-white p-5 shadow-sm">
        <span className={typeClass(s)}>{s.type}</span>
        <h1 className="mt-2 text-2xl font-bold text-band">{s.title}</h1>
        <p className="mt-2 text-sm text-muted">
          {day} · {s.start}–{s.end} · {s.room ? t("room", { room: s.room }) : t("noRoom")}
        </p>
        <p className="mt-1 text-sm">
          {t("track")}:{" "}
          <Link href={`/tracks/${tr.id}`} className="font-semibold text-accent hover:underline">
            {tr.name}
          </Link>
        </p>
      </section>
      <SessionPick />
      <h2 className="mt-6 mb-2 flex items-baseline gap-2 font-bold text-band">
        {t("contents")}
        <span className="text-sm font-normal text-muted">{t("items", { count: items.length })}</span>
      </h2>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.id}>
            <PresentationCard item={item} withAbstract />
          </li>
        ))}
      </ul>
    </>
  );
}
