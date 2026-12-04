// A content item is shown with its authors, abstract and session, on its own page and as a card wherever it is listed.

import { notFound } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";

import { ScheduleButton } from "./my-schedule";
import { RelatedContent } from "./ours";
import { session, talk, talks, track, type Talk } from "./programme";

export const contentParams = () => talks.map((t) => ({ id: t.id }));

/** One item in a list: its type, title, authors, and its abstract when asked for. */
export function ContentCard({ item, withAbstract = false }: { item: Talk; withAbstract?: boolean }) {
  const t = useTranslations("content");
  const trackId = session(item.sessionId)!.trackIds[0]!;
  return (
    <article className="rounded-lg border border-line bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <span className={`type-chip type-${trackId}`}>{track(trackId)?.name}</span>
        <ScheduleButton id={item.id} />
      </div>
      <Link href={`/content/${item.id}`} className="mt-2 block font-medium text-accent hover:underline">
        {item.title}
      </Link>
      <p className="mt-1 text-sm text-muted">{item.authors.map((a) => a.name).join(", ")}</p>
      {withAbstract && (
        <>
          <h3 className="mt-3 text-xs font-semibold text-muted uppercase">{t("abstract")}</h3>
          <p className="mt-1 text-sm leading-relaxed">{item.abstract ?? t("noAbstract")}</p>
        </>
      )}
    </article>
  );
}

export function ContentPage({ id }: { id: string }) {
  const t = useTranslations("content");
  const format = useFormatter();
  const item = talk(id);
  if (!item) notFound();
  const s = session(item.sessionId)!;
  const trackId = s.trackIds[0]!;
  return (
    <>
      <div className="rounded-xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <span className={`type-chip type-${trackId}`}>{track(trackId)?.name}</span>
          <ScheduleButton id={item.id} />
        </div>
        <h1 className="mt-2 text-2xl font-medium">{item.title}</h1>

        <h2 className="mt-5 text-xs font-semibold text-muted uppercase">{t("authors")}</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {item.authors.map((a) => (
            <li key={a.name}>
              <span className="font-medium">{a.name}</span>
              {a.affiliation && <span className="text-muted"> · {a.affiliation}</span>}
            </li>
          ))}
        </ul>

        <h2 className="mt-5 text-xs font-semibold text-muted uppercase">{t("abstract")}</h2>
        <p className="mt-2 leading-relaxed">{item.abstract ?? t("noAbstract")}</p>
      </div>

      <h2 className="mt-6 mb-2 text-sm font-semibold">{t("assigned")}</h2>
      <Link href={`/session/${s.id}`} className={`block rounded-lg border border-l-4 border-line bg-white p-3 hover:shadow-sm edge-${trackId}`}>
        <p className="font-medium">{s.title}</p>
        <p className="mt-1 text-xs text-muted">
          {format.dateTime(new Date(`${s.day}T12:00:00Z`), { weekday: "long", day: "numeric", month: "long" })} · {s.start}–{s.end}
        </p>
      </Link>

      <RelatedContent />
    </>
  );
}
