// A talk's page shows its title, speakers, session and abstract.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";

import { OurBox } from "./ours";
import { session, talk } from "./programme";
import { noon } from "./schedule";

export async function TalkPage({ id }: { id: string }) {
  const t = await getTranslations("talk");
  const format = await getFormatter();
  const found = talk(id);
  const parent = found && session(found.sessionId);
  if (!found || !parent) notFound();
  return (
    <article>
      <h2 className="text-3xl font-bold">{found.title}</h2>
      <ul className="mt-3">
        {found.authors.map((a) => (
          <li key={a.name}>
            <span className="font-semibold">{a.name}</span>
            {a.affiliation && <span className="text-ink/75">, {a.affiliation}</span>}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm">
        {format.dateTime(noon(parent.day), { weekday: "long", month: "long", day: "numeric" })} ·{" "}
        {format.dateTime(new Date(found.start ?? parent.start), { hour: "numeric", minute: "2-digit" })}
        {parent.room && ` · ${parent.room}`}
      </p>
      <p className="text-sm">
        {t("session")}{" "}
        <Link href={`/session/${parent.id}`} className="underline">
          {parent.title}
        </Link>
      </p>
      <h3 className="mt-6 text-xl font-bold">{t("abstract")}</h3>
      <p className="mt-2 leading-relaxed">{found.abstract ?? t("noAbstract")}</p>
      <OurBox change="related" />
    </article>
  );
}
