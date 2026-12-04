// A presentation is shown with its authors, abstract and session, on its own page and as a card wherever it is listed.

import { notFound } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";

import { ScheduleButton } from "./my-schedule";
import { RelatedContent } from "./ours";
import { session, talk, talks, track, type Talk } from "./programme";
import { typeClass } from "./schedule";

export const abstractParams = () => talks.map((t) => ({ id: t.id }));

/** The book of abstracts' number for a presentation, when it has one. */
const abstractId = (item: Talk) => /^a\d+$/.test(item.id) ? item.id.slice(1) : null;

/** One presentation in a list: its title, abstract number, authors, and its abstract when asked for. */
export function PresentationCard({ item, withAbstract = false }: { item: Talk; withAbstract?: boolean }) {
  const t = useTranslations("content");
  const id = abstractId(item);
  return (
    <article className="rounded-lg bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        {id ? <span className="text-xs font-semibold text-muted">{t("id", { id })}</span> : <span />}
        <ScheduleButton id={item.id} />
      </div>
      <Link href={`/abstract/${item.id}`} className="mt-1 block font-semibold text-band hover:underline">
        {item.title}
      </Link>
      <p className="mt-1 text-sm text-muted">{item.authors.map((a) => a.name).join(", ")}</p>
      {withAbstract && <p className="mt-3 text-sm leading-relaxed">{item.abstract ?? t("noAbstract")}</p>}
    </article>
  );
}

export function AbstractPage({ id }: { id: string }) {
  const t = useTranslations("content");
  const format = useFormatter();
  const item = talk(id);
  if (!item) notFound();
  const s = session(item.sessionId)!;
  const number = abstractId(item);
  return (
    <>
      <article className="rounded-lg bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-2">
          {number ? <span className="text-sm font-semibold text-muted">{t("id", { id: number })}</span> : <span />}
          <ScheduleButton id={item.id} />
        </div>
        <h1 className="mt-2 text-2xl font-bold text-band">{item.title}</h1>

        <h2 className="mt-5 text-sm font-bold text-band uppercase">{t("authors")}</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {item.authors.map((a) => (
            <li key={a.name}>
              <span className="font-semibold">{a.name}</span>
              {a.affiliation && <span className="text-muted"> · {a.affiliation}</span>}
            </li>
          ))}
        </ul>

        <h2 className="mt-5 text-sm font-bold text-band uppercase">{t("abstract")}</h2>
        <p className="mt-2 leading-relaxed">{item.abstract ?? t("noAbstract")}</p>
      </article>

      <h2 className="mt-6 mb-2 font-bold text-band">{t("assigned")}</h2>
      <Link href={`/session/${s.id}`} className="block rounded-lg bg-white p-4 shadow-sm hover:ring-2 hover:ring-accent">
        <span className={typeClass(s)}>{s.type}</span>
        <p className="mt-1 font-semibold text-band">{s.title}</p>
        <p className="mt-0.5 text-xs text-muted">
          {track(s.trackIds[0]!)?.name} · {format.dateTime(new Date(`${s.day}T12:00:00Z`), { weekday: "long", month: "long", day: "numeric" })} ·{" "}
          {s.start}–{s.end}
        </p>
      </Link>

      <RelatedContent />
    </>
  );
}
