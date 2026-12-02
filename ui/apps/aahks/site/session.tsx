// The session page shows a session's day, time, room, moderators, topics and description, and lists its talks.

import Link from "next/link";
import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";

import { SaveButton } from "./my-schedule";
import { OurBox } from "./ours";
import { session as find, talksOf, track } from "./programme";
import { Banner, Breadcrumbs, CELL, ROW, Table, useClock, useDay } from "./schedule";

export function SessionPage({ id }: { id: string }) {
  const t = useTranslations("session");
  const clock = useClock();
  const day = useDay();
  const session = find(id);
  if (!session) notFound();
  return (
    <div>
      <Banner title={t("banner")} day={session.day} />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Breadcrumbs trail={[{ href: `/schedule/${session.day}`, label: day(session.day) }, { label: session.code }]} />
        <p className="text-sm font-semibold tracking-widest text-brand uppercase">{session.type}</p>
        <h1 className="mt-1 text-3xl text-navy sm:text-4xl">
          {session.code}: {session.title}
        </h1>
        <dl className="mt-4 grid gap-x-6 gap-y-1 sm:grid-cols-[auto_1fr]">
          <dt className="font-semibold">{t("when")}</dt>
          <dd>{day(session.day)} · {clock(session.start, session.end)}</dd>
          <dt className="font-semibold">{t("where")}</dt>
          <dd>{session.room}</dd>
          {session.chairs && (
            <>
              <dt className="font-semibold">{t("chairs")}</dt>
              <dd>{session.chairs}</dd>
            </>
          )}
        </dl>
        <ul className="mt-4 flex flex-wrap items-center gap-2">
          {session.trackIds.map((tid) => (
            <li key={tid}>
              <Link href={`/topics/${tid}`} className="block rounded-full bg-sky px-3 py-1 text-sm text-navy hover:bg-sun">
                {track(tid)?.name}
              </Link>
            </li>
          ))}
          <li className="ml-1">
            <SaveButton id={session.id} />
          </li>
        </ul>
        {session.description && <p className="mt-5 max-w-3xl leading-relaxed">{session.description}</p>}
        <OurBox kind="session" />
        <h2 className="mt-8 mb-3 text-2xl text-navy">{t("talks")}</h2>
        <Table>
          {talksOf(session.id).map((talk) => (
            <tr key={talk.id} className={ROW}>
              <td className={CELL}>{clock(talk.start.slice(11), talk.end.slice(11))}</td>
              <td className={CELL}>
                <Link href={`/talk/${talk.id}`} className="font-semibold text-brand hover:underline">
                  {talk.number ? `${talk.number} | ${talk.title}` : talk.title}
                </Link>
              </td>
              <td className={CELL}>
                {talk.presenter}
                {talk.place && <span className="block text-sm text-gray-600">{talk.place}</span>}
              </td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
}
