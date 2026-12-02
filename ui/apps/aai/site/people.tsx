// Speakers lists everyone named in the program, by surname, with links to their talks.
import Link from "next/link";
import { useTranslations } from "next-intl";

import { people } from "./programme";

export function PeoplePage() {
  const t = useTranslations("people");
  const list = people();
  const letters = [...new Set(list.map((p) => p.sortKey[0]!.toUpperCase()))];
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold text-indigo-brand sm:text-4xl">{t("title")}</h1>
      <p>{t("intro")}</p>
      {letters.map((letter) => (
        <section key={letter}>
          <h2 className="mb-2 border-b-3 border-coral pb-1 text-xl font-bold text-indigo-brand">{letter}</h2>
          <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {list
              .filter((p) => p.sortKey[0]!.toUpperCase() === letter)
              .map((person) => (
                <li key={person.name}>
                  <p className="font-bold text-ink">{person.name}</p>
                  {person.affiliation && <p className="text-sm text-neutral-600">{person.affiliation}</p>}
                  <ul className="text-sm">
                    {person.talks.map((talk) => (
                      <li key={talk.id}>
                        <Link href={`/talks/${talk.id}`}>{talk.title}</Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
