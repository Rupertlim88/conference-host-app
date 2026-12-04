// The topics pages list the meeting's topics, and every session on each topic.

import Link from "next/link";
import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";

import { OurBox } from "./ours";
import { sessionsIn, track as find, tracks } from "./programme";
import { Banner, Breadcrumbs, SessionRow, Table } from "./schedule";

export function Topics() {
  const t = useTranslations("topics");
  return (
    <div>
      <Banner title={t("title")} />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Breadcrumbs trail={[{ label: t("title") }]} />
        <h1 className="text-3xl text-navy sm:text-4xl">{t("title")}</h1>
        <p className="mt-2 max-w-2xl">{t("intro")}</p>
        <OurBox kind="tracks" />
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tracks.map((tr) => (
            <li key={tr.id}>
              <Link href={`/topics/${tr.id}`} className="block h-full bg-teal px-5 py-6 text-center font-bold tracking-widest text-black uppercase hover:brightness-95">
                {tr.name}
                <span className="mt-1 block text-sm font-normal tracking-normal normal-case">{t("count", { count: sessionsIn(tr.id).length })}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Topic({ id }: { id: string }) {
  const t = useTranslations("topics");
  const topic = find(id);
  if (!topic) notFound();
  return (
    <div>
      <Banner title={t("title")} />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Breadcrumbs trail={[{ href: "/topics", label: t("title") }, { label: topic.name }]} />
        <h1 className="text-3xl text-navy sm:text-4xl">{topic.name}</h1>
        <p className="mt-2 mb-5">{t("count", { count: sessionsIn(id).length })}</p>
        <Table>
          {sessionsIn(id).map((s) => (
            <SessionRow key={s.id} session={s} withDay />
          ))}
        </Table>
      </div>
    </div>
  );
}
