// Each talk page shows the talk, its speakers and its abstract, or says where the abstract is.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { PageHeader } from "./frame";
import { Ours } from "./ours";
import { sessionById, talkById, talks, talksOf, type Talk } from "./programme";

export const generateStaticParams = () => talks.map((t) => ({ id: t.id }));

const names = (talk: Talk) =>
  talk.authors
    .map((a) => (a.affiliation ? `${a.name} (${a.affiliation})` : a.name))
    .join(", ");

/** A talk as one entry in a list: its title, linking to its page, and its speakers. */
export function TalkLine({ talk }: { talk: Talk }) {
  return (
    <li className="rounded border border-teal/15 bg-white p-4">
      <Link
        href={`/talk/${talk.id}`}
        className="font-serif text-lg font-bold text-teal hover:underline"
      >
        {talk.title}
      </Link>
      <p className="mt-1 text-sm text-ink/80">{names(talk)}</p>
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
  const others = talksOf(session.id).filter((x) => x.id !== talk.id);
  return (
    <>
      <PageHeader crumb={t("crumb")} title={talk.title} />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[1fr_20rem]">
        <article>
          <h2 className="text-xl">{t("speakers")}</h2>
          <p className="mt-1">{names(talk)}</p>
          <h2 className="mt-6 text-xl">{t("session")}</h2>
          <Link
            href={`/session/${session.id}`}
            className="mt-1 inline-block text-teal underline"
          >
            {session.title}
          </Link>
          <h2 className="mt-6 text-xl">{t("abstract")}</h2>
          <p className="mt-1 leading-relaxed">
            {talk.abstract ?? t("noAbstract")}
          </p>
          <Ours kind="related" />
        </article>
        {others.length > 0 && (
          <aside>
            <h2 className="text-xl">{t("otherTalks")}</h2>
            <ul className="mt-3 space-y-3">
              {others.map((other) => (
                <TalkLine key={other.id} talk={other} />
              ))}
            </ul>
          </aside>
        )}
      </div>
    </>
  );
}
